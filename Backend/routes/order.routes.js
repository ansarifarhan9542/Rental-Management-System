// routes/order.routes.js
// CUST / QUO / INV modules: cart pricing, checkout, order tracking,
// invoice downloads, and the in-store quotation-to-invoice workflow.

const express = require('express');
const router = express.Router();
const orders = require('../controllers/orderController');
const deposits = require('../controllers/depositControllers');
const { authenticate, authorize } = require('../middlewares/auth');

const ADMIN_ROLES = ['admin', 'system_admin'];

// ---- Portal user checkout & order tracking (CUST-02..08) ----
router.post('/cart/quote', authenticate, orders.quoteCart);
router.post('/checkout', authenticate, orders.checkout);
router.get('/my-orders', authenticate, orders.myOrders);
router.get('/:id', authenticate, orders.getOrder);
router.get('/:orderId/deposit', authenticate, deposits.getDepositByOrder);

// INV-04 / CUST-07: invoice PDF download (owner or admin — checked in controller)
router.get('/invoices/:invoiceId/download', authenticate, orders.downloadInvoice);

// Admin: list every order
router.get('/', authenticate, authorize(...ADMIN_ROLES), orders.listAllOrders);

// ---- In-store quotations (QUO-01..05) — admin only ----
router.post('/quotations', authenticate, authorize(...ADMIN_ROLES), orders.createQuotation);
// Both /quotations and /quotations/list work (frontend calls /quotations)
router.get('/quotations', authenticate, authorize(...ADMIN_ROLES), orders.listQuotations);
router.get('/quotations/list', authenticate, authorize(...ADMIN_ROLES), orders.listQuotations);
router.get('/quotations/:id', authenticate, authorize(...ADMIN_ROLES), orders.getQuotation);
router.patch('/quotations/:id/status', authenticate, authorize(...ADMIN_ROLES), orders.updateQuotationStatus);
router.post('/quotations/:id/confirm', authenticate, authorize(...ADMIN_ROLES), orders.confirmQuotation);
router.get('/quotations/:id/pdf', authenticate, authorize(...ADMIN_ROLES), orders.downloadQuotationPdf);

module.exports = router;
