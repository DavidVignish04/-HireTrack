import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  await connectDB(env.mongodbUri);
  console.log("MongoDB connected successfully");

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`HireTrack API listening on http://localhost:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error(`Failed to start HireTrack API: ${err.message}`);
  if (err.name === 'MongooseServerSelectionError') {
    console.error("Unable to connect to MongoDB. Check database configuration.");
  }
  process.exit(1);
});
