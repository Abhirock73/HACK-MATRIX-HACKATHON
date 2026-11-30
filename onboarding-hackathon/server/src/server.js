// Entry point: connect DB, then start HTTP server.
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port} (AI_MODE=${env.aiMode})`);
  });
}

start();
