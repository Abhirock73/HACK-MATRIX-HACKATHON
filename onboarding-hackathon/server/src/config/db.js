// Connects to MongoDB Atlas using MONGO_URI from environment variables.
const mongoose = require('mongoose');
const env = require('./env');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectDB(retries = 3, delayMs = 3000) {
  if (!env.mongoUri) {
    console.error('❌ MONGO_URI is missing. Add your Atlas connection string to environment variables.');
    process.exit(1);
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      if (attempt > 1) {
        console.log(`Connecting to MongoDB Atlas (attempt ${attempt}/${retries})...`);
      }
      await mongoose.connect(env.mongoUri, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log('✅ MongoDB Atlas connected successfully');
      return;
    } catch (err) {
      console.error(`MongoDB connection attempt ${attempt} failed:`, err.message);
      if (attempt < retries) {
        console.log(`Retrying in ${delayMs / 1000}s...`);
        await sleep(delayMs);
      } else {
        console.error('\n' + '='.repeat(80));
        console.error('🚨 MONGODB CONNECTION FAILED: IP NOT WHITELISTED ON ATLAS!');
        console.error('Render instances use dynamic outbound IPs. MongoDB Atlas rejects connections');
        console.error('unless 0.0.0.0/0 (Allow access from anywhere) is added to your IP Access List.');
        console.error('\nHOW TO FIX THIS IN ATLAS (takes 30 seconds):');
        console.error('1. Log in to MongoDB Atlas: https://cloud.mongodb.com');
        console.error('2. In the left navigation menu under "Security", click "Network Access".');
        console.error('3. Click the "+ Add IP Address" button.');
        console.error('4. Click "ALLOW ACCESS FROM ANYWHERE" (which sets IP Address: 0.0.0.0/0).');
        console.error('5. Click "Confirm". Atlas updates in ~30 seconds.');
        console.error('6. Go back to Render and click "Manual Deploy" -> "Deploy latest commit".');
        console.error('='.repeat(80) + '\n');
        process.exit(1);
      }
    }
  }
}

module.exports = connectDB;
