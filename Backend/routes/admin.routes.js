// routes/admin.routes.js
// ADM-04..06: admin/staff account management and org-wide configuration.
// Mounted under an authenticated + admin-only guard for every route.

const express = require('express');
const router = express.Router();
const catalog = require('../controllers/catalogController');
const deposits = require('../controllers/depositControllers');
const { authenticate, authorize } = require('../middlewares/auth');

const ADMIN_ROLES = ['admin', 'system_admin'];
router.use(authenticate, authorize(...ADMIN_ROLES));

// ADM-04: portal user & staff account management
router.get('/users', catalog.listUsers);
router.patch('/users/:id/status', catalog.setUserStatus);

// ADM-05: reusable quotation templates
router.get('/quotation-templates', catalog.listQuotationTemplates);
router.post('/quotation-templates', catalog.createQuotationTemplate);

// ADM-06: org-wide rental settings (late fee, deposit, pickup/return policy)
router.get('/settings', catalog.getOrgSettings);
router.patch('/settings', catalog.updateOrgSettings);

// LATE-02..04: fine-grained late fee rules per product/category
router.get('/late-fee-rules', catalog.listLateFeeRules);
router.post('/late-fee-rules', catalog.createLateFeeRule);

// DASH-06: deposits currently held (system_admin/admin visibility)
router.get('/deposits/held-summary', deposits.getDepositsHeldSummary);

module.exports = router;
