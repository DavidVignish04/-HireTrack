import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function signAuthToken(userId) {
  return jwt.sign(
    {
      sub: String(userId),
      jti: crypto.randomUUID(),
    },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn,
    }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ['HS256'],
  });
}
