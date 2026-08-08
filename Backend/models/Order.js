// models/Order.js
// Data-access layer for orders/bookings, quotations, pickup schedule and
// return records. (CUST / QUO / PICK modules)

const { query, pool } = require('../config/db');

const Order = {
  // ================= ORDERS =================
  async create(conn, { userId, quotationId, deliveryMode, addressId, startDate, endDate, subtotal, depositAmount, totalAmount, createdBy, items }) {
    const executor = conn || pool;
    const [result] = await executor.query(
      `INSERT INTO orders (user_id, quotation_id, status, delivery_mode, address_id, start_date, end_date, subtotal, deposit_amount, total_amount, created_by)
       VALUES (?, ?, 'Pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId || null, quotationId || null, deliveryMode, addressId || null, startDate, endDate, subtotal, depositAmount, totalAmount, createdBy || null]
    );
    const orderId = result.insertId;
    for (const item of items) {
      await executor.query(
        `INSERT INTO order_items (order_id, product_id, variant_id, rental_period_id, quantity, unit_price, start_date, end_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.variantId || null, item.rentalPeriodId, item.quantity, item.unitPrice, item.startDate, item.endDate]
      );
    }
    return orderId;
  },

  async findById(id) {
    const rows = await query(`SELECT * FROM orders WHERE id = ? LIMIT 1`, [id]);
    if (!rows[0]) return null;
    const items = await query(
      `SELECT oi.*, p.name AS product_name FROM order_items oi
       JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ?`,
      [id]
    );
    return { ...rows[0], items };
  },

  async setStatus(id, status, conn = pool) {
    await conn.query(`UPDATE orders SET status = ? WHERE id = ?`, [status, id]);
  },

  // CUST-08: list/filter/track orders
  async listForUser(userId, { status, page = 1, limit = 20 } = {}) {
    const conditions = ['user_id = ?'];
    const params = [userId];
    if (status) { conditions.push('status = ?'); params.push(status); }
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT * FROM orders WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM orders WHERE ${conditions.join(' AND ')}`, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  async listAll({ status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (status) { conditions.push('status = ?'); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM orders ${where}`, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  // Orders overdue: end_date passed but not yet returned (LATE-01)
  async findOverdue() {
    return query(
      `SELECT * FROM orders WHERE end_date < NOW() AND status IN ('Confirmed','PickedUp','Active')`
    );
  },

  // Orders due for pickup/return today (DASH-02, PICK-01, PICK-07)
  async findDueToday(kind) {
    if (kind === 'pickup') {
      return query(
        `SELECT o.*, ps.scheduled_at, ps.status AS pickup_status FROM orders o
         JOIN pickup_schedule ps ON ps.order_id = o.id
         WHERE DATE(ps.scheduled_at) = CURDATE() AND ps.status = 'Pending'`
      );
    }
    return query(
      `SELECT * FROM orders WHERE DATE(end_date) = CURDATE() AND status IN ('Confirmed','PickedUp','Active')`
    );
  },

  // ================= QUOTATIONS (QUO module) =================
  async createQuotation({ clientName, clientEmail, clientPhone, templateId, createdBy, items, subtotal, depositAmount }) {
    return require('../config/db').withTransaction(async (conn) => {
      const [result] = await conn.query(
        `INSERT INTO quotations (client_name, client_email, client_phone, status, template_id, subtotal, deposit_amount, created_by)
         VALUES (?, ?, ?, 'Draft', ?, ?, ?, ?)`,
        [clientName, clientEmail || null, clientPhone || null, templateId || null, subtotal, depositAmount, createdBy || null]
      );
      const quotationId = result.insertId;
      for (const item of items) {
        await conn.query(
          `INSERT INTO quotation_items (quotation_id, product_id, variant_id, rental_period_id, quantity, unit_price, start_date, end_date)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [quotationId, item.productId, item.variantId || null, item.rentalPeriodId, item.quantity, item.unitPrice, item.startDate, item.endDate]
        );
      }
      return quotationId;
    });
  },

  async findQuotationById(id) {
    const rows = await query(`SELECT * FROM quotations WHERE id = ? LIMIT 1`, [id]);
    if (!rows[0]) return null;
    const items = await query(
      `SELECT qi.*, p.name AS product_name FROM quotation_items qi
       JOIN products p ON p.id = qi.product_id WHERE qi.quotation_id = ?`,
      [id]
    );
    return { ...rows[0], items };
  },

  async listQuotations({ status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (status) { conditions.push('status = ?'); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT * FROM quotations ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM quotations ${where}`, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  async setQuotationStatus(id, status, conn = pool) {
    await conn.query(`UPDATE quotations SET status = ? WHERE id = ?`, [status, id]);
  },

  // ---- Quotation templates (ADM-05) ----
  async listQuotationTemplates() {
    return query(`SELECT * FROM quotation_templates ORDER BY created_at DESC`);
  },

  async createQuotationTemplate({ name, headerContent, footerContent, createdBy }) {
    const [result] = await pool.query(
      `INSERT INTO quotation_templates (name, header_content, footer_content, created_by) VALUES (?, ?, ?, ?)`,
      [name, headerContent || null, footerContent || null, createdBy || null]
    );
    return query(`SELECT * FROM quotation_templates WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  // ================= PICKUP / RETURN (PICK module) =================
  async schedulePickup(orderId, scheduledAt, conn = pool) {
    await conn.query(
      `INSERT INTO pickup_schedule (order_id, scheduled_at, status) VALUES (?, ?, 'Pending')
       ON DUPLICATE KEY UPDATE scheduled_at = VALUES(scheduled_at), status = 'Pending'`,
      [orderId, scheduledAt]
    );
  },

  async confirmPickup(orderId, { confirmedBy, checklistResult }) {
    return require('../config/db').withTransaction(async (conn) => {
      await conn.query(
        `UPDATE pickup_schedule SET status = 'Confirmed', checklist_result = ?, confirmed_by = ?, confirmed_at = NOW() WHERE order_id = ?`,
        [JSON.stringify(checklistResult || {}), confirmedBy, orderId]
      );
      await conn.query(`UPDATE orders SET status = 'PickedUp' WHERE id = ?`, [orderId]);
      return true;
    });
  },

  async listPickupSchedule({ date } = {}) {
    const where = date ? 'WHERE DATE(ps.scheduled_at) = ?' : "WHERE DATE(ps.scheduled_at) = CURDATE()";
    const params = date ? [date] : [];
    return query(
      `SELECT ps.*, o.status AS order_status, o.delivery_mode FROM pickup_schedule ps
       JOIN orders o ON o.id = ps.order_id ${where} ORDER BY ps.scheduled_at`,
      params
    );
  },

  async listReturnSchedule({ date } = {}) {
    const where = date ? 'WHERE DATE(end_date) = ?' : 'WHERE DATE(end_date) = CURDATE()';
    const params = date ? [date] : [];
    return query(
      `SELECT * FROM orders ${where} AND status IN ('Confirmed','PickedUp','Active') ORDER BY end_date`,
      params
    );
  },

  async recordReturn(orderId, { returnedAt, conditionNotes, damageFlag, accessoriesVerified, lateFeeApplied, recordedBy }, conn = pool) {
    await conn.query(
      `INSERT INTO return_records (order_id, returned_at, condition_notes, damage_flag, accessories_verified, late_fee_applied, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE returned_at = VALUES(returned_at), condition_notes = VALUES(condition_notes),
         damage_flag = VALUES(damage_flag), accessories_verified = VALUES(accessories_verified),
         late_fee_applied = VALUES(late_fee_applied), recorded_by = VALUES(recorded_by)`,
      [orderId, returnedAt, conditionNotes || null, damageFlag ? 1 : 0, accessoriesVerified ? 1 : 0, lateFeeApplied || 0, recordedBy || null]
    );
    const rows = await conn.query(`SELECT * FROM return_records WHERE order_id = ?`, [orderId]);
    return Array.isArray(rows[0]) ? rows[0][0] : rows[0];
  },

  async findReturnByOrderId(orderId) {
    const rows = await query(`SELECT * FROM return_records WHERE order_id = ?`, [orderId]);
    return rows[0] || null;
  },

  async createRepairWorkflow({ returnId, variantId, description }) {
    const [result] = await pool.query(
      `INSERT INTO repair_workflows (return_id, variant_id, description, status) VALUES (?, ?, ?, 'Reported')`,
      [returnId, variantId || null, description || null]
    );
    return query(`SELECT * FROM repair_workflows WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },
};

module.exports = Order;
