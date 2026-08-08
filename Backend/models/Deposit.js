// models/Deposit.js
// Data-access layer for security_deposits and deposit_transactions.
// (DEP module) — the audit trail (DEP-07) is append-only by design: rows
// in deposit_transactions are never updated or deleted.

const { query, pool } = require('../config/db');

const Deposit = {
  async create(conn, { orderId, amount, type }) {
    const executor = conn || pool;
    const [result] = await executor.query(
      `INSERT INTO security_deposits (order_id, amount, type, status) VALUES (?, ?, ?, 'Pending')`,
      [orderId, amount, type]
    );
    return result.insertId;
  },

  async findById(id) {
    const rows = await query(`SELECT * FROM security_deposits WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  },

  async findByOrderId(orderId) {
    const rows = await query(`SELECT * FROM security_deposits WHERE order_id = ? LIMIT 1`, [orderId]);
    return rows[0] || null;
  },

  async setStatus(id, status, conn = pool) {
    await conn.query(`UPDATE security_deposits SET status = ? WHERE id = ?`, [status, id]);
  },

  // DEP-07: immutable audit trail of collection / deduction / refund
  async addTransaction(conn, { depositId, type, amount, reason, createdBy }) {
    const executor = conn || pool;
    await executor.query(
      `INSERT INTO deposit_transactions (deposit_id, type, amount, reason, created_by) VALUES (?, ?, ?, ?, ?)`,
      [depositId, type, amount, reason || null, createdBy || null]
    );
  },

  async listTransactions(depositId) {
    return query(`SELECT * FROM deposit_transactions WHERE deposit_id = ? ORDER BY created_at`, [depositId]);
  },

  // DASH-06: total value of security deposits currently held
  async totalHeld() {
    const rows = await query(
      `SELECT COALESCE(SUM(amount), 0) AS total FROM security_deposits WHERE status IN ('Collected','Partially Refunded')`
    );
    return rows[0].total;
  },
};

module.exports = Deposit;
