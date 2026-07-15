/**
 * Admin authorization — runs AFTER `protect` (JWT verified, user on req).
 *
 * Role check is separate from authentication:
 * - protect = "who are you?"
 * - adminOnly = "are you allowed to moderate the platform?"
 *
 * Admins still use the same JWT flow; role is stored on the User document.
 */
const asyncHandler = require('express-async-handler');

const adminOnly = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized — authentication required');
  }

  const role = req.user.role || 'user';
  if (role !== 'admin') {
    if (process.env.NODE_ENV !== 'production') {
      console.log('[adminOnly] denied — user role is:', role, 'id:', req.user._id);
    }
    res.status(403);
    throw new Error('Forbidden — admin access required');
  }

  next();
});

module.exports = { adminOnly };
