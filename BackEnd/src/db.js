const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const connectDB = async (retries = 5) => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    if (retries > 0) {
      console.log(`Retrying MongoDB connection in 5s (${retries - 1} retries left)`);
      setTimeout(() => connectDB(retries - 1), 5000);
    } else {
      console.error('Could not connect to MongoDB after multiple attempts.');
      process.exit(1);
    }
  }
};

module.exports = connectDB;