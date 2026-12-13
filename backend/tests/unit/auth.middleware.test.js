const { authenticate, authorize } = require('../../src/middlewares/auth.middleware');

describe('Auth & RBAC Middleware', () => {
  const makeRes = () => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  it('calls next with 401 error when Authorization header is missing', async () => {
    const req = { headers: {} };
    const res = makeRes();
    const next = jest.fn();

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeDefined();
    expect(err.statusCode).toBe(401);
  });

  it('rejects non-Bearer tokens with 401', async () => {
    const req = { headers: { authorization: 'Basic abc123' } };
    const res = makeRes();
    const next = jest.fn();

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('rejects empty Bearer token with 401', async () => {
    const req = { headers: { authorization: 'Bearer    ' } };
    const res = makeRes();
    const next = jest.fn();

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('rejects invalid JWT tokens with 401', async () => {
    const req = { headers: { authorization: 'Bearer invalid.jwt.token' } };
    const res = makeRes();
    const next = jest.fn();

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('authorize("admin") fails with 401 when req.user is missing', () => {
    const req = {};
    const res = makeRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(401);
  });

  it('authorize("admin") passes when req.user.role is admin', () => {
    const req = { user: { id: 'u1', role: 'admin' } };
    const res = makeRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });

  it('authorize("admin") fails with 403 when req.user.role is user', () => {
    const req = { user: { id: 'u1', role: 'user' } };
    const res = makeRes();
    const next = jest.fn();

    authorize('admin')(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next.mock.calls[0][0].statusCode).toBe(403);
  });
});
