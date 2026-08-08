// models/User.js
// Data-access layer for the `users`, `addresses` and `payment_methods`
// tables (AUTH / CUST modules). Raw SQL via mysql2 pool — no ORM.

const { query, pool } = require('../config/db');

function stripSecrets(user) {
  if (!user) return user;
  const { password_hash, ...safe } = user;
  return safe;
}

const User = {
  async create({ name, email, phone, passwordHash, role = 'portal_user' }) {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      [name, email, phone || null, passwordHash, role]
    );
    return this.findById(result.insertId);
  },

  async findById(id, includeSecrets = false) {
    const rows = await query(`SELECT * FROM users WHERE id = ? LIMIT 1`, [id]);
    const user = rows[0] || null;
    return includeSecrets ? user : stripSecrets(user);
  },

  async findByEmail(email, includeSecrets = false) {
    const rows = await query(`SELECT * FROM users WHERE email = ? LIMIT 1`, [email]);
    const user = rows[0] || null;
    return includeSecrets ? user : stripSecrets(user);
  },

  async list({ role, status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (role) { conditions.push('role = ?'); params.push(role); }
    if (status) { conditions.push('status = ?'); params.push(status); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;
    const rows = await query(
      `SELECT id, name, email, phone, role, profile_photo_url, status, created_at
       FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(offset)]
    );
    const [{ total }] = await query(`SELECT COUNT(*) as total FROM users ${where}`, params);
    return { rows, total, page: Number(page), limit: Number(limit) };
  },

  async updateProfile(id, { name, phone, profilePhotoUrl }) {
    const fields = [];
    const params = [];
    if (name !== undefined) { fields.push('name = ?'); params.push(name); }
    if (phone !== undefined) { fields.push('phone = ?'); params.push(phone); }
    if (profilePhotoUrl !== undefined) { fields.push('profile_photo_url = ?'); params.push(profilePhotoUrl); }
    if (!fields.length) return this.findById(id);
    params.push(id);
    await query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
    return this.findById(id);
  },

  async setStatus(id, status) {
    await query(`UPDATE users SET status = ? WHERE id = ?`, [status, id]);
    return this.findById(id);
  },

  async updatePassword(id, passwordHash) {
    await query(`UPDATE users SET password_hash = ? WHERE id = ?`, [passwordHash, id]);
    return true;
  },

  // ---- Addresses (CUST-09) ----
  async addAddress(userId, addr) {
    const { label, line1, line2, city, state, postalCode, country, isDefault } = addr;
    if (isDefault) {
      await query(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [userId]);
    }
    const [result] = await pool.query(
      `INSERT INTO addresses (user_id, label, line1, line2, city, state, postal_code, country, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, label || 'Home', line1, line2 || null, city, state || null, postalCode || null, country || 'India', isDefault ? 1 : 0]
    );
    return query(`SELECT * FROM addresses WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  async listAddresses(userId) {
    return query(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC`, [userId]);
  },

  async deleteAddress(userId, addressId) {
    const [result] = await pool.query(`DELETE FROM addresses WHERE id = ? AND user_id = ?`, [addressId, userId]);
    return result.affectedRows > 0;
  },

  // ---- Payment methods (CUST-10) ----
  async addPaymentMethod(userId, { gatewayToken, brand, last4, isDefault }) {
    if (isDefault) {
      await query(`UPDATE payment_methods SET is_default = 0 WHERE user_id = ?`, [userId]);
    }
    const [result] = await pool.query(
      `INSERT INTO payment_methods (user_id, gateway_token, brand, last4, is_default) VALUES (?, ?, ?, ?, ?)`,
      [userId, gatewayToken, brand || null, last4 || null, isDefault ? 1 : 0]
    );
    return query(`SELECT id, user_id, brand, last4, is_default, created_at FROM payment_methods WHERE id = ?`, [result.insertId]).then((r) => r[0]);
  },

  async listPaymentMethods(userId) {
    return query(
      `SELECT id, user_id, brand, last4, is_default, created_at FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC`,
      [userId]
    );
  },

  async deletePaymentMethod(userId, id) {
    const [result] = await pool.query(`DELETE FROM payment_methods WHERE id = ? AND user_id = ?`, [id, userId]);
    return result.affectedRows > 0;
  },

  stripSecrets,
};

module.exports = User;
