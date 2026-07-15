/**
 * Admin API routes — all require JWT + admin role.
 * Mounted at /api/admin
 */
const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const {
  getStats,
  getAnalytics,
  getUsers,
  suspendUser,
  activateUser,
  deleteUser,
  getBooks,
  deleteBook,
  getReports,
  resolveReport,
  dismissReport,
  getExchanges,
  sendAnnouncement,
} = require('../controllers/adminController');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

router.get('/users', getUsers);
router.patch('/users/:id/suspend', suspendUser);
router.patch('/users/:id/activate', activateUser);
router.delete('/users/:id', deleteUser);

router.get('/books', getBooks);
router.delete('/books/:id', deleteBook);

router.get('/reports', getReports);
router.patch('/reports/:id/resolve', resolveReport);
router.patch('/reports/:id/dismiss', dismissReport);

router.get('/exchanges', getExchanges);
router.post('/announcement', sendAnnouncement);
router.post('/notifications/announce', sendAnnouncement);

module.exports = router;
