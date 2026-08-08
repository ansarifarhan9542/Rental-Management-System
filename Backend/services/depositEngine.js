// services/depositEngine.js
// DEP module: the cross-cutting Deposit & Late Fee Engine described in
// SRS Section 6. It is invoked:
//   1. at order/quotation confirmation -> collectDeposit()
//   2. at return confirmation          -> settleDeposit()
// and is the single source of truth for every deposit-related calculation
// (Section 9, Business Rules 1-6).

const { withTransaction } = require('../config/db');
const Deposit = require('../models/Deposit');
const Order = require('../models/Order');
const Invoice = require('../models/Invoice');
const { calculateLateFee } = require('./lateFeeEngine');

// DEP-02: resolves whether the deposit is a fixed amount or a percentage
// of the rental value, and computes the absolute amount to collect.
function computeDepositAmount({ depositType, depositValue, rentalSubtotal }) {
  if (depositType === 'fixed') {
    return Number(depositValue);
  }
  // percentage
  return Math.round(((Number(depositValue) / 100) * Number(rentalSubtotal)) * 100) / 100;
}

// DEP-01 / DEP-03: collect the deposit at order/quotation confirmation.
// Runs inside the same transaction as order creation when `conn` is passed.
async function collectDeposit(conn, { orderId, amount, type, actorId }) {
  const depositId = await Deposit.create(conn, { orderId, amount, type });
  await Deposit.addTransaction(conn, {
    depositId,
    type: 'collection',
    amount,
    reason: 'Security deposit collected at order confirmation',
    createdBy: actorId,
  });
  await Deposit.setStatus(depositId, 'Collected', conn);
  return depositId;
}

// DEP-04/05/06, LATE-05/06, Business Rules 3-6:
// Settles the deposit when a return is confirmed. Deducts any late fee
// (and optional damage charge) from the held deposit, refunds whatever
// remains, and records a shortfall as an outstanding balance if the fee
// exceeds the deposit amount.
async function settleDeposit({ orderId, returnedAt, damageCharge = 0, actorId }) {
  return withTransaction(async (conn) => {
    const [order] = await conn.query(`SELECT * FROM orders WHERE id = ? FOR UPDATE`, [orderId]);
    const orderRow = order[0];
    if (!orderRow) throw new Error('Order not found');

    const [depositRows] = await conn.query(`SELECT * FROM security_deposits WHERE order_id = ? FOR UPDATE`, [orderId]);
    const deposit = depositRows[0];
    if (!deposit) throw new Error('No security deposit found for this order');

    // Determine late fee using the first order item's product/category scope.
    const [items] = await conn.query(
      `SELECT oi.product_id, p.category_id FROM order_items oi
       JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ? LIMIT 1`,
      [orderId]
    );
    const scope = items[0] || {};
    const { lateFee, isLate, minutesLate } = await calculateLateFee({
      dueDate: orderRow.end_date,
      returnedAt: returnedAt || new Date(),
      productId: scope.product_id,
      categoryId: scope.category_id,
    });

    const totalDeduction = Math.round((lateFee + Number(damageCharge)) * 100) / 100;
    const depositAmount = Number(deposit.amount);
    const refundable = Math.max(0, Math.round((depositAmount - totalDeduction) * 100) / 100);
    const shortfall = Math.max(0, Math.round((totalDeduction - depositAmount) * 100) / 100);

    if (totalDeduction > 0) {
      await conn.query(
        `INSERT INTO deposit_transactions (deposit_id, type, amount, reason, created_by) VALUES (?, 'deduction', ?, ?, ?)`,
        [deposit.id, totalDeduction, isLate ? `Late fee (${minutesLate} min overdue)${damageCharge ? ' + damage charge' : ''}` : 'Damage charge', actorId || null]
      );
    }

    if (refundable > 0) {
      await conn.query(
        `INSERT INTO deposit_transactions (deposit_id, type, amount, reason, created_by) VALUES (?, 'refund', ?, 'Balance refunded after settlement', ?)`,
        [deposit.id, refundable, actorId || null]
      );
    }

    // DEP-03 status mapping against the four allowed states:
    //  - no deduction at all              -> Fully Refunded  (Business Rule 3)
    //  - any deduction (partial or full,
    //    including a shortfall)           -> Partially Refunded (Business Rules 4-6;
    //                                        "partially" reflects that the deposit
    //                                        itself was not returned untouched)
    const finalStatus = totalDeduction === 0 ? 'Fully Refunded' : 'Partially Refunded';
    await conn.query(`UPDATE security_deposits SET status = ? WHERE id = ?`, [finalStatus, deposit.id]);

    await conn.query(`UPDATE orders SET status = 'Returned' WHERE id = ?`, [orderId]);

    // Release stock back to inventory now that the return is confirmed (PICK-12).
    const [orderItems] = await conn.query(`SELECT variant_id, quantity FROM order_items WHERE order_id = ?`, [orderId]);
    for (const item of orderItems) {
      if (item.variant_id) {
        await conn.query(`UPDATE product_variants SET stock_qty = stock_qty + ? WHERE id = ?`, [item.quantity, item.variant_id]);
      }
    }

    // LATE-06: generate a settlement invoice documenting the late fee / deduction, if any.
    let settlementInvoiceId = null;
    if (totalDeduction > 0) {
      const invoiceNumber = Invoice.generateInvoiceNumber();
      const [invResult] = await conn.query(
        `INSERT INTO invoices (order_id, invoice_number, amount, tax, payment_status) VALUES (?, ?, ?, 0, 'Paid')`,
        [orderId, invoiceNumber, totalDeduction]
      );
      settlementInvoiceId = invResult.insertId;
    }

    return {
      depositId: deposit.id,
      lateFee,
      damageCharge: Number(damageCharge),
      totalDeduction,
      refundable,
      shortfall,
      isLate,
      minutesLate,
      settlementInvoiceId,
    };
  });
}

module.exports = { computeDepositAmount, collectDeposit, settleDeposit };
