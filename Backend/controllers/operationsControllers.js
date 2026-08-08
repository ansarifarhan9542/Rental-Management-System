// controllers/operationsControllers.js
// DASH / PICK / LATE modules: real-time operations dashboard, pickup and
// return scheduling/execution, and late-fee visibility.

const Order = require('../models/Order');
const Deposit = require('../models/Deposit');
const Invoice = require('../models/Invoice');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { query } = require('../config/db');
const { settleDeposit } = require('../services/depositEngine');
const { flagOverdueOrders } = require('../services/lateFeeEngine');
const { queueNotification } = require('../services/notificationService');

// ==================== DASHBOARD (DASH module) ====================

// DASH-01..07/09: single aggregated payload for the operations dashboard.
const getDashboard = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const rangeFrom = from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const rangeTo = to || new Date().toISOString().slice(0, 10);

  const [{ activeRentals }] = await query(
    `SELECT COUNT(*) AS activeRentals FROM orders WHERE status IN ('Confirmed','PickedUp','Active')`
  );

  const [{ dueToday }] = await query(
    `SELECT COUNT(*) AS dueToday FROM orders WHERE DATE(end_date) = CURDATE() AND status IN ('Confirmed','PickedUp','Active')`
  );

  const [{ pickupsToday }] = await query(
    `SELECT COUNT(*) AS pickupsToday FROM pickup_schedule WHERE DATE(scheduled_at) = CURDATE() AND status = 'Pending'`
  );

  const [{ overdueCount }] = await query(
    `SELECT COUNT(*) AS overdueCount FROM orders WHERE end_date < NOW() AND status IN ('Confirmed','PickedUp','Active','Overdue')`
  );

  const revenue = await Invoice.revenueBetween(`${rangeFrom} 00:00:00`, `${rangeTo} 23:59:59`);
  const depositsHeld = await Deposit.totalHeld();

  const [{ lateFeeCollected }] = await query(
    `SELECT COALESCE(SUM(amount), 0) AS lateFeeCollected FROM deposit_transactions
     WHERE type = 'deduction' AND created_at BETWEEN ? AND ?`,
    [`${rangeFrom} 00:00:00`, `${rangeTo} 23:59:59`]
  );

  const upcomingPickups = await query(
    `SELECT ps.*, o.status AS order_status FROM pickup_schedule ps
     JOIN orders o ON o.id = ps.order_id
     WHERE ps.status = 'Pending' AND ps.scheduled_at BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY)
     ORDER BY ps.scheduled_at LIMIT 20`
  );

  const upcomingReturns = await query(
    `SELECT * FROM orders WHERE status IN ('Confirmed','PickedUp','Active')
     AND end_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY)
     ORDER BY end_date LIMIT 20`
  );

  const overdueOrders = await query(
    `SELECT * FROM orders WHERE end_date < NOW() AND status IN ('Confirmed','PickedUp','Active','Overdue')
     ORDER BY end_date LIMIT 50`
  );

  return success(res, {
    kpis: {
      activeRentals,
      dueToday,
      pickupsToday,
      overdueCount,
      revenue,
      depositsHeld,
      lateFeeCollected,
    },
    upcomingPickups,
    upcomingReturns,
    overdueOrders,
    generatedAt: new Date().toISOString(),
  });
});

// Manually trigger the overdue-flagging scan (also run on a schedule — see index.js)
const runOverdueScan = asyncHandler(async (req, res) => {
  const count = await flagOverdueOrders();
  return success(res, { flagged: count }, 'Overdue scan complete');
});

// ==================== PICKUP (PICK-01..06) ====================

const getPickupSchedule = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const schedule = await Order.listPickupSchedule({ date });
  return success(res, schedule);
});

