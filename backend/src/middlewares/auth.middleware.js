const User = require('../models/user.model');
const { AppError } = require('../utils/ApiError');
const { verifyToken } = require('../utils/jwt');

/**
 * Authenticates incoming requests using a Bearer JWT token.
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new AppError('Authentication required', 401));
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      next(new AppError('Authentication required', 401));
      return;
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      next(new AppError('Invalid or expired token', 401));
      return;
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      next(new AppError('User account not found', 401));
      return;
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Restricts route access to users whose role is included in allowedRoles.
 */
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError('Forbidden: insufficient permissions', 403));
      return;
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize,
};
