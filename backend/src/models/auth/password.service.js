const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password using bcryptjs.
 *
 * @param {string} password - Plain-text password to hash.
 * @returns {Promise<string>} Salted bcrypt password hash.
 */
async function hashPassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('Password must be a non-empty string');
  }

  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verifies a plain-text password against a stored bcrypt hash.
 *
 * @param {string} password - Plain-text password candidate.
 * @param {string} passwordHash - Stored bcrypt hash.
 * @returns {Promise<boolean>} True if the password matches the hash.
 */
async function verifyPassword(password, passwordHash) {
  if (
    typeof password !== 'string' ||
    typeof passwordHash !== 'string' ||
    password.length === 0 ||
    passwordHash.length === 0
  ) {
    return false;
  }

  return bcrypt.compare(password, passwordHash);
}

module.exports = {
  SALT_ROUNDS,
  hashPassword,
  verifyPassword,
};
