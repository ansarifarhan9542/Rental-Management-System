// controllers/orderController.js
// CUST / QUO / INV modules: online checkout (cart -> order -> invoice),
// in-store quotation-to-invoice workflow, order tracking, and invoice PDFs.

const path = require('path');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Invoice = require('../models/Invoice');
const Deposit = require('../models/Deposit');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const { withTransaction, pool } = require('../config/db');
const { computeDepositAmount, collectDeposit } = require('../services/depositEngine');
const { generateInvoicePdf, generateQuotationPdf } = require('../services/pdfServices');
const { queueNotification } = require('../services/notificationService');

// Resolves price + deposit rule for every cart line and computes totals.
// Shared by both the online checkout and the in-store quotation flow.
async function priceCartItems(items) {
  let subtotal = 0;
  let depositAmount = 0;
  const priced = [];

  for (const item of items) {
    const rule = await Product.resolvePrice({
      productId: item.productId,
      variantId: item.variantId,
      rentalPeriodId: item.rentalPeriodId,
    });
    if (!rule) {
      throw ApiError.badRequest(`No active price found for product ${item.productId}`);
    }
    const quantity = item.quantity || 1;
    const lineTotal = Number(rule.price) * quantity;
    const lineDeposit = computeDepositAmount({
      depositType: rule.deposit_type,
      depositValue: rule.deposit_value,
      rentalSubtotal: lineTotal,
    });

    subtotal += lineTotal;
    depositAmount += lineDeposit;

    priced.push({
      productId: item.productId,
      variantId: item.variantId,
      rentalPeriodId: item.rentalPeriodId,
      quantity,
      unitPrice: rule.price,
      startDate: item.startDate,
      endDate: item.endDate,
    });
  }

  return {
    items: priced,
    subtotal: Math.round(subtotal * 100) / 100,
    depositAmount: Math.round(depositAmount * 100) / 100,
    depositType: 'percentage', // aggregate deposit is tracked as a single collected amount
  };
}

// ==================== ONLINE CHECKOUT (CUST-02..07) ====================

// CUST-05: quote the charge + deposit before payment, without creating an order.
const quoteCart = asyncHandler(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || !items.length) throw ApiError.badRequest('items array is required');
  const priced = await priceCartItems(items);
  return success(res, priced);
});

// CUST-03..07: create the order, collect deposit, generate invoice — all atomically.
const checkout = asyncHandler(async (req, res) => {
  const { items, deliveryMode, addressId, paymentMethod, gatewayReference } = req.body;
  if (!Array.isArray(items) || !items.length) throw ApiError.badRequest('items array is required');
  if (!['delivery', 'pickup'].includes(deliveryMode)) throw ApiError.badRequest("deliveryMode must be 'delivery' or 'pickup'");
  if (deliveryMode === 'delivery' && !addressId) throw ApiError.badRequest('addressId is required for home delivery');

  const priced = await priceCartItems(items);
  const startDate = items[0].startDate;
  const endDate = items.reduce((latest, i) => (new Date(i.endDate) > new Date(latest) ? i.endDate : latest), items[0].endDate);
  const totalAmount = priced.subtotal + priced.depositAmount;

  const result = await withTransaction(async (conn) => {
    const orderId = await Order.create(conn, {
      userId: req.user.id,
      deliveryMode,
      addressId,
      startDate,
      endDate,
      subtotal: priced.subtotal,
      depositAmount: priced.depositAmount,
      totalAmount,
      items: priced.items,
    });

    // Reserve stock for each variant.
    for (const item of priced.items) {
      if (item.variantId) {
        await Product.updateVariantStock(item.variantId, -item.quantity, conn);
      }
    }

    await Order.setStatus(orderId, 'Confirmed', conn);

    const depositId = await collectDeposit(conn, {
      orderId,
      amount: priced.depositAmount,
      type: 'percentage',
      actorId: req.user.id,
    });

    // INV-01: auto-generate invoice on order confirmation
    const invoiceId = await Invoice.create(conn, { orderId, amount: totalAmount, tax: 0 });
    await Invoice.recordPayment(conn, {
      invoiceId,
      depositId,
      amount: totalAmount,
      method: paymentMethod || 'card',
      gatewayReference: gatewayReference || null,
      status: 'Success',
    });
    await Invoice.setPaymentStatus(invoiceId, 'Paid', conn);

    if (deliveryMode === 'pickup') {
      await Order.schedulePickup(orderId, startDate, conn);
    }

    return { orderId, invoiceId, depositId };
  });

  const order = await Order.findById(result.orderId);
  const invoice = await Invoice.findById(result.invoiceId);
  const deposit = await Deposit.findById(result.depositId);

  await queueNotification({
    recipientId: req.user.id,
    type: 'order_confirmed',
    channel: 'email',
    message: `Your order #${order.id} has been confirmed. Total charged: ${totalAmount}`,
  });

  return created(res, { order, invoice, deposit }, 'Order placed successfully');
});

