// Entry point: check config, connect DB, seed initial demo data, then start HTTP server.
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const { autoSeedDemoUsers } = require('./utils/seedDemo');

async function start() {
  if (!env.jwtSecret) {
    console.error('❌ JWT_SECRET is missing. Add it to environment variables.');
    process.exit(1);
  }

  await connectDB();
  await autoSeedDemoUsers();

  app.listen(env.port, () => {
    console.log(`🚀 API running on port ${env.port} (AI_MODE=${env.aiMode})`);
  });
}

start();
