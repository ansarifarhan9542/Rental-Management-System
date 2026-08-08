// config/env.js
// Centralised, validated access to environment variables.
require('dotenv').config();

function required(name, fallback) {
  const val = process.env[name] ?? fallback;
  if (val === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return val;
}

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'rental_management_system',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
  },

  jwt: {
    secret: required('JWT_SECRET', 'dev_only_insecure_secret_change_me'),
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_only_insecure_refresh_secret_change_me',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  business: {
    defaultGracePeriodMinutes: parseInt(process.env.DEFAULT_GRACE_PERIOD_MINUTES || '60', 10),
    defaultLateFeeRate: parseFloat(process.env.DEFAULT_LATE_FEE_RATE || '50'),
    defaultLateFeeUnit: process.env.DEFAULT_LATE_FEE_UNIT || 'day',
    defaultLateFeeMaxCap: parseFloat(process.env.DEFAULT_LATE_FEE_MAX_CAP || '5000'),
    defaultDepositPercentage: parseFloat(process.env.DEFAULT_DEPOSIT_PERCENTAGE || '20'),
  },

  cors: {
    origin: process.env.CORS_ORIGIN || '*',
  },

  uploads: {
    dir: process.env.UPLOAD_DIR || 'uploads',
    maxMb: parseInt(process.env.MAX_UPLOAD_MB || '5', 10),
  },
};
