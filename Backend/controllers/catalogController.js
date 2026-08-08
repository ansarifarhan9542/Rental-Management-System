// controllers/catalogController.js
// ADM / PRC / CUST modules: product catalog browsing, and admin
// configuration of products, variants, categories, rental periods and
// pricelists.

const Product = require('../models/Product');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const { query } = require('../config/db');

// ---------------- Public / portal browsing (CUST-01) ----------------
const listProducts = asyncHandler(async (req, res) => {
  const { q, categoryId, brand, size, colour, page, limit } = req.query;
  const result = await Product.search({ q, categoryId, brand, size, colour, page, limit });
  return success(res, result);
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw ApiError.notFound('Product not found');
  return success(res, product);
});

const listCategories = asyncHandler(async (req, res) => {
  const categories = await Product.listCategories();
  return success(res, categories);
});

const listRentalPeriods = asyncHandler(async (req, res) => {
  const periods = await Product.listRentalPeriods();
  return success(res, periods);
});

// PRC: get the resolved price + deposit rule for a product/variant/period combo,
// used by the portal to display charges before checkout (CUST-05).
const getPrice = asyncHandler(async (req, res) => {
  const { productId, variantId, rentalPeriodId } = req.query;
  if (!productId || !rentalPeriodId) throw ApiError.badRequest('productId and rentalPeriodId are required');

  const priceRule = await Product.resolvePrice({ productId, variantId, rentalPeriodId });
  if (!priceRule) throw ApiError.notFound('No active pricelist entry found for this selection');
  return success(res, priceRule);
});

// ---------------- Admin: catalog configuration (ADM-01..03) ----------------
const createCategory = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) throw ApiError.badRequest('name is required');
  const category = await Product.createCategory(name);
  return created(res, category);
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, description, categoryId, imageUrl } = req.body;
  if (!name) throw ApiError.badRequest('name is required');
  const product = await Product.create({ name, description, categoryId, imageUrl });
  return created(res, product, 'Product created');
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.update(req.params.id, req.body);
  if (!product) throw ApiError.notFound('Product not found');
  return success(res, product, 'Product updated');
});

// ADM-01: deactivate rather than hard-delete, preserving order/quotation history
const deactivateProduct = asyncHandler(async (req, res) => {
  const product = await Product.deactivate(req.params.id);
  return success(res, product, 'Product deactivated');
});

// PRC-04: product variants (brand, manufacturer, colour, size)
const addVariant = asyncHandler(async (req, res) => {
  const { brand, manufacturer, colour, size, sku, stockQty } = req.body;
  if (!sku) throw ApiError.badRequest('sku is required');
  const variant = await Product.addVariant(req.params.id, { brand, manufacturer, colour, size, sku, stockQty });
  return created(res, variant, 'Variant added');
});

// ADM-02: rental periods
const createRentalPeriod = asyncHandler(async (req, res) => {
  const { name, durationUnit, durationValue } = req.body;
  if (!name || !durationUnit) throw ApiError.badRequest('name and durationUnit are required');
  const period = await Product.createRentalPeriod({ name, durationUnit, durationValue });
  return created(res, period, 'Rental period created');
});

// ADM-03 / PRC-01..05: pricelists
const listPricelists = asyncHandler(async (req, res) => {
  const pricelists = await Product.listPricelists({ activeOnly: req.query.activeOnly === 'true' });
  return success(res, pricelists);
});

const createPricelist = asyncHandler(async (req, res) => {
  const { name, type, validFrom, validTo } = req.body;
  if (!name) throw ApiError.badRequest('name is required');
  const pricelist = await Product.createPricelist({ name, type, validFrom, validTo });
  return created(res, pricelist, 'Pricelist created');
});

const addPricelistItem = asyncHandler(async (req, res) => {
  const { productId, variantId, rentalPeriodId, price, depositType, depositValue } = req.body;
  if (!productId || !rentalPeriodId || price === undefined) {
    throw ApiError.badRequest('productId, rentalPeriodId and price are required');
  }
  const item = await Product.addPricelistItem(req.params.id, { productId, variantId, rentalPeriodId, price, depositType, depositValue });
  return created(res, item, 'Pricelist item saved');
});

