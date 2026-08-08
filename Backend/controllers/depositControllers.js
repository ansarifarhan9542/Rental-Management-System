// controllers/depositControllers.js
// DEP module: read access to security deposit status and the immutable
// transaction audit trail (DEP-03, DEP-07). Settlement itself is triggered
// from operationsControllers.js (return confirmation), which calls
// services/depositEngine.js — this controller never mutates deposits
// directly, keeping the engine the single source of truth (SRS Section 6).

const Deposit = require('../models/Deposit');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');

// DEP-03: current status of the deposit for an order
const getDepositByOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw ApiError.notFound('Order not found');
  if (req.user.role === 'portal_user' && order.user_id !== req.user.id) {
    throw ApiError.forbidden('You cannot view this deposit');
  }

  const deposit = await Deposit.findByOrderId(req.params.orderId);
  if (!deposit) throw ApiError.notFound('No deposit found for this order');

  const transactions = await Deposit.listTransactions(deposit.id);
  return success(res, { ...deposit, transactions });
});

// DEP-07: full audit trail for a specific deposit
const getDepositTransactions = asyncHandler(async (req, res) => {
  const deposit = await Deposit.findById(req.params.id);
  if (!deposit) throw ApiError.notFound('Deposit not found');
  const transactions = await Deposit.listTransactions(deposit.id);
  return success(res, transactions);
});

// DASH-06: total value of security deposits currently held (admin)
const getDepositsHeldSummary = asyncHandler(async (req, res) => {
  const total = await Deposit.totalHeld();
  return success(res, { totalHeld: total });
});

module.exports = { getDepositByOrder, getDepositTransactions, getDepositsHeldSummary };