// PICK-03/04/05/06: confirm a pickup with checklist + optional scan result
const confirmPickup = asyncHandler(async (req, res) => {
  const { checklist, scannedSku } = req.body;
  const order = await Order.findById(req.params.orderId);
  if (!order) throw ApiError.notFound('Order not found');

  await Order.confirmPickup(req.params.orderId, {
    confirmedBy: req.user.id,
    checklistResult: { ...checklist, scannedSku: scannedSku || null },
  });

  await queueNotification({
    recipientId: order.user_id,
    type: 'pickup_confirmed',
    channel: 'sms',
    message: `Your rental order #${order.id} has been picked up / dispatched.`,
  });

  const updated = await Order.findById(req.params.orderId);
  return success(res, updated, 'Pickup confirmed');
});

// ==================== RETURN (PICK-07..13, DEP, LATE) ====================

const getReturnSchedule = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const schedule = await Order.listReturnSchedule({ date });
  return success(res, schedule);
});

// PICK-08/09/10/11: inspect condition, report damage, verify accessories,
// confirm the return — which triggers deposit settlement + late fee
// calculation via the Deposit & Late Fee Engine (DEP-04..06, LATE-01..06).
const confirmReturn = asyncHandler(async (req, res) => {
  const { conditionNotes, damageFlag, damageCharge, accessoriesVerified, returnedAt } = req.body;
  const order = await Order.findById(req.params.orderId);
  if (!order) throw ApiError.notFound('Order not found');
  if (!['Confirmed', 'PickedUp', 'Active', 'Overdue'].includes(order.status)) {
    throw ApiError.conflict(`Order in status '${order.status}' cannot be returned`);
  }

  const settlement = await settleDeposit({
    orderId: req.params.orderId,
    returnedAt: returnedAt || new Date(),
    damageCharge: damageCharge || 0,
    actorId: req.user.id,
  });

  await Order.recordReturn(req.params.orderId, {
    returnedAt: returnedAt || new Date(),
    conditionNotes,
    damageFlag,
    accessoriesVerified: accessoriesVerified !== false,
    lateFeeApplied: settlement.lateFee,
    recordedBy: req.user.id,
  });

  // PICK-13: initiate a repair workflow when damage is reported.
  let repair = null;
  if (damageFlag) {
    const returnRecord = await Order.findReturnByOrderId(req.params.orderId);
    repair = await Order.createRepairWorkflow({
      returnId: returnRecord.id,
      variantId: order.items?.[0]?.variant_id,
      description: conditionNotes || 'Damage reported at return inspection',
    });
  }

  await queueNotification({
    recipientId: order.user_id,
    type: settlement.isLate ? 'late_fee_charged' : 'return_confirmed',
    channel: 'email',
    message: settlement.isLate
      ? `Your order #${order.id} was returned late. Late fee of ${settlement.lateFee} was deducted from your deposit. Refunded: ${settlement.refundable}.`
      : `Your order #${order.id} was returned on time. Your full deposit has been refunded.`,
  });

  return success(res, { ...settlement, repair }, 'Return confirmed and deposit settled');
});

// LATE-07: visibility into outstanding vs settled late fee penalties
const getLateFeeSummary = asyncHandler(async (req, res) => {
  const outstanding = await query(
    `SELECT o.id AS order_id, o.end_date, rr.late_fee_applied, sd.status AS deposit_status
     FROM orders o
     JOIN return_records rr ON rr.order_id = o.id
     JOIN security_deposits sd ON sd.order_id = o.id
     WHERE rr.late_fee_applied > 0 AND sd.status != 'Fully Refunded'
     ORDER BY rr.returned_at DESC`
  );
  const settled = await query(
    `SELECT o.id AS order_id, o.end_date, rr.late_fee_applied
     FROM orders o
     JOIN return_records rr ON rr.order_id = o.id
     JOIN security_deposits sd ON sd.order_id = o.id
     WHERE rr.late_fee_applied > 0 AND sd.status = 'Fully Refunded'
     ORDER BY rr.returned_at DESC`
  );
  return success(res, { outstanding, settled });
});

module.exports = {
  getDashboard,
  runOverdueScan,
  getPickupSchedule,
  confirmPickup,
  getReturnSchedule,
  confirmReturn,
  getLateFeeSummary,
};
