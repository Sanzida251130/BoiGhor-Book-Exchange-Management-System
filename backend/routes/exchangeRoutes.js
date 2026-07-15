/**
 * Exchange routes — static paths (`/incoming`, `/sent`, `/request/...`) must stay
 * above `/:id/...` so Express does not treat "incoming" as an ObjectId.
 */
const express = require('express');
const {
  createExchangeRequest,
  getIncomingRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
} = require('../controllers/exchangeController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/request/:bookId', protect, createExchangeRequest);
router.get('/incoming', protect, getIncomingRequests);
router.get('/sent', protect, getSentRequests);
router.patch('/:id/accept', protect, acceptRequest);
router.patch('/:id/reject', protect, rejectRequest);
router.patch('/:id/cancel', protect, cancelRequest);

module.exports = router;
