// config/seedDb.js
// Populates the database with representative sample data so the API can be
// exercised end-to-end immediately after setup. Safe-ish to re-run: it
// checks for existing rows before inserting the big fixtures.
//
// Usage: node config/seedDb.js   (or: npm run db:seed)

const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { db } = require('./env');

async function seed() {
  const conn = await mysql.createConnection({
    host: db.host,
    port: db.port,
    user: db.user,
    password: db.password,
    database: db.name,
  });

  try {
    const [[{ cnt }]] = await conn.query('SELECT COUNT(*) as cnt FROM users');
    if (cnt > 0) {
      console.log('Users table is not empty — skipping seed to avoid duplicates.');
      return;
    }

    console.log('Seeding users...');
    const passwordHash = await bcrypt.hash('Password@123', 10);
    const [sysAdmin] = await conn.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'system_admin')`,
      ['System Administrator', 'sysadmin@rms.local', '9000000001', passwordHash]
    );
    const [admin] = await conn.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'admin')`,
      ['Rental Manager', 'admin@rms.local', '9000000002', passwordHash]
    );
    const [staff] = await conn.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'store_staff')`,
      ['Store Staff', 'staff@rms.local', '9000000003', passwordHash]
    );
    const [customer] = await conn.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'portal_user')`,
      ['Asha Verma', 'asha@example.com', '9000000004', passwordHash]
    );
    const customerId = customer.insertId;

    await conn.query(
      `INSERT INTO addresses (user_id, label, line1, city, state, postal_code, country, is_default)
       VALUES (?, 'Home', '12 MG Road', 'Kolkata', 'West Bengal', '700001', 'India', 1)`,
      [customerId]
    );

    console.log('Seeding categories & products...');
    const categories = ['Cameras', 'Power Tools', 'Camping Gear'];
    const categoryIds = {};
    for (const name of categories) {
      const [res] = await conn.query(`INSERT INTO categories (name) VALUES (?)`, [name]);
      categoryIds[name] = res.insertId;
    }

    const [dslr] = await conn.query(
      `INSERT INTO products (name, description, category_id, status) VALUES (?, ?, ?, 'active')`,
      ['DSLR Camera Kit', 'Full-frame DSLR with 24-70mm lens', categoryIds['Cameras'], ]
    );
    const [drill] = await conn.query(
      `INSERT INTO products (name, description, category_id, status) VALUES (?, ?, ?, 'active')`,
      ['Cordless Drill', '18V cordless drill with two batteries', categoryIds['Power Tools']]
    );
    const [tent] = await conn.query(
      `INSERT INTO products (name, description, category_id, status) VALUES (?, ?, ?, 'active')`,
      ['4-Person Tent', 'Weatherproof camping tent, easy setup', categoryIds['Camping Gear']]
    );

    const [dslrVariant] = await conn.query(
      `INSERT INTO product_variants (product_id, brand, manufacturer, colour, size, sku, stock_qty)
       VALUES (?, 'Canon', 'Canon Inc.', 'Black', 'Standard', 'CAM-DSLR-001', 5)`,
      [dslr.insertId]
    );
    const [drillVariant] = await conn.query(
      `INSERT INTO product_variants (product_id, brand, manufacturer, colour, size, sku, stock_qty)
       VALUES (?, 'Bosch', 'Bosch', 'Blue', 'Standard', 'TOOL-DRILL-001', 10)`,
      [drill.insertId]
    );
    const [tentVariant] = await conn.query(
      `INSERT INTO product_variants (product_id, brand, manufacturer, colour, size, sku, stock_qty)
       VALUES (?, 'Quechua', 'Decathlon', 'Green', '4-Person', 'CAMP-TENT-001', 8)`,
      [tent.insertId]
    );

    console.log('Seeding rental periods...');
    const periods = [
      ['Daily', 'day', 1],
      ['Weekly', 'week', 1],
      ['Monthly', 'month', 1],
    ];
    const periodIds = {};
    for (const [name, unit, val] of periods) {
      const [res] = await conn.query(
        `INSERT INTO rental_periods (name, duration_unit, duration_value) VALUES (?, ?, ?)`,
        [name, unit, val]
      );
      periodIds[unit] = res.insertId;
    }

    console.log('Seeding default pricelist...');
    const [pricelist] = await conn.query(
      `INSERT INTO pricelists (name, type, is_active) VALUES ('Default Pricelist', 'default', 1)`
    );

    const priceRows = [
      [dslr.insertId, dslrVariant.insertId, periodIds.day, 1200, 'percentage', 25],
      [dslr.insertId, dslrVariant.insertId, periodIds.week, 6500, 'percentage', 25],
      [drill.insertId, drillVariant.insertId, periodIds.day, 300, 'fixed', 1000],
      [drill.insertId, drillVariant.insertId, periodIds.week, 1600, 'fixed', 1000],
      [tent.insertId, tentVariant.insertId, periodIds.day, 500, 'percentage', 20],
      [tent.insertId, tentVariant.insertId, periodIds.week, 2800, 'percentage', 20],
    ];
    for (const row of priceRows) {
      await conn.query(
        `INSERT INTO pricelist_items (pricelist_id, product_id, variant_id, rental_period_id, price, deposit_type, deposit_value)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [pricelist.insertId, ...row]
      );
    }

    console.log('Seeding late fee rule (global default)...');
    await conn.query(
      `INSERT INTO late_fee_rules (scope_type, scope_id, rate, unit, grace_period_minutes, max_cap, is_active)
       VALUES ('global', NULL, 100, 'day', 60, 3000, 1)`
    );

    console.log('Seeding a sample quotation template...');
    await conn.query(
      `INSERT INTO quotation_templates (name, header_content, footer_content, created_by)
       VALUES ('Standard Template', 'Thank you for choosing our rental service.', 'Prices include applicable taxes.', ?)`,
      [admin.insertId]
    );

    console.log('Seed complete.');
    console.log('----------------------------------------');
    console.log('Sample login credentials (password: Password@123):');
    console.log('  system_admin : sysadmin@rms.local');
    console.log('  admin        : admin@rms.local');
    console.log('  store_staff  : staff@rms.local');
    console.log('  portal_user  : asha@example.com');
    console.log('----------------------------------------');
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = { seed };
