import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('Health & Auth API', () => {
  it('returns service health status with connected database', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('registers a new user, hides passwordHash, and returns a JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'David Vignish',
      email: 'david@example.com',
      password: 'Password123!',
      targetRole: 'Software Developer Intern',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('david@example.com');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it('rejects weak, short, or whitespace-only passwords during registration', async () => {
    const shortRes = await request(app).post('/api/auth/register').send({
      name: 'David',
      email: 'weak1@example.com',
      password: 'Pass1',
    });
    expect(shortRes.status).toBe(400);
    expect(shortRes.body.error.code).toBe('VALIDATION_ERROR');

    const whitespaceRes = await request(app).post('/api/auth/register').send({
      name: 'David',
      email: 'weak2@example.com',
      password: '        ',
    });
    expect(whitespaceRes.status).toBe(400);

    const lettersOnlyRes = await request(app).post('/api/auth/register').send({
      name: 'David',
      email: 'weak3@example.com',
      password: 'OnlyLettersPassword',
    });
    expect(lettersOnlyRes.status).toBe(400);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'David',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'David Two',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
    expect(dup.body.error.code).toBe('EMAIL_EXISTS');
  });

  it('authenticates valid credentials and rejects wrong passwords', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alex',
      email: 'alex@example.com',
      password: 'CorrectPassword1!',
    });

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    const goodLogin = await request(app).post('/api/auth/login').send({
      email: 'alex@example.com',
      password: 'CorrectPassword1!',
    });
    expect(goodLogin.status).toBe(200);
    expect(goodLogin.body.data.token).toBeTypeOf('string');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${goodLogin.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('alex@example.com');
  });

  it('revokes the current JWT token on logout without affecting separate sessions', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Session User',
      email: 'session@example.com',
      password: 'Password123!',
    });

    const loginOne = await request(app).post('/api/auth/login').send({
      email: 'session@example.com',
      password: 'Password123!',
    });
    const loginTwo = await request(app).post('/api/auth/login').send({
      email: 'session@example.com',
      password: 'Password123!',
    });

    const tokenOne = loginOne.body.data.token;
    const tokenTwo = loginTwo.body.data.token;

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokenOne}`);
    expect(logoutRes.status).toBe(200);

    const revokedAttempt = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenOne}`);
    expect(revokedAttempt.status).toBe(401);
    expect(revokedAttempt.body.error.code).toBe('TOKEN_REVOKED');

    const activeSessionAttempt = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokenTwo}`);
    expect(activeSessionAttempt.status).toBe(200);
  });

  it('rejects unauthenticated and malformed token access to protected endpoints', async () => {
    const missingRes = await request(app).get('/api/applications');
    expect(missingRes.status).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/applications')
      .set('Authorization', 'Bearer not.a.jwt');
    expect(badTokenRes.status).toBe(401);
    expect(badTokenRes.body.error.code).toBe('INVALID_TOKEN');
  });

  it('provisions demo user and enforces demo reset authorization boundaries', async () => {
    const regularReg = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'regular@example.com',
      password: 'Password123!',
    });
    const regularToken = regularReg.body.data.token;

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${regularToken}`)
      .send({ company: 'Personal Co', roleTitle: 'Engineer', status: 'Applied' });

    // Regular user cannot reset demo workspace
    const forbiddenReset = await request(app)
      .post('/api/auth/demo/reset')
      .set('Authorization', `Bearer ${regularToken}`);
    expect(forbiddenReset.status).toBe(403);
    expect(forbiddenReset.body.error.code).toBe('FORBIDDEN');

    const demoRes = await request(app).post('/api/auth/demo');
    expect(demoRes.status).toBe(200);
    expect(demoRes.body.data.user.isDemo).toBe(true);
    const demoToken = demoRes.body.data.token;

    const appsRes = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${demoToken}`);
    expect(appsRes.status).toBe(200);
    expect(appsRes.body.data.applications.length).toBeGreaterThanOrEqual(5);

    // Demo user can reset demo workspace without touching regular user's data
    const demoReset = await request(app)
      .post('/api/auth/demo/reset')
      .set('Authorization', `Bearer ${demoToken}`);
    expect(demoReset.status).toBe(200);

    const regularApps = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${regularToken}`);
    expect(regularApps.body.data.applications).toHaveLength(1);
    expect(regularApps.body.data.applications[0].company).toBe('Personal Co');
  });
});
