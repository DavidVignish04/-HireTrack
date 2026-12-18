import { spawn, spawnSync } from 'child_process';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function readServerEnvUri() {
  const envPath = path.join(ROOT_DIR, 'server', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*MONGODB_URI\s*=\s*(.+)\s*$/);
      if (match) {
        return match[1].trim().replace(/^['"]|['"]$/g, '');
      }
    }
  }
  return process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiretrack';
}

function parseLocalMongoTarget(uri) {
  try {
    const parsed = new URL(uri);
    if (parsed.protocol !== 'mongodb:') return null;
    const host = parsed.hostname;
    if (host !== '127.0.0.1' && host !== 'localhost') return null;
    const port = Number(parsed.port) || 27017;
    return { host, port };
  } catch {
    return null;
  }
}

function isPortOpen(host, port, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const timer = setTimeout(() => {
      socket.destroy();
      resolve(false);
    }, timeoutMs);

    socket.once('connect', () => {
      clearTimeout(timer);
      socket.end();
      resolve(true);
    });
    socket.once('error', () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
}

async function waitForPort(host, port, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await isPortOpen(host, port)) return true;
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

function hasMongodBinary() {
  const check = spawnSync('which', ['mongod'], { stdio: 'ignore' });
  return check.status === 0;
}

async function main() {
  const uri = readServerEnvUri();
  const localTarget = parseLocalMongoTarget(uri);
  let managedMongod = null;

  if (localTarget) {
    const alreadyRunning = await isPortOpen(localTarget.host, localTarget.port);
    if (alreadyRunning) {
      console.log(`[DB] Using existing MongoDB on ${localTarget.host}:${localTarget.port}`);
    } else if (hasMongodBinary()) {
      const dbPath = path.join(ROOT_DIR, '.mongodb-data');
      fs.mkdirSync(dbPath, { recursive: true });
      console.log(`[DB] Starting local MongoDB (dbpath: ${dbPath}, port: ${localTarget.port})...`);

      managedMongod = spawn(
        'mongod',
        ['--dbpath', dbPath, '--port', String(localTarget.port), '--bind_ip', '127.0.0.1'],
        {
          cwd: ROOT_DIR,
          stdio: ['ignore', 'ignore', 'pipe'],
        }
      );

      let mongoStderr = '';
      managedMongod.stderr.on('data', (chunk) => {
        mongoStderr += chunk.toString();
      });

      managedMongod.once('exit', (code) => {
        if (code !== null && code !== 0) {
          console.error(`[DB] Local mongod exited with code ${code}: ${mongoStderr}`);
        }
      });

      const ready = await waitForPort(localTarget.host, localTarget.port, 25000);
      if (!ready) {
        managedMongod.kill('SIGTERM');
        console.error(
          `[DB] Timed out waiting for local MongoDB on ${localTarget.host}:${localTarget.port}.`
        );
        process.exit(1);
      }
      console.log(`[DB] Local MongoDB ready on ${localTarget.host}:${localTarget.port}`);
    } else {
      console.error(
        `[DB] MongoDB is not running on ${localTarget.host}:${localTarget.port} and "mongod" was not found on PATH.\n` +
          `Start MongoDB via Docker ("docker compose up -d") or configure MONGODB_URI in server/.env.`
      );
      process.exit(1);
    }
  }

  const concurrentlyBin = path.join(ROOT_DIR, 'node_modules', '.bin', 'concurrently');
  const devProc = spawn(
    concurrentlyBin,
    [
      '-n',
      'API,WEB',
      '-c',
      'blue,green',
      'npm run dev --prefix server',
      'npm run dev --prefix client',
    ],
    {
      cwd: ROOT_DIR,
      stdio: 'inherit',
    }
  );

  const shutdown = (signal) => {
    if (!devProc.killed) devProc.kill(signal);
    if (managedMongod && !managedMongod.killed) {
      managedMongod.kill('SIGTERM');
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  devProc.on('exit', (code) => {
    if (managedMongod && !managedMongod.killed) {
      managedMongod.kill('SIGTERM');
    }
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('Failed to launch HireTrack dev environment:', err);
  process.exit(1);
});
