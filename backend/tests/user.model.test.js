const mongoose = require('mongoose');
const User = require('../src/models/user.model');

describe('User Model (src/models/user.model)', () => {
  const validUserData = {
    name: 'Prince Patel',
    email: 'prince@example.com',
    passwordHash: '$2b$10$hashedpasswordexamplevalue1234567890',
  };

  describe('Schema configuration', () => {
    it('exports a Mongoose model named User', () => {
      expect(User.modelName).toBe('User');
      expect(User.prototype).toBeInstanceOf(mongoose.Model);
    });

    it('enables timestamps (createdAt and updatedAt)', () => {
      expect(User.schema.options.timestamps).toBe(true);
      expect(User.schema.path('createdAt')).toBeDefined();
      expect(User.schema.path('updatedAt')).toBeDefined();
    });

    it('configures email as unique, lowercase, and trimmed', () => {
      const emailPath = User.schema.path('email');

      expect(emailPath.options.required).toBeTruthy();
      expect(emailPath.options.unique).toBe(true);
      expect(emailPath.options.lowercase).toBe(true);
      expect(emailPath.options.trim).toBe(true);
    });

    it('configures role enum with default user', () => {
      const rolePath = User.schema.path('role');

      expect(rolePath.options.enum).toEqual(['user', 'admin']);
      expect(rolePath.options.default).toBe('user');
    });
  });

  describe('Defaults and field normalization', () => {
    it('creates a valid user and defaults role to user', async () => {
      const user = new User(validUserData);

      await expect(user.validate()).resolves.toBeUndefined();
      expect(user.name).toBe('Prince Patel');
      expect(user.email).toBe('prince@example.com');
      expect(user.role).toBe('user');
    });

    it('trims name and trims + lowercases email', async () => {
      const user = new User({
        ...validUserData,
        name: '  Prince Patel  ',
        email: '  PRINCE.Patel@Example.COM  ',
      });

      await expect(user.validate()).resolves.toBeUndefined();
      expect(user.name).toBe('Prince Patel');
      expect(user.email).toBe('prince.patel@example.com');
    });

    it('accepts admin as a valid role', async () => {
      const adminUser = new User({
        ...validUserData,
        role: 'admin',
      });

      await expect(adminUser.validate()).resolves.toBeUndefined();
      expect(adminUser.role).toBe('admin');
    });
  });

  describe('Validation rules', () => {
    it('fails validation when name is missing or blank', async () => {
      const missingName = new User({
        email: validUserData.email,
        passwordHash: validUserData.passwordHash,
      });
      const blankName = new User({
        ...validUserData,
        name: '   ',
      });

      await expect(missingName.validate()).rejects.toMatchObject({
        errors: { name: expect.anything() },
      });
      await expect(blankName.validate()).rejects.toMatchObject({
        errors: { name: expect.anything() },
      });
    });

    it('fails validation when email is missing or invalid', async () => {
      const missingEmail = new User({
        name: validUserData.name,
        passwordHash: validUserData.passwordHash,
      });
      const invalidEmail = new User({
        ...validUserData,
        email: 'not-a-valid-email',
      });

      await expect(missingEmail.validate()).rejects.toMatchObject({
        errors: { email: expect.anything() },
      });
      await expect(invalidEmail.validate()).rejects.toMatchObject({
        errors: { email: expect.anything() },
      });
    });

    it('fails validation when passwordHash is missing', async () => {
      const user = new User({
        name: validUserData.name,
        email: validUserData.email,
      });

      await expect(user.validate()).rejects.toMatchObject({
        errors: { passwordHash: expect.anything() },
      });
    });

    it('fails validation when role is not in allowed enum', async () => {
      const user = new User({
        ...validUserData,
        role: 'superadmin',
      });

      await expect(user.validate()).rejects.toMatchObject({
        errors: { role: expect.anything() },
      });
    });
  });

  describe('Serialization safety', () => {
    it('excludes passwordHash from toJSON output', () => {
      const user = new User(validUserData);
      const json = user.toJSON();

      expect(json.passwordHash).toBeUndefined();
      expect(json.name).toBe(validUserData.name);
      expect(json.email).toBe(validUserData.email);
      expect(json.role).toBe('user');
    });
  });
});
