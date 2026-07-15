/**
 * Message model — individual chat rows linked to a Conversation.
 *
 * Why messages are not embedded inside Conversation:
 * - Threads can grow large; keeping messages in their own collection keeps conversation
 *   documents small and fast to load for the inbox.
 * - Easier pagination, search, and future features (reactions, edits, soft-delete).
 * - Socket.io can broadcast "new message" events using the message id as a natural unit.
 *
 * sender + receiver are explicit so unread queries are a simple indexed filter:
 * { conversation, receiver: me, isRead: false } — no need to infer "the other guy".
 */
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: [true, 'Message text is required'],
      trim: true,
      maxlength: [5000, 'Message is too long'],
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

/** History: chronological load per thread */
messageSchema.index({ conversation: 1, createdAt: 1 });
/** Unread badge per inbox row */
messageSchema.index({ conversation: 1, receiver: 1, isRead: 1 });

module.exports = mongoose.model('Message', messageSchema);
