/**
 * Notification — inbox items per user, decoupled from ExchangeRequest.
 *
 * Why a separate collection (not embedded on User):
 * - Inboxes grow unbounded; embedding huge arrays on User slows profile loads.
 * - Easy to paginate, mark read, archive, or TTL old rows later.
 * - Future: push the same document to Socket.io / mobile without touching User.
 */
const mongoose = require('mongoose');

/** Named constants avoid brittle numeric indexes when creating notifications */
const NOTIFICATION_TYPE = {
  REQUEST_RECEIVED: 'REQUEST_RECEIVED',
  REQUEST_ACCEPTED: 'REQUEST_ACCEPTED',
  REQUEST_REJECTED: 'REQUEST_REJECTED',
  REQUEST_CANCELLED: 'REQUEST_CANCELLED',
  /** Platform-wide notices — sent by admins only */
  PLATFORM_ANNOUNCEMENT: 'PLATFORM_ANNOUNCEMENT',
  MAINTENANCE: 'MAINTENANCE',
  WARNING: 'WARNING',
};

const NOTIFICATION_TYPES = Object.values(NOTIFICATION_TYPE);

const notificationSchema = new mongoose.Schema(
  {
    /** Who should see this in their GET /api/notifications list */
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    /** Who triggered the event (optional for system messages later) */
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      default: null,
    },
    type: {
      type: String,
      required: true,
      enum: {
        values: NOTIFICATION_TYPES,
        message: `type must be one of: ${NOTIFICATION_TYPES.join(', ')}`,
      },
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

/** Typical inbox query: unread first, newest first */
notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
module.exports.NOTIFICATION_TYPE = NOTIFICATION_TYPE;
module.exports.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