// CUST-08: list / filter / track own orders
const myOrders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const result = await Order.listForUser(req.user.id, { status, page, limit });
  return success(res, result);
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');
  if (req.user.role === 'portal_user' && order.user_id !== req.user.id) {
    throw ApiError.forbidden('You cannot view this order');
  }
  return success(res, order);
});

// Admin: list every order (for ops/dashboard use)
const listAllOrders = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const result = await Order.listAll({ status, page, limit });
  return success(res, result);
});

// CUST-07 / INV-04: download invoice PDF (generates on first request, then reuses the file)
const downloadInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.invoiceId);
  if (!invoice) throw ApiError.notFound('Invoice not found');

  const order = invoice.order_id ? await Order.findById(invoice.order_id) : null;
  if (req.user.role === 'portal_user' && order && order.user_id !== req.user.id) {
    throw ApiError.forbidden('You cannot access this invoice');
  }

  let pdfPath = invoice.pdf_path;
  if (!pdfPath) {
    const deposit = order ? await Deposit.findByOrderId(order.id) : null;
    pdfPath = await generateInvoicePdf({ invoice, order, items: order?.items, deposit });
    await Invoice.setPdfPath(invoice.id, pdfPath);
  }

  return res.download(path.join(process.cwd(), pdfPath));
});

// ==================== IN-STORE QUOTATION -> INVOICE (QUO module) ====================

// QUO-01: admin creates a quotation for a walk-in client
const createQuotation = asyncHandler(async (req, res) => {
  const { clientName, clientEmail, clientPhone, templateId, items } = req.body;
  if (!clientName) throw ApiError.badRequest('clientName is required');
  if (!Array.isArray(items) || !items.length) throw ApiError.badRequest('items array is required');

  const priced = await priceCartItems(items);
  const quotationId = await Order.createQuotation({
    clientName,
    clientEmail,
    clientPhone,
    templateId,
    createdBy: req.user.id,
    items: priced.items,
    subtotal: priced.subtotal,
    depositAmount: priced.depositAmount,
  });

  const quotation = await Order.findQuotationById(quotationId);
  return created(res, quotation, 'Quotation created');
});

const listQuotations = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const result = await Order.listQuotations({ status, page, limit });
  return success(res, result);
});

const getQuotation = asyncHandler(async (req, res) => {
  const quotation = await Order.findQuotationById(req.params.id);
  if (!quotation) throw ApiError.notFound('Quotation not found');
  return success(res, quotation);
});

// QUO-04: update quotation status (Draft, Sent, Confirmed, Expired, Cancelled)
const updateQuotationStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['Draft', 'Sent', 'Confirmed', 'Expired', 'Cancelled'];
  if (!allowed.includes(status)) throw ApiError.badRequest(`status must be one of ${allowed.join(', ')}`);
  if (status === 'Confirmed') throw ApiError.badRequest('Use POST /quotations/:id/confirm to confirm a quotation');

  await Order.setQuotationStatus(req.params.id, status);
  const quotation = await Order.findQuotationById(req.params.id);
  return success(res, quotation, 'Quotation status updated');
});

