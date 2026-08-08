// models/Invoice.js
// Data-access layer for invoices and payments. (INV module)

const { query, pool } = require('../config/db');

function generateInvoiceNumber() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INV-${stamp}-${rand}`;
}

const Invoice = {
  // INV-01: auto-generated on order/quotation confirmation
  async create(conn, { orderId, quotationId, amount, tax = 0 }) {
    const executor = conn || pool;
    const invoiceNumber = generateInvoiceNumber();
    const [result] = await executor.query(
      `INSERT INTO invoices (order_id, quotation_id, invoice_number, amount, tax, payment_status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [orderId || null, quotationId || null, invoiceNumber, amount, tax]
    );
    return result.insertId;
  },

  async findById(id) {
    const rows = await query(`SELECT * FROM invoices WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  },

  async findByOrderId(orderId) {
    const rows = await query(`SELECT * FROM invoices WHERE order_id = ? LIMIT 1`, [orderId]);
    return rows[0] || null;
  },

  async setPaymentStatus(id, status, conn = pool) {
    await conn.query(`UPDATE invoices SET payment_status = ? WHERE id = ?`, [status, id]);
  },

  async setPdfPath(id, pdfPath) {
    await query(`UPDATE invoices SET pdf_path = ? WHERE id = ?`, [pdfPath, id]);
  },

  async list({ status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (status) { conditions.push('payment_status = ?'); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT * FROM invoices ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM invoices ${where}`, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  // ---- Payments ----
  async recordPayment(conn, { invoiceId, depositId, amount, method, gatewayReference, status = 'Success' }) {
    const executor = conn || pool;
    const [result] = await executor.query(
      `INSERT INTO payments (invoice_id, deposit_id, amount, method, gateway_reference, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [invoiceId || null, depositId || null, amount, method, gatewayReference || null, status]
    );
    return result.insertId;
  },

  async listPaymentsForInvoice(invoiceId) {
    return query(`SELECT * FROM payments WHERE invoice_id = ? ORDER BY created_at`, [invoiceId]);
  },

  // DASH-05: aggregate revenue over a selectable period
  async revenueBetween(from, to) {
    const rows = await query(
      `SELECT COALESCE(SUM(amount), 0) AS revenue FROM invoices
       WHERE payment_status IN ('Paid','Partially Refunded') AND created_at BETWEEN ? AND ?`,
      [from, to]
    );
    return rows[0].revenue;
  },

  generateInvoiceNumber,
};

module.exports = Invoice;
