const mongoose = require('mongoose');
const { setDbAvailability } = require('../utils/fallbackStore');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    setDbAvailability(true);
    console.log('📦 Database connected securely.');
  } catch (err) {
    setDbAvailability(false);
    console.warn('⚠️ Database unavailable, using local fallback mode:', err.message);
  }
};

module.exports = connectDB;