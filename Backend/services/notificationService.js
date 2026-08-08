// services/notificationService.js
// 4.4: outbound notifications are sent asynchronously so they never block
// transactional flows (order confirmation, pickup, late fee, etc.).
// This is a lightweight stub: it queues the notification in the database
// and logs it. Swap the `dispatch` internals for a real SMS/email provider
// integration without touching any caller.

const { query } = require('../config/db');

async function queueNotification({ recipientId, type, channel = 'email', message }) {
  const [result] = await require('../config/db').pool.query(
    `INSERT INTO notifications (recipient_id, type, channel, message, status) VALUES (?, ?, ?, ?, 'queued')`,
    [recipientId || null, type, channel, message || null]
  );
  // Fire-and-forget dispatch; failures are recorded, never thrown to the caller.
  dispatch(result.insertId).catch((err) => console.error('Notification dispatch failed:', err.message));
  return result.insertId;
}

async function dispatch(notificationId) {
  try {
    // Placeholder for a real provider call (SMS gateway / email service).
    await query(`UPDATE notifications SET status = 'sent', sent_at = NOW() WHERE id = ?`, [notificationId]);
  } catch (err) {
    await query(`UPDATE notifications SET status = 'failed' WHERE id = ?`, [notificationId]).catch(() => {});
    throw err;
  }
}

module.exports = { queueNotification };
