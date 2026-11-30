// Connects to MongoDB Atlas using MONGO_URI from server/.env (never hard-code the URI).
const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.mongoUri) {
    console.error('MONGO_URI is missing. Add your Atlas connection string to server/.env');
    process.exit(1);
  }
  try {
    await mongoose.connect(env.mongoUri);
    console.log('MongoDB Atlas connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
