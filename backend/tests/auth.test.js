import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Order, Product, User } from '../src/models/index.js';

let mongoServer;
let app;

before(async () => {
  process.env.JWT_SECRET = 'test-jwt-secret-key-for-unit-tests-12345';
  process.env.JWT_REFRESH_SECRET = 'test-jwt-refresh-secret-key-for-unit-tests-67890';
  process.env.NODE_ENV = 'test';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
  ]);
});

describe('Health API', () => {
  it('GET /api/health returns ok status and connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.database, 'connected');
  });
});

describe('Auth API (/api/auth)', () => {
  const sampleUser = {
    name: 'Jatin Dhobi',
    email: 'jatin@lodge42.org',
    password: 'StrongPassword123!',
    lodgeNumber: 'Lodge #42',
  };

  it('POST /api/auth/register creates user with 12-round bcrypt hash and 15m/7d JWTs', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, sampleUser.email);
    assert.equal(res.body.data.user.name, sampleUser.name);
    assert.equal(res.body.data.user.lodgeNumber, sampleUser.lodgeNumber);
    assert.equal(res.body.data.user.password, undefined);
    assert.equal(res.body.data.user.refreshTokens, undefined);
    assert.equal(res.body.data.expiresIn, '15m');
    assert.ok(res.body.data.accessToken);
    assert.ok(res.body.data.refreshToken);

    const decodedAccess = jwt.decode(res.body.data.accessToken);
    const decodedRefresh = jwt.decode(res.body.data.refreshToken);
    assert.equal(decodedAccess.exp - decodedAccess.iat, 15 * 60);
    assert.equal(decodedRefresh.exp - decodedRefresh.iat, 7 * 24 * 60 * 60);
    assert.equal(decodedAccess.type, 'access');
    assert.equal(decodedRefresh.type, 'refresh');

    const dbUser = await User.findOne({ email: sampleUser.email }).select('+password');
    assert.ok(dbUser.password.startsWith('$2b$12$') || dbUser.password.startsWith('$2a$12$'));
  });

  it('POST /api/auth/register rejects invalid inputs with 400 and duplicate email with 409', async () => {
    const invalidRes = await request(app).post('/api/auth/register').send({
      name: 'J',
      email: 'not-an-email',
      password: '123',
      lodgeNumber: '',
    });
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);
    assert.ok(Array.isArray(invalidRes.body.errors));
    assert.equal(invalidRes.body.errors.length, 4);

    await request(app).post('/api/auth/register').send(sampleUser);
    const dupRes = await request(app).post('/api/auth/register').send(sampleUser);
    assert.equal(dupRes.status, 409);
  });

  it('POST /api/auth/login returns JWT and user payload, rejects wrong credentials', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const badPassRes = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: 'WrongPassword!',
    });
    assert.equal(badPassRes.status, 401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'JATIN@LODGE42.ORG',
      password: sampleUser.password,
    });
    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.ok(loginRes.body.data.accessToken);
    assert.ok(loginRes.body.data.refreshToken);
    assert.equal(loginRes.body.data.user.email, sampleUser.email);
  });

  it('GET /api/auth/me validates access token and rejects refresh token misuse', async () => {
    const regRes = await request(app).post('/api/auth/register').send(sampleUser);
    const { accessToken, refreshToken } = regRes.body.data;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, sampleUser.email);

    const misuseRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${refreshToken}`);
    assert.equal(misuseRes.status, 401);
  });

  it('POST /api/auth/refresh rotates refresh tokens and rejects reused tokens', async () => {
    const regRes = await request(app).post('/api/auth/register').send(sampleUser);
    const firstRefresh = regRes.body.data.refreshToken;

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: firstRefresh });
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);
    assert.ok(refreshRes.body.data.refreshToken);
    assert.notEqual(refreshRes.body.data.refreshToken, firstRefresh);

    const reuseRes = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: firstRefresh });
    assert.equal(reuseRes.status, 401);
  });

  it('POST /api/auth/logout revokes refresh token and blocks further refresh', async () => {
    const regRes = await request(app).post('/api/auth/register').send(sampleUser);
    const { accessToken, refreshToken } = regRes.body.data;

    const emptyLogoutRes = await request(app).post('/api/auth/logout').send({});
    assert.equal(emptyLogoutRes.status, 400);

    const invalidTypeLogoutRes = await request(app)
      .post('/api/auth/logout')
      .send({ refreshToken: { $ne: null } });
    assert.equal(invalidTypeLogoutRes.status, 400);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .send({ refreshToken });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);

    const refreshAfterLogout = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });
    assert.equal(refreshAfterLogout.status, 401);

    // Also verify Bearer-only logout revokes all sessions for the user
    const loginRes = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: sampleUser.password,
    });
    const bearerLogoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${loginRes.body.data.accessToken}`)
      .send({});
    assert.equal(bearerLogoutRes.status, 200);

    const refreshAfterBearerLogout = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: loginRes.body.data.refreshToken });
    assert.equal(refreshAfterBearerLogout.status, 401);
  });
});

describe('Server Entrypoint Boot', () => {
  it('starts src/server.js with MONGO_URI, PORT, JWT_SECRET and logs MongoDB connected', async () => {
    const port = 5099;
    const child = spawn(process.execPath, ['src/server.js'], {
      cwd: new URL('..', import.meta.url),
      env: {
        ...process.env,
        PORT: String(port),
        MONGO_URI: mongoServer.getUri(),
        JWT_SECRET: 'boot-test-jwt-secret-only',
        JWT_REFRESH_SECRET: '',
        NODE_ENV: 'test',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let logs = '';
    child.stdout.on('data', (chunk) => {
      logs += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      logs += chunk.toString();
    });

    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          reject(new Error(`Server boot timed out. Logs:\n${logs}`));
        }, 10000);

        const checkReady = () => {
          if (
            logs.includes('MongoDB connected:') &&
            logs.includes(`http://localhost:${port}`)
          ) {
            clearTimeout(timer);
            resolve();
          }
        };

        child.stdout.on('data', checkReady);
        child.on('exit', (code) => {
          clearTimeout(timer);
          reject(new Error(`Server exited early (${code}). Logs:\n${logs}`));
        });
      });

      const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
      const healthBody = await healthRes.json();
      assert.equal(healthRes.status, 200);
      assert.equal(healthBody.status, 'ok');
      assert.equal(healthBody.database, 'connected');
    } finally {
      child.kill();
    }
  });
});

describe('Product & Order Schemas', () => {
  it('creates valid Product and Order documents linked to a User', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Vault Admin',
      email: 'admin@lodge42.org',
      password: 'AdminPassword123!',
      lodgeNumber: 'Lodge #1',
    });

    const userId = regRes.body.data.user.id;
    const product = await Product.create({
      name: 'Master Mason Apron',
      sku: 'MV-APRON-01',
      category: 'Regalia',
      price: 11999,
      stock: 10,
      createdBy: userId,
    });

    const order = await Order.create({
      orderNumber: 'ORD-1001',
      user: userId,
      items: [
        {
          product: product._id,
          name: product.name,
          quantity: 2,
          price: product.price,
        },
      ],
      totalAmount: 23998,
    });

    assert.equal(product.sku, 'MV-APRON-01');
    assert.equal(product.currency, 'INR');
    assert.equal(order.status, 'pending');
    assert.equal(order.currency, 'INR');
    assert.equal(order.totalAmount, 23998);
  });
});
