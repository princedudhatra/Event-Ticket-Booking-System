const { hashPassword, verifyPassword } = require('../src/models/auth/password.service');

describe('Password Service (src/services/password.service)', () => {
  it('hashes a plain-text password with bcrypt', async () => {
    const password = 'MyPassword123';

    const hashedPassword = await hashPassword(password);

    expect(hashedPassword).not.toBe(password);
    expect(hashedPassword).toMatch(/^\$2[aby]\$12\$/);
  });

  it('throws when hashing an empty or non-string password', async () => {
    await expect(hashPassword('')).rejects.toThrow('Password must be a non-empty string');
    await expect(hashPassword(null)).rejects.toThrow('Password must be a non-empty string');
    await expect(hashPassword(undefined)).rejects.toThrow('Password must be a non-empty string');
  });

  it('verifies a matching plain-text password', async () => {
    const password = 'MyPassword123';
    const hashedPassword = await hashPassword(password);

    const result = await verifyPassword(password, hashedPassword);

    expect(result).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const hashedPassword = await hashPassword('MyPassword123');

    const result = await verifyPassword('WrongPassword123', hashedPassword);

    expect(result).toBe(false);
  });

  it('returns false when password or hash is missing or non-string', async () => {
    const hashedPassword = await hashPassword('MyPassword123');

    await expect(verifyPassword('', hashedPassword)).resolves.toBe(false);
    await expect(verifyPassword('MyPassword123', '')).resolves.toBe(false);
    await expect(verifyPassword(null, hashedPassword)).resolves.toBe(false);
    await expect(verifyPassword('MyPassword123', undefined)).resolves.toBe(false);
  });

  it('generates unique salted hashes for the same password', async () => {
    const password = 'MyPassword123';

    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);

    expect(hash1).not.toBe(hash2);
  });
});
