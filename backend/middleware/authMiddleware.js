/**
 * Auth middleware: verifies Bearer JWT and attaches the user to req.
 *
 * Why middleware: keeps route handlers small; any route can opt-in to protection
 * by adding `protect` without duplicating token parsing logic.
 */
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized — no token. Send Authorization: Bearer <token>');
  }

  if (!process.env.JWT_SECRET) {
    res.status(500);
    throw new Error('Server misconfiguration: JWT_SECRET missing');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Not authorized — invalid or expired token');
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    res.status(401);
    throw new Error('Not authorized — user no longer exists');
  }

  /** Moderation: suspended accounts keep a valid JWT but cannot use the platform */
  if (user.isSuspended) {
    res.status(403);
    throw new Error('Account suspended. Contact support if you believe this is a mistake.');
  }

  req.user = user;
  next();
});

module.exports = { protect };