// QUO-02 / QUO-03 / Business Rule 7: confirm a quotation, converting it into
// a binding order + invoice and collecting payment + deposit atomically.
const confirmQuotation = asyncHandler(async (req, res) => {
  const { deliveryMode = 'pickup', paymentMethod, gatewayReference } = req.body;
  const quotation = await Order.findQuotationById(req.params.id);
  if (!quotation) throw ApiError.notFound('Quotation not found');
  if (quotation.status === 'Confirmed') throw ApiError.conflict('Quotation is already confirmed');
  if (['Expired', 'Cancelled'].includes(quotation.status)) throw ApiError.conflict(`Cannot confirm a ${quotation.status} quotation`);

  const startDate = quotation.items[0].start_date;
  const endDate = quotation.items.reduce((latest, i) => (new Date(i.end_date) > new Date(latest) ? i.end_date : latest), quotation.items[0].end_date);
  const totalAmount = Number(quotation.subtotal) + Number(quotation.deposit_amount);

  const result = await withTransaction(async (conn) => {
    const orderId = await Order.create(conn, {
      quotationId: quotation.id,
      deliveryMode,
      startDate,
      endDate,
      subtotal: quotation.subtotal,
      depositAmount: quotation.deposit_amount,
      totalAmount,
      createdBy: req.user.id,
      items: quotation.items.map((i) => ({
        productId: i.product_id,
        variantId: i.variant_id,
        rentalPeriodId: i.rental_period_id,
        quantity: i.quantity,
        unitPrice: i.unit_price,
        startDate: i.start_date,
        endDate: i.end_date,
      })),
    });

    for (const item of quotation.items) {
      if (item.variant_id) {
        await Product.updateVariantStock(item.variant_id, -item.quantity, conn);
      }
    }

    await Order.setStatus(orderId, 'Confirmed', conn);
    await Order.setQuotationStatus(quotation.id, 'Confirmed', conn);

    const depositId = await collectDeposit(conn, {
      orderId,
      amount: quotation.deposit_amount,
      type: 'percentage',
      actorId: req.user.id,
    });

    const invoiceId = await Invoice.create(conn, { orderId, quotationId: quotation.id, amount: totalAmount, tax: 0 });
    await Invoice.recordPayment(conn, {
      invoiceId,
      depositId,
      amount: totalAmount,
      method: paymentMethod || 'cash',
      gatewayReference: gatewayReference || null,
      status: 'Success',
    });
    await Invoice.setPaymentStatus(invoiceId, 'Paid', conn);

    if (deliveryMode === 'pickup') {
      await Order.schedulePickup(orderId, startDate, conn);
    }

    return { orderId, invoiceId, depositId };
  });

  const order = await Order.findById(result.orderId);
  const invoice = await Invoice.findById(result.invoiceId);
  return success(res, { order, invoice }, 'Quotation confirmed and converted to invoice');
});

// QUO-05: share/download a PDF copy of the quotation
const downloadQuotationPdf = asyncHandler(async (req, res) => {
  const quotation = await Order.findQuotationById(req.params.id);
  if (!quotation) throw ApiError.notFound('Quotation not found');

  let template = null;
  if (quotation.template_id) {
    const rows = await pool.query(`SELECT * FROM quotation_templates WHERE id = ?`, [quotation.template_id]);
    template = rows[0][0] || null;
  }

  const pdfPath = await generateQuotationPdf({ quotation, items: quotation.items, template });
  return res.download(path.join(process.cwd(), pdfPath));
});

module.exports = {
  quoteCart,
  checkout,
  myOrders,
  getOrder,
  listAllOrders,
  downloadInvoice,
  createQuotation,
  listQuotations,
  getQuotation,
  updateQuotationStatus,
  confirmQuotation,
  downloadQuotationPdf,
};
