const jwt = require('jsonwebtoken');
const { loadEnv } = require('../config/env');

/**
 * Signs a JWT access token for an authenticated user.
 *
 * @param {{ id: string, email: string, role: string }} user
 * @returns {string}
 */
function signToken(user) {
  const { jwtSecret, jwtExpiresIn } = loadEnv();
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    jwtSecret,
    { expiresIn: jwtExpiresIn }
  );
}

/**
 * Verifies a JWT access token and returns the decoded payload.
 *
 * @param {string} token
 * @returns {object}
 */
function verifyToken(token) {
  const { jwtSecret } = loadEnv();
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.verify(token, jwtSecret);
}

module.exports = {
  signToken,
  verifyToken,
};
