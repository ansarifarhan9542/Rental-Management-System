// controllers/authcontroller.js
// AUTH module: registration, login, role-based redirect info, password
// reset, and profile self-service (AUTH-01..07).

const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success, created } = require('../utils/apiResponse');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/token');
const { query } = require('../config/db');

// AUTH-02: register a new portal user
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    throw ApiError.badRequest('name, email and password are required');
  }

  const existing = await User.findByEmail(email);
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, phone, passwordHash, role: 'portal_user' });

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  return created(res, { user, accessToken, refreshToken }, 'Registration successful');
});

// AUTH-03 / AUTH-06: login for both portal users and admins/staff
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw ApiError.badRequest('email and password are required');

  const user = await User.findByEmail(email, true); // includeSecrets
  if (!user) throw ApiError.unauthorized('Invalid email or password');
  if (user.status !== 'active') throw ApiError.forbidden('This account has been deactivated');

  const matches = await bcrypt.compare(password, user.password_hash);
  if (!matches) throw ApiError.unauthorized('Invalid email or password');

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id });

  // Tells the frontend where to redirect (portal home vs admin dashboard).
  const redirectTo = ['admin', 'system_admin', 'store_staff'].includes(user.role) ? 'admin_dashboard' : 'portal_home';

  return success(res, { user: User.stripSecrets(user), accessToken, refreshToken, redirectTo }, 'Login successful');
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw ApiError.badRequest('refreshToken is required');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status !== 'active') throw ApiError.unauthorized('User no longer active');

  const accessToken = signAccessToken({ sub: user.id, role: user.role });
  return success(res, { accessToken }, 'Token refreshed');
});

// AUTH-05: request a password reset (email/OTP delivery stubbed via notificationService)
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw ApiError.badRequest('email is required');

  const user = await User.findByEmail(email);
  // Always respond success to avoid leaking which emails are registered.
  if (!user) return success(res, null, 'If that email exists, a reset link has been sent');

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  await query(`INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)`, [user.id, tokenHash, expiresAt]);

  const { queueNotification } = require('../services/notificationService');
  await queueNotification({
    recipientId: user.id,
    type: 'password_reset',
    channel: 'email',
    message: `Your password reset token: ${rawToken} (expires in 30 minutes)`,
  });

  // In development, return the raw token to make the flow testable end-to-end.
  const debug = process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {};
  return success(res, debug, 'If that email exists, a reset link has been sent');
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) throw ApiError.badRequest('token and newPassword are required');

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const rows = await query(
    `SELECT * FROM password_resets WHERE token_hash = ? AND used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1`,
    [tokenHash]
  );
  const record = rows[0];
  if (!record) throw ApiError.badRequest('Invalid or expired reset token');

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.updatePassword(record.user_id, passwordHash);
  await query(`UPDATE password_resets SET used = 1 WHERE id = ?`, [record.id]);

  return success(res, null, 'Password has been reset successfully');
});

// AUTH-07: get / update the authenticated user's own profile
const me = asyncHandler(async (req, res) => {
  return success(res, req.user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, profilePhotoUrl } = req.body;
  const updated = await User.updateProfile(req.user.id, { name, phone, profilePhotoUrl });
  return success(res, updated, 'Profile updated');
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw ApiError.badRequest('currentPassword and newPassword are required');

  const fullUser = await User.findById(req.user.id, true);
  const matches = await bcrypt.compare(currentPassword, fullUser.password_hash);
  if (!matches) throw ApiError.unauthorized('Current password is incorrect');

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await User.updatePassword(req.user.id, passwordHash);
  return success(res, null, 'Password changed successfully');
});

// ---- Address book (CUST-09) ----
const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await User.listAddresses(req.user.id);
  return success(res, addresses);
});

const addAddress = asyncHandler(async (req, res) => {
  const address = await User.addAddress(req.user.id, req.body);
  return created(res, address, 'Address added');
});

const deleteAddress = asyncHandler(async (req, res) => {
  const ok = await User.deleteAddress(req.user.id, req.params.addressId);
  if (!ok) throw ApiError.notFound('Address not found');
  return success(res, null, 'Address removed');
});

// ---- Payment methods (CUST-10) ----
const listPaymentMethods = asyncHandler(async (req, res) => {
  const methods = await User.listPaymentMethods(req.user.id);
  return success(res, methods);
});

const addPaymentMethod = asyncHandler(async (req, res) => {
  const method = await User.addPaymentMethod(req.user.id, req.body);
  return created(res, method, 'Payment method added');
});

const deletePaymentMethod = asyncHandler(async (req, res) => {
  const ok = await User.deletePaymentMethod(req.user.id, req.params.methodId);
  if (!ok) throw ApiError.notFound('Payment method not found');
  return success(res, null, 'Payment method removed');
});

module.exports = {
  register,
  login,
  refresh,
  forgotPassword,
  resetPassword,
  me,
  updateProfile,
  changePassword,
  listAddresses,
  addAddress,
  deleteAddress,
  listPaymentMethods,
  addPaymentMethod,
  deletePaymentMethod,
};
