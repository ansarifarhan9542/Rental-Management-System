// services/lateFeeEngine.js
// LATE module: automated late-return detection and fee calculation.
//
// Business rules implemented here (SRS Section 9):
//  4. Late fee = configured rate x elapsed units (hourly/daily/weekly/monthly),
//     capped at a configured maximum.
//  Grace period: no fee is charged within the configured grace window after
//     the due return time (LATE-03).
//  Fee scope resolution order: product-specific rule > category-specific
//     rule > global/org default rule (LATE-02).

const { query } = require('../config/db');

const MS_PER_UNIT = {
  hour: 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000, // simplified fixed 30-day month for billing purposes
};

// Finds the most specific active late fee rule for an order's items.
// Falls back to org_settings defaults if no explicit rule matches.
async function resolveLateFeeRule({ productId, categoryId }) {
  const rows = await query(
    `SELECT * FROM late_fee_rules
     WHERE is_active = 1 AND (
       (scope_type = 'product' AND scope_id = ?) OR
       (scope_type = 'category' AND scope_id = ?) OR
       (scope_type = 'global')
     )
     ORDER BY FIELD(scope_type, 'product', 'category', 'global')
     LIMIT 1`,
    [productId || 0, categoryId || 0]
  );

  if (rows[0]) return rows[0];

  const [settings] = await query(`SELECT * FROM org_settings WHERE id = 1`);
  return {
    scope_type: 'global',
    rate: settings.default_late_fee_rate,
    unit: settings.default_late_fee_unit,
    grace_period_minutes: settings.default_grace_period_minutes,
    max_cap: settings.default_late_fee_max_cap,
  };
}

// LATE-01 / LATE-02 / LATE-03 / LATE-04:
// Computes the late fee for a single order given its due date and the
// actual return timestamp. Returns { lateFee, isLate, minutesLate, rule }.
async function calculateLateFee({ dueDate, returnedAt, productId, categoryId }) {
  const due = new Date(dueDate).getTime();
  const returned = new Date(returnedAt).getTime();
  const rule = await resolveLateFeeRule({ productId, categoryId });

  const graceMs = (rule.grace_period_minutes || 0) * 60 * 1000;
  const elapsedMs = returned - due;

  if (elapsedMs <= graceMs) {
    return { lateFee: 0, isLate: false, minutesLate: Math.max(0, Math.round(elapsedMs / 60000)), rule };
  }

  const chargeableMs = elapsedMs - graceMs;
  const unitMs = MS_PER_UNIT[rule.unit] || MS_PER_UNIT.day;
  const unitsLate = Math.ceil(chargeableMs / unitMs); // partial unit rounds up
  let lateFee = Number(rule.rate) * unitsLate;

  if (rule.max_cap !== null && rule.max_cap !== undefined) {
    lateFee = Math.min(lateFee, Number(rule.max_cap));
  }

  return {
    lateFee: Math.round(lateFee * 100) / 100,
    isLate: true,
    minutesLate: Math.round(elapsedMs / 60000),
    unitsLate,
    rule,
  };
}

// Batch scan used by the scheduled job / DASH overdue widget: flags any
// active order whose end_date has passed as 'Overdue' without altering
// deposit state (settlement only happens at actual return confirmation).
async function flagOverdueOrders() {
  const overdue = await query(
    `SELECT id FROM orders WHERE end_date < NOW() AND status IN ('Confirmed','PickedUp','Active')`
  );
  if (!overdue.length) return 0;
  const ids = overdue.map((o) => o.id);
  await query(`UPDATE orders SET status = 'Overdue' WHERE id IN (${ids.map(() => '?').join(',')})`, ids);
  return ids.length;
}

module.exports = { calculateLateFee, resolveLateFeeRule, flagOverdueOrders };
