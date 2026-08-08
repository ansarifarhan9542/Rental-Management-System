// config/db.js
// Shared MySQL connection pool (mysql2/promise) used by every model.
const mysql = require('mysql2/promise');
const { db } = require('./env');

const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.name,
  waitForConnections: true,
  connectionLimit: db.connectionLimit,
  queueLimit: 0,
  decimalNumbers: true, // return DECIMAL columns as JS numbers, not strings
  namedPlaceholders: true,
});

// Quick helper for simple query + params (positional `?`) usage.
async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Run a callback inside a transaction. The callback receives a connection
// that must be used for every statement in the transaction.
async function withTransaction(callback) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function testConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.query('SELECT 1');
    return true;
  } finally {
    conn.release();
  }
}

module.exports = { pool, query, withTransaction, testConnection };