// ---------------- Admin: user / staff management (ADM-04) ----------------
const listUsers = asyncHandler(async (req, res) => {
  const { role, status, page, limit } = req.query;
  const result = await User.list({ role, status, page, limit });
  return success(res, result);
});

const setUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) throw ApiError.badRequest("status must be 'active' or 'inactive'");
  const user = await User.setStatus(req.params.id, status);
  return success(res, user, `User ${status === 'active' ? 'activated' : 'deactivated'}`);
});

// ---------------- Admin: quotation templates (ADM-05) ----------------
const Order = require('../models/Order');

const listQuotationTemplates = asyncHandler(async (req, res) => {
  const templates = await Order.listQuotationTemplates();
  return success(res, templates);
});

const createQuotationTemplate = asyncHandler(async (req, res) => {
  const { name, headerContent, footerContent } = req.body;
  if (!name) throw ApiError.badRequest('name is required');
  const template = await Order.createQuotationTemplate({ name, headerContent, footerContent, createdBy: req.user.id });
  return created(res, template, 'Quotation template created');
});

// ---------------- Admin: org-wide rental settings (ADM-06) ----------------
const getOrgSettings = asyncHandler(async (req, res) => {
  const rows = await query(`SELECT * FROM org_settings WHERE id = 1`);
  return success(res, rows[0]);
});

const updateOrgSettings = asyncHandler(async (req, res) => {
  const {
    defaultGracePeriodMinutes,
    defaultDepositType,
    defaultDepositValue,
    defaultLateFeeRate,
    defaultLateFeeUnit,
    defaultLateFeeMaxCap,
  } = req.body;

  const fields = [];
  const params = [];
  const map = {
    defaultGracePeriodMinutes: 'default_grace_period_minutes',
    defaultDepositType: 'default_deposit_type',
    defaultDepositValue: 'default_deposit_value',
    defaultLateFeeRate: 'default_late_fee_rate',
    defaultLateFeeUnit: 'default_late_fee_unit',
    defaultLateFeeMaxCap: 'default_late_fee_max_cap',
  };
  const body = { defaultGracePeriodMinutes, defaultDepositType, defaultDepositValue, defaultLateFeeRate, defaultLateFeeUnit, defaultLateFeeMaxCap };
  for (const [key, column] of Object.entries(map)) {
    if (body[key] !== undefined) {
      fields.push(`${column} = ?`);
      params.push(body[key]);
    }
  }
  if (!fields.length) throw ApiError.badRequest('No settings provided to update');
  await query(`UPDATE org_settings SET ${fields.join(', ')} WHERE id = 1`, params);
  const rows = await query(`SELECT * FROM org_settings WHERE id = 1`);
  return success(res, rows[0], 'Organization settings updated');
});

// Admin: manage late fee rules directly (LATE-02..04)
const createLateFeeRule = asyncHandler(async (req, res) => {
  const { scopeType = 'global', scopeId, rate, unit = 'day', gracePeriodMinutes = 60, maxCap } = req.body;
  if (rate === undefined) throw ApiError.badRequest('rate is required');
  const [result] = await require('../config/db').pool.query(
    `INSERT INTO late_fee_rules (scope_type, scope_id, rate, unit, grace_period_minutes, max_cap, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [scopeType, scopeId || null, rate, unit, gracePeriodMinutes, maxCap ?? null]
  );
  const rows = await query(`SELECT * FROM late_fee_rules WHERE id = ?`, [result.insertId]);
  return created(res, rows[0], 'Late fee rule created');
});

const listLateFeeRules = asyncHandler(async (req, res) => {
  const rows = await query(`SELECT * FROM late_fee_rules ORDER BY FIELD(scope_type,'product','category','global')`);
  return success(res, rows);
});

module.exports = {
  listProducts,
  getProduct,
  listCategories,
  listRentalPeriods,
  getPrice,
  createCategory,
  createProduct,
  updateProduct,
  deactivateProduct,
  addVariant,
  createRentalPeriod,
  listPricelists,
  createPricelist,
  addPricelistItem,
  listUsers,
  setUserStatus,
  listQuotationTemplates,
  createQuotationTemplate,
  getOrgSettings,
  updateOrgSettings,
  createLateFeeRule,
  listLateFeeRules,
};
