// routes/test.routes.js
// Lightweight health/smoke-test endpoints — useful for uptime checks and
// for verifying the DB connection without touching business logic.

const express = require('express');
const router = express.Router();
const { testConnection } = require('../config/db');
const { success, fail } = require('../utils/apiResponse');

router.get('/ping', (req, res) => success(res, { pong: true, time: new Date().toISOString() }));

router.get('/db-check', async (req, res) => {
  try {
    await testConnection();
    return success(res, { connected: true }, 'Database connection OK');
  } catch (err) {
    return fail(res, 'Database connection failed', 500, err.message);
  }
});

module.exports = router;
