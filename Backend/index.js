// index.js
// Application entrypoint: wires up Express, security middleware, routes,
// error handling, the overdue-scan cron job, and starts the HTTP server.

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cron = require('node-cron');
const path = require('path');

const { port, env, cors: corsConfig } = require('./config/env');
const { testConnection } = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const { flagOverdueOrders } = require('./services/lateFeeEngine');

const authRoutes = require('./routes/auth.routes');
const catalogRoutes = require('./routes/catalog.routes');
const adminRoutes = require('./routes/admin.routes');
const operationsRoutes = require('./routes/operations.routes');
const orderRoutes = require('./routes/order.routes');
const testRoutes = require('./routes/test.routes');

const app = express();

// ---- Global middleware ----
app.use(helmet());
app.use(cors({ origin: corsConfig.origin, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env === 'production' ? 'combined' : 'dev'));

// Static access to generated PDFs / uploaded images (INV-04, ADM-01)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ---- API routes ----
// 4.4: all backend services are exposed as RESTful JSON APIs under /api,
// consumed exclusively over HTTPS in production by the web portal and admin console.
app.use('/api/test', testRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/operations', operationsRoutes);
app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => {
  res.json({
    name: 'Rental Management System API',
    status: 'running',
    docs: 'See README.md for the full endpoint reference.',
  });
});

// ---- Error handling (must be last) ----
app.use(notFoundHandler);
app.use(errorHandler);

// ---- Scheduled job: LATE-01 automatic overdue detection ----
// Runs every 15 minutes; flags orders whose end_date has passed as 'Overdue'
// so the dashboard (DASH-04) and late-fee reporting stay current even
// before a return is physically processed.
cron.schedule('*/15 * * * *', async () => {
  try {
    const count = await flagOverdueOrders();
    if (count > 0) console.log(`[cron] Flagged ${count} order(s) as Overdue.`);
  } catch (err) {
    console.error('[cron] Overdue scan failed:', err.message);
  }
});

// ---- Start server ----
async function start() {
  try {
    await testConnection();
    console.log('Database connection established.');
  } catch (err) {
    console.error('Failed to connect to the database. Check your .env settings and that MySQL is running.');
    console.error(err.message);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`Rental Management System API listening on port ${port} [${env}]`);
  });
}

if (require.main === module) {
  start();
}

module.exports = app;
