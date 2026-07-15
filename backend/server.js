/**
 * BoiGhor API entry point.
 * Loads env, connects to MongoDB, mounts middleware and routes.
 */
const result = require('dotenv').config();

console.log(result);
console.log("MONGO_URI =", process.env.MONGO_URI);

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const testRoutes = require('./routes/testRoutes');
const userRoutes = require('./routes/userRoutes');
const bookRoutes = require('./routes/bookRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const messageRoutes = require('./routes/messageRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { UPLOAD_DIR } = require('./middleware/uploadMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// PORT from .env; sensible default for local development
const PORT = process.env.PORT || 5000;

// Allow React dev server (and other clients) to call this API cross-origin
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
    credentials: true,
  })
);

// Parse JSON bodies on incoming requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Static hosting for book cover images — URLs stored in Mongo look like /uploads/filename.webp
 * and map to files under backend/uploads/. At scale, switch to a CDN + object storage URL.
 */
app.use('/uploads', express.static(UPLOAD_DIR));

// API route modules
app.use('/api', testRoutes);
app.use('/api/users', userRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/exchanges', exchangeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportRoutes);

// 404 + centralized error responses (must be after all routes)
app.use(notFound);
app.use(errorHandler);

/**
 * Boot sequence: connect DB first, then listen.
 * Ensures MongoDB is reachable before accepting traffic.
 */
const start = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    console.log(`Test route: GET http://localhost:${PORT}/api/test`);
  });
};

start();
