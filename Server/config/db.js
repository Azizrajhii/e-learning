const mongoose = require('mongoose');

// Basic mongoose connection helper with sensible timeouts and logging
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI is not set in environment');
    return false;
  }

  // connection event handlers
  mongoose.connection.on('connected', () => console.log('✅ MongoDB connected'));
  mongoose.connection.on('error', (err) => console.error('❌ MongoDB connection error:', err.message || err));
  mongoose.connection.on('disconnected', () => console.warn('⚠️ MongoDB disconnected'));

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // `useNewUrlParser` and `useUnifiedTopology` are defaults in Mongoose v6/
      // omit deprecated options and set explicit timeouts instead
      serverSelectionTimeoutMS: 10000, // Keep trying to send operations for 10s
      socketTimeoutMS: 45000,
      family: 4, // use IPv4 (optional, helps in some network setups)
    });

    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message || error);
    return false;
  }
};

module.exports = connectDB;