/**
 * Messaging controllers — REST-first; structured so Socket.io can later emit on the
 * same service layer (create message → save → emit to room `conversationId`).
 *
 * populate(): replaces ObjectIds with partial user/book documents for the client UI
 * (names, avatars) without leaking sensitive fields — always scope selected subfields.
 *
 * Authorization: JWT proves identity (req.user); every handler re-checks conversation
 * membership so guessing a conversation id cannot expose private threads.
 */
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Conversation = require('../models/Conversation');
const { normalizeParticipantIds } = Conversation;
const Message = require('../models/Message');
const User = require('../models/User');
const Book = require('../models/Book');

const USER_POPULATE = 'name profilePicture institution';
const BOOK_POPULATE = 'title image';

/** Short preview stored on Conversation.latestMessage (keeps inbox payloads small) */
const LATEST_PREVIEW_MAX = 240;

const assertValidObjectId = (id, res) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid id');
  }
};

const populateConversation = (query) =>
  query.populate('participants', USER_POPULATE).populate('relatedBook', BOOK_POPULATE);

const populateMessage = (query) =>
  query.populate('sender', USER_POPULATE).populate('receiver', USER_POPULATE);

/**
 * Resolves a participant id whether the path was populated (object) or not (ObjectId).
 */
const participantIdEquals = (participantRef, userId) => {
  const pid = participantRef && participantRef._id ? participantRef._id : participantRef;
  return pid && pid.equals(userId);
};

const assertConversationParticipant = (conversation, userId, res) => {
  const ok =
    conversation &&
    Array.isArray(conversation.participants) &&
    conversation.participants.some((p) => participantIdEquals(p, userId));
  if (!ok) {
    res.status(403);
    throw new Error('Not authorized to access this conversation');
  }
};

const previewText = (text) => {
  const t = String(text || '').trim();
  if (t.length <= LATEST_PREVIEW_MAX) return t;
  return `${t.slice(0, LATEST_PREVIEW_MAX)}…`;
};

/**
 * @desc    Create a new thread or return existing one for (sender, receiver, optional book)
 * @route   POST /api/messages/conversation
 * @access  Private
 *
 * Duplicate rule: same two users + same relatedBook (including both "no book") → one row.
 * Participant order is normalized so the DB unique index and findOne stay consistent.
 */
const createOrGetConversation = asyncHandler(async (req, res) => {
  const { receiverId, bookId } = req.body;
  const senderId = req.user._id;

  assertValidObjectId(receiverId, res);
  if (bookId !== undefined && bookId !== null && bookId !== '') {
    assertValidObjectId(bookId, res);
  }

  if (receiverId === senderId.toString()) {
    res.status(400);
    throw new Error('Cannot start a conversation with yourself');
  }

  const receiver = await User.findById(receiverId).select('_id');
  if (!receiver) {
    res.status(404);
    throw new Error('Receiver not found');
  }

  let relatedBook = null;
  if (bookId) {
    const book = await Book.findById(bookId).select('_id');
    if (!book) {
      res.status(404);
      throw new Error('Book not found');
    }
    relatedBook = book._id;
  }

  const participants = normalizeParticipantIds(senderId, receiver._id);

  const filter = {
    'participants.0': participants[0],
    'participants.1': participants[1],
    relatedBook: relatedBook || null,
  };

  let conversation = await Conversation.findOne(filter);
  let created = false;
  if (!conversation) {
    try {
      conversation = await Conversation.create({
        participants,
        relatedBook: relatedBook || null,
        latestMessage: '',
      });
      created = true;
    } catch (err) {
      /** Race: two clients create same thread — unique index causes duplicate key */
      if (err && err.code === 11000) {
        conversation = await Conversation.findOne(filter);
      } else {
        throw err;
      }
    }
  }

  const populated = await populateConversation(Conversation.findById(conversation._id)).exec();

  res.status(created ? 201 : 200).json({ success: true, data: populated });
});

/**
 * @desc    Send a message in a thread (must be participant; receiver must be the peer)
 * @route   POST /api/messages/send
 * @access  Private
 */
