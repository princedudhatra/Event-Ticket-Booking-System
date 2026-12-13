const User = require('../models/user.model');
const { hashPassword, verifyPassword } = require('../models/auth/password.service');
const { AppError } = require('../utils/ApiError');
const { signToken } = require('../utils/jwt');

/**
 * Registers a new user account with a hashed password and default 'user' role.
 */
async function registerUser(input) {
  const existingUser = await User.findOne({
    email: input.email,
  });

  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await hashPassword(input.password);

  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const userDto = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return userDto;
  } catch (error) {
    // Handle concurrent duplicate registrations.
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError('Email already registered', 409);
    }

    throw error;
  }
}

/**
 * Authenticates a user by email and password, returning a JWT token and user profile.
 */
async function loginUser(input) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isValid = await verifyPassword(input.password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const userDto = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const token = signToken(userDto);

  return {
    token,
    user: userDto,
  };
}

module.exports = {
  AppError,
  registerUser,
  loginUser,
};
