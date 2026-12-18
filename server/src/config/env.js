import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const rawJwtSecret = process.env.JWT_SECRET?.trim();

const WEAK_SECRET_PATTERNS = [
  'replace-with',
  'change-in-production',
  'hiretrack-dev-secret',
  'changeme',
  'secret',
];

function isWeakSecret(secret) {
  if (!secret || secret.length < 32) return true;
  const lower = secret.toLowerCase();
  return WEAK_SECRET_PATTERNS.some((pattern) => lower === pattern || lower.includes(pattern));
}

if (nodeEnv === 'production' && isWeakSecret(rawJwtSecret)) {
  throw new Error(
    'JWT_SECRET must be at least 32 characters and must not use a placeholder value in production.'
  );
}

const jwtSecret =
  rawJwtSecret ||
  (nodeEnv === 'test'
    ? 'hiretrack-isolated-test-secret-key-minimum-32-chars'
    : crypto.randomBytes(32).toString('hex'));

if (!rawJwtSecret && nodeEnv === 'development') {
  console.warn(
    '[HireTrack Config] JWT_SECRET is not set; using an ephemeral random secret for this dev process.'
  );
}

const demoEnabled =
  process.env.DEMO_ENABLED !== undefined
    ? process.env.DEMO_ENABLED === 'true'
    : nodeEnv !== 'production';

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiretrack',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  demoEnabled,
  demoEmail: (process.env.DEMO_EMAIL || 'demo@hiretrack.app').trim().toLowerCase(),
  demoPassword: process.env.DEMO_PASSWORD || '',
};
