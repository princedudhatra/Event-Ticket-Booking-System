const { registerSchema, loginSchema } = require('../models/auth/auth.validation');
const { registerUser, loginUser } = require('../services/auth.service');

function formatValidationErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

async function register(req, res, next) {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formatValidationErrors(validation.error),
      });
      return;
    }

    const user = await registerUser(validation.data);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formatValidationErrors(validation.error),
      });
      return;
    }

    const result = await loginUser(validation.data);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.status(200).json({
    success: true,
    data: req.user,
  });
}

module.exports = {
  register,
  login,
  me,
};