const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId, receiverId, text } = req.body;
  const senderId = req.user._id;

  assertValidObjectId(conversationId, res);
  assertValidObjectId(receiverId, res);

  if (!text || !String(text).trim()) {
    res.status(400);
    throw new Error('Please provide message text');
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  assertConversationParticipant(conversation, senderId, res);

  const receiver = await User.findById(receiverId).select('_id');
  if (!receiver) {
    res.status(404);
    throw new Error('Receiver not found');
  }

  const peerExpected = conversation.participants.find((p) => !p.equals(senderId));
  if (!peerExpected || !peerExpected.equals(receiver._id)) {
    res.status(400);
    throw new Error('receiverId must be the other participant in this conversation');
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: senderId,
    receiver: receiver._id,
    text: String(text).trim(),
    isRead: false,
  });

  conversation.latestMessage = previewText(message.text);
  conversation.updatedAt = new Date();
  await conversation.save();

  const populated = await populateMessage(Message.findById(message._id)).exec();

  res.status(201).json({ success: true, data: populated });
});

/**
 * @desc    Logged-in user's conversation list with latest preview + unread counts
 * @route   GET /api/messages/conversations
 * @access  Private
 *
 * Unread count: messages where the current user is receiver and isRead is false.
 * Implemented via one aggregate so we avoid N+1 queries as the inbox grows.
 */
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const conversations = await populateConversation(
    Conversation.find({ participants: userId }).sort({ updatedAt: -1 })
  ).exec();

  if (conversations.length === 0) {
    return res.json({ success: true, count: 0, data: [] });
  }

  const ids = conversations.map((c) => c._id);

  const unreadAgg = await Message.aggregate([
    {
      $match: {
        conversation: { $in: ids },
        receiver: userId,
        isRead: false,
      },
    },
    { $group: { _id: '$conversation', unreadCount: { $sum: 1 } } },
  ]);

  const unreadMap = new Map(
    unreadAgg.map((row) => [row._id.toString(), row.unreadCount])
  );

  const data = conversations.map((c) => {
    const obj = c.toObject ? c.toObject() : c;
    return {
      ...obj,
      unreadCount: unreadMap.get(c._id.toString()) || 0,
    };
  });

  res.json({
    success: true,
    count: data.length,
    data,
  });
});

/**
 * @desc    Paginated message history; marks incoming messages as read for the viewer
 * @route   GET /api/messages/:conversationId
 * @access  Private
 *
 * Sorting: createdAt ascending — oldest first (natural chat scroll). Client can reverse if needed.
 * "Mark as read when viewed": we update read state for rows where the current user is receiver.
 */
const getConversationMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user._id;

  assertValidObjectId(conversationId, res);

  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  const skip = parseInt(req.query.skip, 10) || 0;
  const order = req.query.order === 'desc' ? -1 : 1;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  assertConversationParticipant(conversation, userId, res);

  await Message.updateMany(
    { conversation: conversation._id, receiver: userId, isRead: false },
    { $set: { isRead: true } }
  );

  const [messages, total] = await Promise.all([
    populateMessage(
      Message.find({ conversation: conversation._id })
        .sort({ createdAt: order })
        .skip(skip)
        .limit(limit)
    ).exec(),
    Message.countDocuments({ conversation: conversation._id }),
  ]);

  res.json({
    success: true,
    conversationId: conversation._id,
    count: messages.length,
    total,
    data: messages,
  });
});

/**
 * @desc    Explicitly mark all messages in a thread as read for the current user (receiver side)
 * @route   PATCH /api/messages/read/:conversationId
 * @access  Private
 */
const markMessagesAsRead = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const userId = req.user._id;

  assertValidObjectId(conversationId, res);

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  assertConversationParticipant(conversation, userId, res);

  const result = await Message.updateMany(
    { conversation: conversation._id, receiver: userId, isRead: false },
    { $set: { isRead: true } }
  );

  res.json({
    success: true,
    modifiedCount: result.modifiedCount,
    matchedCount: result.matchedCount,
  });
});

module.exports = {
  createOrGetConversation,
  sendMessage,
  getConversations,
  getConversationMessages,
  markMessagesAsRead,
};
