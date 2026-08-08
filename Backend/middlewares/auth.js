// middlewares/auth.js
// AUTH-03 / AUTH-04: authenticates the bearer token and enforces
// role-based access control for admin-only / staff-only routes.

const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/token');
const User = require('../models/User');

// Verifies the JWT and attaches the current user to req.user.
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw ApiError.unauthorized('Missing or malformed Authorization header');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      throw ApiError.unauthorized('Invalid or expired token');
    }

    const user = await User.findById(payload.sub);
    if (!user || user.status !== 'active') {
      throw ApiError.unauthorized('User account is inactive or no longer exists');
    }

    req.user = user; // password_hash is stripped in the model layer
    next();
  } catch (err) {
    next(err);
  }
}

// Restricts a route to one or more roles. Usage: authorize('admin', 'system_admin')
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
}

module.exports = { authenticate, authorize };
