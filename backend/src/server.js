import { getEnvConfig, validateEnvConfig } from './config/env.js';
import { createApp } from './app.js';
import {
  connectDatabase,
  disconnectDatabase,
} from './services/database.service.js';

async function startServer() {
  const config = getEnvConfig();
  validateEnvConfig(config);

  await connectDatabase(config.mongoUri);

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(
      `MasonVault API server running in ${config.nodeEnv} mode on http://localhost:${config.port}`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('Failed to start MasonVault server:', err.message);
  process.exit(1);
});
