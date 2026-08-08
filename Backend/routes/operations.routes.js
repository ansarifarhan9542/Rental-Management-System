// routes/operations.routes.js
// DASH / PICK / LATE modules. All routes require an authenticated
// admin or store-staff user — portal customers never see operations data.

const express = require('express');
const router = express.Router();
const ops = require('../controllers/operationsControllers');
const deposits = require('../controllers/depositControllers');
const { authenticate, authorize } = require('../middlewares/auth');

const STAFF_ROLES = ['admin', 'system_admin', 'store_staff'];
router.use(authenticate, authorize(...STAFF_ROLES));

// DASH-01..09: operations dashboard
router.get('/dashboard', ops.getDashboard);
router.post('/dashboard/rescan-overdue', ops.runOverdueScan);

// PICK-01..06: pickup workflow
router.get('/pickups', ops.getPickupSchedule);
router.post('/pickups/:orderId/confirm', ops.confirmPickup);

// PICK-07..13 + DEP + LATE: return workflow (triggers deposit settlement)
router.get('/returns', ops.getReturnSchedule);
router.post('/returns/:orderId/confirm', ops.confirmReturn);

// LATE-07: outstanding vs settled late fee visibility
router.get('/late-fees', ops.getLateFeeSummary);

// DEP-03/07: deposit status + audit trail for a given order/deposit
router.get('/deposits/order/:orderId', deposits.getDepositByOrder);
router.get('/deposits/:id/transactions', deposits.getDepositTransactions);

module.exports = router;
