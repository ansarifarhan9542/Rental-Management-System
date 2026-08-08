# Rental Management System — Backend

Node.js + Express + MySQL backend implementing the Rental Management System
SRS: catalog & pricing, portal checkout, in-store quotations, security
deposit management, automated late fees, pickup/return operations, and a
real-time operations dashboard.

## Tech stack

- Node.js 18+, Express 4
- MySQL 8 (raw SQL via `mysql2`, no ORM)
- JWT auth (`jsonwebtoken`) with bcrypt password hashing
- `pdfkit` for invoice/quotation PDFs
- `node-cron` for the automated overdue-detection job

## Project structure

```
config/          env.js, db.js, initDb.js (schema), seedDb.js (sample data)
controllers/     authcontroller, catalogController, depositControllers,
                 operationsControllers, orderController
middlewares/     auth.js (JWT + RBAC), errorHandler.js
models/          User, Product, Order, Deposit, Invoice — raw-SQL data access
routes/          admin, auth, catalog, operations, order, test
services/        depositEngine, lateFeeEngine, pdfServices, notificationService
utils/           ApiError, apiResponse, asyncHandler, token
uploads/         generated invoice/quotation PDFs (git-ignored)
index.js         app entrypoint
```

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # edit .env with your MySQL credentials and JWT secrets
   ```

3. **Create the database schema**
   ```bash
   npm run db:init
   ```
   Creates the database (if missing) and every table. Safe to re-run.

4. **Seed sample data (optional but recommended)**
   ```bash
   npm run db:seed
   ```
   Creates four users (system_admin, admin, store_staff, portal_user — all
   with password `Password@123`), sample categories/products/variants, a
   default pricelist, a global late fee rule, and a quotation template.

5. **Run the server**
   ```bash
   npm run dev     # nodemon, auto-restart
   npm start       # production
   ```
   Server listens on `PORT` (default `5000`). Health check: `GET /api/test/ping`.

## Authentication

Every protected route expects `Authorization: Bearer <accessToken>`.
Get a token via `POST /api/auth/login`. Roles: `portal_user`, `admin`,
`store_staff`, `system_admin`.

## API reference (high level)

### Auth — `/api/auth`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | /register | Public | Portal user sign-up (AUTH-02) |
| POST | /login | Public | Returns access + refresh tokens (AUTH-03/06) |
| POST | /refresh | Public | Exchange refresh token for new access token |
| POST | /forgot-password | Public | Issues a reset token (AUTH-05) |
| POST | /reset-password | Public | Consume the reset token |
| GET/PATCH | /me | Auth | View/update own profile (AUTH-07) |
| POST | /me/change-password | Auth | |
| GET/POST/DELETE | /me/addresses | Auth | Address book (CUST-09) |
| GET/POST/DELETE | /me/payment-methods | Auth | Saved payment methods (CUST-10) |

### Catalog — `/api/catalog`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | /products | Public | Search/filter (CUST-01) |
| GET | /products/:id | Public | |
| GET | /categories | Public | |
| GET | /rental-periods | Public | |
| GET | /price | Public | Resolved price + deposit rule (CUST-05) |
| POST | /categories, /products | Admin | ADM-01 |
| PATCH/DELETE | /products/:id | Admin | Deactivate, not hard-delete |
| POST | /products/:id/variants | Admin | PRC-04 |
| POST | /rental-periods | Admin | ADM-02 |
| GET/POST | /pricelists | Admin | ADM-03, PRC-01..05 |
| POST | /pricelists/:id/items | Admin | |

### Admin — `/api/admin` (admin/system_admin only)
| Method | Path | Notes |
|---|---|---|
| GET | /users | ADM-04 |
| PATCH | /users/:id/status | Activate/deactivate |
| GET/POST | /quotation-templates | ADM-05 |
| GET/PATCH | /settings | Org-wide rules — grace period, deposit %, late fee rate/cap (ADM-06) |
| GET/POST | /late-fee-rules | Per-product/category overrides (LATE-02..04) |
| GET | /deposits/held-summary | DASH-06 |

### Orders — `/api/orders`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | /cart/quote | Auth | Preview charge + deposit (CUST-05) |
| POST | /checkout | Auth | Places order, collects payment+deposit, generates invoice |
| GET | /my-orders | Auth | CUST-08 |
| GET | /:id | Auth | Owner or admin |
| GET | /:orderId/deposit | Auth | Deposit status + audit trail |
| GET | /invoices/:invoiceId/download | Auth | PDF (INV-04) |
| GET | / | Admin | All orders |
| POST | /quotations | Admin | QUO-01 |
| GET | /quotations/list, /quotations/:id | Admin | |
| PATCH | /quotations/:id/status | Admin | QUO-04 |
| POST | /quotations/:id/confirm | Admin | QUO-02/03 — converts to order + invoice |
| GET | /quotations/:id/pdf | Admin | QUO-05 |

### Operations — `/api/operations` (admin/system_admin/store_staff only)
| Method | Path | Notes |
|---|---|---|
| GET | /dashboard | DASH-01..09 aggregated KPIs |
| POST | /dashboard/rescan-overdue | Manually trigger the overdue scan |
| GET | /pickups | PICK-01 daily pickup list |
| POST | /pickups/:orderId/confirm | PICK-03..06 |
| GET | /returns | PICK-07 daily return list |
| POST | /returns/:orderId/confirm | PICK-08..13 — triggers deposit settlement |
| GET | /late-fees | LATE-07 outstanding vs settled |
| GET | /deposits/order/:orderId, /deposits/:id/transactions | DEP-03/07 |

### Test — `/api/test`
`GET /ping`, `GET /db-check`

## Business rules implemented

- **Deposit**: fixed or percentage, resolved per product/pricelist
  (`services/depositEngine.js`).
- **Late fee**: configurable rate (hourly/daily/weekly/monthly), grace
  period, and max cap, resolved product > category > global
  (`services/lateFeeEngine.js`).
- **Settlement**: on return confirmation, late fee (+ optional damage
  charge) is deducted from the held deposit; any remainder is refunded;
  any shortfall beyond the deposit is recorded (Business Rules 3-6).
- **Audit trail**: every deposit collection/deduction/refund is an
  append-only row in `deposit_transactions` (DEP-07).
- **Stock**: variant stock is reserved at checkout/quotation-confirm and
  released back to inventory only after a return is confirmed (PICK-12).

## Notes for production hardening

- Replace `services/notificationService.js`'s stub dispatch with a real
  SMS/email provider (e.g. Twilio, SendGrid).
- Wire `payments`/checkout to a real payment gateway; the current
  `paymentMethod`/`gatewayReference` fields are pass-through placeholders —
  no card data is ever stored (5.2).
- Put JWT secrets, DB credentials, etc. in a secrets manager, not `.env`,
  for production deployments.
- Add rate limiting (e.g. `express-rate-limit`) on `/api/auth/*`.
