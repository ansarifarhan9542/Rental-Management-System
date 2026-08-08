// models/Product.js
// Data-access layer for catalog entities: products, product_variants,
// categories, rental_periods, pricelists and pricelist_items.
// (ADM / PRC modules)

const { query, pool } = require('../config/db');

const Product = {
  // ---- Categories ----
  async listCategories() {
    return query(`SELECT * FROM categories ORDER BY name`);
  },

  async createCategory(name) {
    const [result] = await pool.query(`INSERT INTO categories (name) VALUES (?)`, [name]);
    return query(`SELECT * FROM categories WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  // ---- Products (ADM-01) ----
  async create({ name, description, categoryId, imageUrl, status = 'active' }) {
    const [result] = await pool.query(
      `INSERT INTO products (name, description, category_id, image_url, status) VALUES (?, ?, ?, ?, ?)`,
      [name, description || null, categoryId || null, imageUrl || null, status]
    );
    return this.findById(result.insertId);
  },

  async update(id, fields) {
    const map = { name: 'name', description: 'description', categoryId: 'category_id', imageUrl: 'image_url', status: 'status' };
    const sets = [];
    const params = [];
    for (const [key, column] of Object.entries(map)) {
      if (fields[key] !== undefined) {
        sets.push(`${column} = ?`);
        params.push(fields[key]);
      }
    }
    if (!sets.length) return this.findById(id);
    params.push(id);
    await query(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`, params);
    return this.findById(id);
  },

  async deactivate(id) {
    await query(`UPDATE products SET status = 'inactive' WHERE id = ?`, [id]);
    return this.findById(id);
  },

  async findById(id) {
    const rows = await query(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id = ? LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;
    const variants = await this.listVariants(id);
    return { ...rows[0], variants };
  },

  // CUST-01: browse/search with filters
  async search({ q, categoryId, brand, size, colour, status = 'active', page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (status) { conditions.push('p.status = ?'); params.push(status); }
    if (q) { conditions.push('(p.name LIKE ? OR p.description LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
    if (categoryId) { conditions.push('p.category_id = ?'); params.push(categoryId); }
    if (brand || size || colour) {
      conditions.push(`p.id IN (
        SELECT product_id FROM product_variants WHERE 1=1
        ${brand ? 'AND brand = ?' : ''} ${size ? 'AND size = ?' : ''} ${colour ? 'AND colour = ?' : ''}
      )`);
      if (brand) params.push(brand);
      if (size) params.push(size);
      if (colour) params.push(colour);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(
      `SELECT COUNT(*) as total FROM products p ${where}`,
      params
    );
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  // ---- Variants (PRC-04) ----
  async listVariants(productId) {
    return query(`SELECT * FROM product_variants WHERE product_id = ?`, [productId]);
  },

  async addVariant(productId, { brand, manufacturer, colour, size, sku, stockQty = 0 }) {
    const [result] = await pool.query(
      `INSERT INTO product_variants (product_id, brand, manufacturer, colour, size, sku, stock_qty)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [productId, brand || null, manufacturer || null, colour || null, size || null, sku, stockQty]
    );
    return query(`SELECT * FROM product_variants WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  async updateVariantStock(variantId, delta, conn = pool) {
    // delta can be negative (reserve stock) or positive (release stock, PICK-12)
    await conn.query(`UPDATE product_variants SET stock_qty = stock_qty + ? WHERE id = ?`, [delta, variantId]);
  },

  async findVariantById(id) {
    const rows = await query(`SELECT * FROM product_variants WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  // ---- Rental periods (ADM-02) ----
  async listRentalPeriods() {
    return query(`SELECT * FROM rental_periods ORDER BY duration_unit, duration_value`);
  },

  async createRentalPeriod({ name, durationUnit, durationValue = 1 }) {
    const [result] = await pool.query(
      `INSERT INTO rental_periods (name, duration_unit, duration_value) VALUES (?, ?, ?)`,
      [name, durationUnit, durationValue]
    );
    return query(`SELECT * FROM rental_periods WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  // ---- Pricelists (ADM-03, PRC-01..05) ----
  async listPricelists({ activeOnly = false } = {}) {
    const where = activeOnly ? 'WHERE is_active = 1' : '';
    return query(`SELECT * FROM pricelists ${where} ORDER BY type DESC, created_at DESC`);
  },

  async createPricelist({ name, type = 'custom', validFrom, validTo }) {
    const [result] = await pool.query(
      `INSERT INTO pricelists (name, type, valid_from, valid_to) VALUES (?, ?, ?, ?)`,
      [name, type, validFrom || null, validTo || null]
    );
    return query(`SELECT * FROM pricelists WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  async addPricelistItem(pricelistId, { productId, variantId, rentalPeriodId, price, depositType = 'percentage', depositValue = 0 }) {
    await pool.query(
      `INSERT INTO pricelist_items (pricelist_id, product_id, variant_id, rental_period_id, price, deposit_type, deposit_value)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE price = VALUES(price), deposit_type = VALUES(deposit_type), deposit_value = VALUES(deposit_value)`,
      [pricelistId, productId, variantId || null, rentalPeriodId, price, depositType, depositValue]
    );
    return query(
      `SELECT * FROM pricelist_items WHERE pricelist_id = ? AND product_id = ? AND (variant_id <=> ?) AND rental_period_id = ?`,
      [pricelistId, productId, variantId || null, rentalPeriodId]
    ).then((r) => r[0]);
  },

  // Resolves the effective price + deposit rule for a product/variant/period.
  // PRC-01: default pricelist applies unless a more specific/active custom one does.
  async resolvePrice({ productId, variantId, rentalPeriodId, at = new Date() }) {
    const rows = await query(
      `SELECT pi.*, pl.type, pl.valid_from, pl.valid_to FROM pricelist_items pi
       JOIN pricelists pl ON pl.id = pi.pricelist_id
       WHERE pi.product_id = ? AND (pi.variant_id <=> ?) AND pi.rental_period_id = ?
         AND pl.is_active = 1
         AND (pl.valid_from IS NULL OR pl.valid_from <= ?)
         AND (pl.valid_to IS NULL OR pl.valid_to >= ?)
       ORDER BY pl.type = 'custom' DESC, pl.created_at DESC
       LIMIT 1`,
      [productId, variantId || null, rentalPeriodId, at, at]
    );
    return rows[0] || null;
  },
};

module.exports = Product;
