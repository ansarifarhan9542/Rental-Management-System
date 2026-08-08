// config/initDb.js
// Creates the MySQL database (if missing) and every table required by the
// Rental Management System SRS (Section 7 - Data Requirements), plus the
// supporting junction/audit tables needed to implement the business rules
// in Section 9. Safe to re-run: every statement uses IF NOT EXISTS.
//
// Usage: node config/initDb.js   (or: npm run db:init)

const mysql = require('mysql2/promise');
const { db } = require('./env');

const DDL = `

-- ========================================================================
-- USERS & ACCESS CONTROL (AUTH module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS users (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(150) NOT NULL,
  email             VARCHAR(190) NOT NULL UNIQUE,
  phone             VARCHAR(30),
  password_hash     VARCHAR(255) NOT NULL,
  role              ENUM('portal_user','admin','store_staff','system_admin') NOT NULL DEFAULT 'portal_user',
  profile_photo_url VARCHAR(500),
  status            ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      BIGINT UNSIGNED NOT NULL,
  token_hash   VARCHAR(255) NOT NULL,
  expires_at   DATETIME NOT NULL,
  used         TINYINT(1) NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS addresses (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT UNSIGNED NOT NULL,
  label       VARCHAR(50) DEFAULT 'Home',
  line1       VARCHAR(255) NOT NULL,
  line2       VARCHAR(255),
  city        VARCHAR(100) NOT NULL,
  state       VARCHAR(100),
  postal_code VARCHAR(20),
  country     VARCHAR(100) NOT NULL DEFAULT 'India',
  is_default  TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payment_methods (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT UNSIGNED NOT NULL,
  gateway_token    VARCHAR(255) NOT NULL, -- tokenized reference only, never raw card data
  brand            VARCHAR(50),
  last4            VARCHAR(4),
  is_default       TINYINT(1) NOT NULL DEFAULT 0,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ========================================================================
-- CATALOG (ADM / PRC modules)
-- ========================================================================
CREATE TABLE IF NOT EXISTS categories (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL UNIQUE,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id           BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  description  TEXT,
  category_id  BIGINT UNSIGNED,
  image_url    VARCHAR(500),
  status       ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_products_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS product_variants (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id    BIGINT UNSIGNED NOT NULL,
  brand         VARCHAR(100),
  manufacturer  VARCHAR(100),
  colour        VARCHAR(50),
  size          VARCHAR(50),
  sku           VARCHAR(100) NOT NULL UNIQUE,
  stock_qty     INT NOT NULL DEFAULT 0,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rental_periods (
  id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  duration_unit  ENUM('hour','day','week','month') NOT NULL,
  duration_value INT NOT NULL DEFAULT 1,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pricelists (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  type        ENUM('default','custom') NOT NULL DEFAULT 'custom',
  valid_from  DATETIME,
  valid_to    DATETIME,
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pricelist_items (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pricelist_id      BIGINT UNSIGNED NOT NULL,
  product_id        BIGINT UNSIGNED NOT NULL,
  variant_id        BIGINT UNSIGNED,
  rental_period_id  BIGINT UNSIGNED NOT NULL,
  price             DECIMAL(12,2) NOT NULL,
  deposit_type      ENUM('fixed','percentage') NOT NULL DEFAULT 'percentage',
  deposit_value     DECIMAL(12,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (pricelist_id) REFERENCES pricelists(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE,
  FOREIGN KEY (rental_period_id) REFERENCES rental_periods(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_price_row (pricelist_id, product_id, variant_id, rental_period_id)
) ENGINE=InnoDB;

-- ========================================================================
-- ORGANIZATION SETTINGS (configurable business rules, ADM-06)
-- ========================================================================
CREATE TABLE IF NOT EXISTS org_settings (
  id                          TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  default_grace_period_minutes INT NOT NULL DEFAULT 60,
  default_deposit_type        ENUM('fixed','percentage') NOT NULL DEFAULT 'percentage',
  default_deposit_value       DECIMAL(12,2) NOT NULL DEFAULT 20,
  default_late_fee_rate       DECIMAL(12,2) NOT NULL DEFAULT 50,
  default_late_fee_unit       ENUM('hour','day','week','month') NOT NULL DEFAULT 'day',
  default_late_fee_max_cap    DECIMAL(12,2) NOT NULL DEFAULT 5000,
  updated_at                  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS late_fee_rules (
  id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  scope_type           ENUM('global','product','category') NOT NULL DEFAULT 'global',
  scope_id             BIGINT UNSIGNED, -- product_id or category_id depending on scope_type; NULL for global
  rate                 DECIMAL(12,2) NOT NULL,
  unit                 ENUM('hour','day','week','month') NOT NULL DEFAULT 'day',
  grace_period_minutes INT NOT NULL DEFAULT 60,
  max_cap              DECIMAL(12,2),
  is_active            TINYINT(1) NOT NULL DEFAULT 1,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_late_fee_scope (scope_type, scope_id)
) ENGINE=InnoDB;

-- ========================================================================
-- QUOTATIONS (QUO module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS quotation_templates (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(150) NOT NULL,
  header_content  TEXT,
  footer_content  TEXT,
  created_by      BIGINT UNSIGNED,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotations (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_name   VARCHAR(150) NOT NULL,
  client_email  VARCHAR(190),
  client_phone  VARCHAR(30),
  status        ENUM('Draft','Sent','Confirmed','Expired','Cancelled') NOT NULL DEFAULT 'Draft',
  template_id   BIGINT UNSIGNED,
  subtotal      DECIMAL(12,2) NOT NULL DEFAULT 0,
  deposit_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_by    BIGINT UNSIGNED,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (template_id) REFERENCES quotation_templates(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_quotations_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS quotation_items (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quotation_id      BIGINT UNSIGNED NOT NULL,
  product_id        BIGINT UNSIGNED NOT NULL,
  variant_id        BIGINT UNSIGNED,
  rental_period_id  BIGINT UNSIGNED NOT NULL,
  quantity          INT NOT NULL DEFAULT 1,
  unit_price        DECIMAL(12,2) NOT NULL,
  start_date        DATETIME NOT NULL,
  end_date          DATETIME NOT NULL,
  FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (variant_id) REFERENCES product_variants(id),
  FOREIGN KEY (rental_period_id) REFERENCES rental_periods(id)
) ENGINE=InnoDB;

-- ========================================================================
-- ORDERS / BOOKINGS (CUST / QUO module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS orders (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id         BIGINT UNSIGNED,          -- NULL for in-store/walk-in orders without a portal account
  quotation_id    BIGINT UNSIGNED,          -- set when the order originates from a confirmed quotation
  status          ENUM('Pending','Confirmed','PickedUp','Active','ReturnPending','Returned','Overdue','Cancelled','Completed')
                    NOT NULL DEFAULT 'Pending',
  delivery_mode   ENUM('delivery','pickup') NOT NULL DEFAULT 'pickup',
  address_id      BIGINT UNSIGNED,
  start_date      DATETIME NOT NULL,
  end_date        DATETIME NOT NULL,
  subtotal        DECIMAL(12,2) NOT NULL DEFAULT 0,
  deposit_amount  DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_amount    DECIMAL(12,2) NOT NULL DEFAULT 0,
  created_by      BIGINT UNSIGNED,          -- admin who created the order (in-store), NULL for self-service
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE SET NULL,
  FOREIGN KEY (address_id) REFERENCES addresses(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_orders_status (status),
  INDEX idx_orders_dates (start_date, end_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id          BIGINT UNSIGNED NOT NULL,
  product_id        BIGINT UNSIGNED NOT NULL,
  variant_id        BIGINT UNSIGNED,
  rental_period_id  BIGINT UNSIGNED NOT NULL,
  quantity          INT NOT NULL DEFAULT 1,
  unit_price        DECIMAL(12,2) NOT NULL,
  start_date        DATETIME NOT NULL,
  end_date          DATETIME NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (variant_id) REFERENCES product_variants(id),
  FOREIGN KEY (rental_period_id) REFERENCES rental_periods(id)
) ENGINE=InnoDB;

-- ========================================================================
-- INVOICES & PAYMENTS (INV module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS invoices (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id        BIGINT UNSIGNED,
  quotation_id    BIGINT UNSIGNED,
  invoice_number  VARCHAR(50) NOT NULL UNIQUE,
  amount          DECIMAL(12,2) NOT NULL,
  tax             DECIMAL(12,2) NOT NULL DEFAULT 0,
  payment_status  ENUM('Pending','Paid','Partially Refunded','Refunded') NOT NULL DEFAULT 'Pending',
  pdf_path        VARCHAR(500),
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  FOREIGN KEY (quotation_id) REFERENCES quotations(id) ON DELETE SET NULL,
  INDEX idx_invoices_status (payment_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice_id        BIGINT UNSIGNED,
  deposit_id        BIGINT UNSIGNED,
  amount            DECIMAL(12,2) NOT NULL,
  method            VARCHAR(50) NOT NULL, -- card, upi, wallet, cash, netbanking
  gateway_reference VARCHAR(150),
  status            ENUM('Initiated','Success','Failed','Refunded') NOT NULL DEFAULT 'Initiated',
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  INDEX idx_payments_status (status)
) ENGINE=InnoDB;

-- ========================================================================
-- SECURITY DEPOSITS (DEP module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS security_deposits (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id    BIGINT UNSIGNED NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  type        ENUM('fixed','percentage') NOT NULL DEFAULT 'percentage',
  status      ENUM('Pending','Collected','Partially Refunded','Fully Refunded') NOT NULL DEFAULT 'Pending',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_deposit_per_order (order_id)
) ENGINE=InnoDB;

-- Immutable audit trail of every deposit transaction (collection / deduction / refund)
CREATE TABLE IF NOT EXISTS deposit_transactions (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  deposit_id  BIGINT UNSIGNED NOT NULL,
  type        ENUM('collection','deduction','refund') NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  reason      VARCHAR(255),
  created_by  BIGINT UNSIGNED,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (deposit_id) REFERENCES security_deposits(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ========================================================================
-- PICKUP & RETURN (PICK module)
-- ========================================================================
CREATE TABLE IF NOT EXISTS pickup_schedule (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id          BIGINT UNSIGNED NOT NULL,
  scheduled_at      DATETIME NOT NULL,
  status            ENUM('Pending','Confirmed','Cancelled') NOT NULL DEFAULT 'Pending',
  checklist_result  JSON,
  confirmed_by      BIGINT UNSIGNED,
  confirmed_at      DATETIME,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (confirmed_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY uniq_pickup_per_order (order_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS return_records (
  id                    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id              BIGINT UNSIGNED NOT NULL,
  returned_at           DATETIME NOT NULL,
  condition_notes       TEXT,
  damage_flag           TINYINT(1) NOT NULL DEFAULT 0,
  accessories_verified  TINYINT(1) NOT NULL DEFAULT 1,
  late_fee_applied      DECIMAL(12,2) NOT NULL DEFAULT 0,
  recorded_by           BIGINT UNSIGNED,
  created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY uniq_return_per_order (order_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS repair_workflows (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  return_id     BIGINT UNSIGNED NOT NULL,
  variant_id    BIGINT UNSIGNED,
  description   TEXT,
  status        ENUM('Reported','InRepair','Resolved') NOT NULL DEFAULT 'Reported',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (return_id) REFERENCES return_records(id) ON DELETE CASCADE,
  FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ========================================================================
-- NOTIFICATIONS
-- ========================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  recipient_id  BIGINT UNSIGNED,
  type          VARCHAR(50) NOT NULL, -- order_confirmed, pickup_confirmed, return_reminder, late_fee_charged, etc.
  channel       ENUM('email','sms') NOT NULL DEFAULT 'email',
  message       TEXT,
  status        ENUM('queued','sent','failed') NOT NULL DEFAULT 'queued',
  sent_at       DATETIME,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ========================================================================
-- AUDIT LOG (cross-cutting; 5.2 / 5.7 - security & auditability)
-- ========================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_id    BIGINT UNSIGNED,
  action      VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id   BIGINT UNSIGNED,
  metadata    JSON,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB;
`;

async function initDb() {
  const { host, port, user, password, name } = db;

  // Step 1: connect without a database selected, create it if missing.
  const bootstrapConn = await mysql.createConnection({ host, port, user, password, multipleStatements: true });
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`Database '${name}' ready.`);
  } finally {
    await bootstrapConn.end();
  }

  // Step 2: connect to the target database and run the full DDL script.
  const conn = await mysql.createConnection({ host, port, user, password, database: name, multipleStatements: true });
  try {
    await conn.query(DDL);
    console.log('All tables created / verified successfully.');

    // Ensure a single org_settings row always exists (id = 1).
    await conn.query(
      `INSERT INTO org_settings (id) VALUES (1) ON DUPLICATE KEY UPDATE id = id`
    );
    console.log('Default org_settings row ensured.');
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  initDb()
    .then(() => {
      console.log('Database initialization complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}

module.exports = { initDb };
