// routes/catalog.routes.js
const express = require('express');
const router = express.Router();
const catalog = require('../controllers/catalogController');
const { authenticate, authorize } = require('../middlewares/auth');

const ADMIN_ROLES = ['admin', 'system_admin'];

// ---- Public / portal browsing (CUST-01, CUST-05) ----
router.get('/products', catalog.listProducts);
router.get('/products/:id', catalog.getProduct);
router.get('/categories', catalog.listCategories);
router.get('/rental-periods', catalog.listRentalPeriods);
router.get('/price', catalog.getPrice);

// ---- Admin: catalog configuration (ADM-01..03) ----
router.post('/categories', authenticate, authorize(...ADMIN_ROLES), catalog.createCategory);
router.post('/products', authenticate, authorize(...ADMIN_ROLES), catalog.createProduct);
router.patch('/products/:id', authenticate, authorize(...ADMIN_ROLES), catalog.updateProduct);
router.delete('/products/:id', authenticate, authorize(...ADMIN_ROLES), catalog.deactivateProduct);
router.post('/products/:id/variants', authenticate, authorize(...ADMIN_ROLES), catalog.addVariant);

router.post('/rental-periods', authenticate, authorize(...ADMIN_ROLES), catalog.createRentalPeriod);

router.get('/pricelists', authenticate, authorize(...ADMIN_ROLES), catalog.listPricelists);
router.post('/pricelists', authenticate, authorize(...ADMIN_ROLES), catalog.createPricelist);
router.post('/pricelists/:id/items', authenticate, authorize(...ADMIN_ROLES), catalog.addPricelistItem);

module.exports = router;
