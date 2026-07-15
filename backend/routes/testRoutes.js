/**
 * Lightweight routes to verify the API is up.
 * Expand with feature routers: auth, books, exchanges, users, etc.
 */
const express = require('express');

const router = express.Router();

// GET /api/test — health-style check for BoiGhor API
router.get('/test', (req, res) => {
  res.status(200).json({ message: 'BoiGhor API running' });
});

module.exports = router;
