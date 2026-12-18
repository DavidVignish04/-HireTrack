import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { ensureDemoUserAndData } from '../utils/seedData.js';

async function runSeed() {
  await connectDB(env.mongodbUri);
  const demoUser = await ensureDemoUserAndData({ reset: true });
  console.log(`Seeded demo account (${demoUser.email}) with sample applications.`);
  await disconnectDB();
}

runSeed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await disconnectDB();
  process.exit(1);
});
