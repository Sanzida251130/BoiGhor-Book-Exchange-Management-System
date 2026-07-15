/**
 * MongoDB connection via Mongoose.
 * Uses MONGO_URI from .env (e.g. mongodb://127.0.0.1:27017/boighor).
 */
const mongoose = require('mongoose');

/**
 * Connect to MongoDB. Call once at application startup.
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Fail within ~10s if MongoDB is not reachable (avoids hanging forever)
      serverSelectionTimeoutMS: 10000,
    });
    // conn.connection.host confirms which cluster/host we reached
    console.log(`MongoDB connected: ${conn.connection.host}`);
    console.log(`Database name: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    // Exit so the process manager / developer knows the API cannot run without DB
    process.exit(1);
  }
};

module.exports = connectDB;
