/**
 * Messaging routes — all JWT-protected (`protect` runs first on every path).
 *
 * Route order: static segments like `/conversations` must be registered before
 * `/:conversationId` so Express does not treat "conversations" as an id.
 *
 * --- Postman examples (base URL: http://localhost:5000) ---
 *
 * 1) Create or get conversation
 *    POST /api/messages/conversation
 *    Headers: Authorization: Bearer <JWT>
 *    Body (raw JSON):
 *    { "receiverId": "<userObjectId>", "bookId": "<optionalBookObjectId>" }
 *
 * 2) Send message
 *    POST /api/messages/send
 *    Headers: Authorization: Bearer <JWT>
 *    Body:
 *    { "conversationId": "<id>", "receiverId": "<peerUserId>", "text": "Is this book still available?" }
 *
 * 3) List my conversations
 *    GET /api/messages/conversations
 *    Headers: Authorization: Bearer <JWT>
 *
 * 4) Message history (marks your incoming messages as read)
 *    GET /api/messages/<conversationId>?limit=50&skip=0&order=asc
 *    Headers: Authorization: Bearer <JWT>
 *
 * 5) Mark all as read (explicit)
 *    PATCH /api/messages/read/<conversationId>
 *    Headers: Authorization: Bearer <JWT>
 */
const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createOrGetConversation,
  sendMessage,
  getConversations,
  getConversationMessages,
  markMessagesAsRead,
} = require('../controllers/messageController');

const router = express.Router();

router.post('/conversation', protect, createOrGetConversation);
router.post('/send', protect, sendMessage);
router.get('/conversations', protect, getConversations);
router.patch('/read/:conversationId', protect, markMessagesAsRead);
router.get('/:conversationId', protect, getConversationMessages);

module.exports = router;
