// services/pdfServices.js
// INV-04 / QUO-05: generates downloadable PDF invoices, receipts and
// quotations using pdfkit, and saves them under uploads/invoices|quotations.

const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { uploads } = require('../config/env');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function drawHeader(doc, title) {
  doc.fontSize(20).text('Rental Management System', { align: 'left' });
  doc.moveDown(0.2);
  doc.fontSize(14).fillColor('#555').text(title, { align: 'left' });
  doc.fillColor('#000');
  doc.moveDown(1);
  doc.moveTo(doc.x, doc.y).lineTo(550, doc.y).strokeColor('#cccccc').stroke();
  doc.moveDown(1);
}

function drawItemsTable(doc, items) {
  doc.fontSize(11).font('Helvetica-Bold');
  doc.text('Item', 50, doc.y, { continued: true, width: 220 });
  doc.text('Qty', 270, doc.y - doc.currentLineHeight(), { continued: true, width: 60 });
  doc.text('Unit Price', 330, doc.y - doc.currentLineHeight(), { continued: true, width: 100 });
  doc.text('Line Total', 430, doc.y - doc.currentLineHeight(), { width: 100 });
  doc.moveDown(0.5);
  doc.font('Helvetica');

  let subtotal = 0;
  items.forEach((item) => {
    const lineTotal = Number(item.unit_price) * Number(item.quantity);
    subtotal += lineTotal;
    const y = doc.y;
    doc.text(item.product_name || `Product #${item.product_id}`, 50, y, { width: 220 });
    doc.text(String(item.quantity), 270, y, { width: 60 });
    doc.text(Number(item.unit_price).toFixed(2), 330, y, { width: 100 });
    doc.text(lineTotal.toFixed(2), 430, y, { width: 100 });
    doc.moveDown(0.5);
  });

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#cccccc').stroke();
  doc.moveDown(0.5);
  return subtotal;
}

// Generates an invoice/receipt PDF for a confirmed order.
async function generateInvoicePdf({ invoice, order, items, deposit }) {
  const dir = path.join(process.cwd(), uploads.dir, 'invoices');
  ensureDir(dir);
  const filePath = path.join(dir, `${invoice.invoice_number}.pdf`);

  const doc = new PDFDocument({ margin: 50 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  drawHeader(doc, `Invoice ${invoice.invoice_number}`);
  doc.fontSize(10).fillColor('#333');
  doc.text(`Order ID: ${order?.id ?? 'N/A'}`);
  doc.text(`Invoice Date: ${new Date(invoice.created_at || Date.now()).toLocaleString()}`);
  doc.text(`Payment Status: ${invoice.payment_status}`);
  doc.moveDown(1);

  if (items && items.length) {
    drawItemsTable(doc, items);
  }

  doc.fontSize(11).font('Helvetica-Bold');
  doc.text(`Rental Subtotal: ${Number(order?.subtotal ?? invoice.amount).toFixed(2)}`, { align: 'right' });
  if (deposit) {
    doc.font('Helvetica').text(`Security Deposit: ${Number(deposit.amount).toFixed(2)}`, { align: 'right' });
  }
  doc.font('Helvetica-Bold').text(`Total Amount: ${Number(invoice.amount).toFixed(2)}`, { align: 'right' });

  doc.moveDown(2);
  doc.fontSize(9).font('Helvetica').fillColor('#777').text(
    'This is a system-generated invoice. Thank you for your business.',
    { align: 'center' }
  );

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return path.relative(process.cwd(), filePath);
}

// QUO-05: generates a shareable PDF for a quotation.
async function generateQuotationPdf({ quotation, items, template }) {
  const dir = path.join(process.cwd(), uploads.dir, 'quotations');
  ensureDir(dir);
  const filePath = path.join(dir, `quotation-${quotation.id}.pdf`);

  const doc = new PDFDocument({ margin: 50 });
  const stream = fs.createWriteStream(filePath);
  doc.pipe(stream);

  drawHeader(doc, `Quotation #${quotation.id}`);

  if (template?.header_content) {
    doc.fontSize(10).fillColor('#333').text(template.header_content);
    doc.moveDown(0.5);
  }

  doc.fontSize(10).text(`Client: ${quotation.client_name}`);
  if (quotation.client_email) doc.text(`Email: ${quotation.client_email}`);
  if (quotation.client_phone) doc.text(`Phone: ${quotation.client_phone}`);
  doc.text(`Status: ${quotation.status}`);
  doc.moveDown(1);

  if (items && items.length) {
    drawItemsTable(doc, items);
  }

  doc.fontSize(11).font('Helvetica-Bold');
  doc.text(`Estimated Subtotal: ${Number(quotation.subtotal).toFixed(2)}`, { align: 'right' });
  doc.text(`Estimated Deposit: ${Number(quotation.deposit_amount).toFixed(2)}`, { align: 'right' });

  if (template?.footer_content) {
    doc.moveDown(2);
    doc.fontSize(9).font('Helvetica').fillColor('#777').text(template.footer_content, { align: 'center' });
  }

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  return path.relative(process.cwd(), filePath);
}

module.exports = { generateInvoicePdf, generateQuotationPdf };
