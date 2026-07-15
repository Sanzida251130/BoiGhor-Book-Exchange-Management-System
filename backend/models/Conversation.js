/**
 * Conversation model — one row per thread between two users (optionally tied to a book).
 *
 * Why a separate Conversation collection (not only Message):
 * - Inbox queries stay fast: list threads without scanning every message.
 * - You can attach thread-level metadata (relatedBook, mute, archive) once.
 * - Future group chats stay a natural extension: same model, more participants.
 *
 * latestMessage is denormalized text so the inbox can show a preview without
 * joining/reading the last Message document on every list request — a common
 * scalability pattern; Socket.io can later push updates when this field changes.
 */
const mongoose = require('mongoose');

/**
 * Two-user threads: we always store participant ObjectIds in sorted string order
 * so "user A + user B" and "user B + user A" map to the same document and
 * duplicate threads are easy to prevent with a simple query + optional unique index.
 */
function normalizeParticipantIds(userIdA, userIdB) {
  const a = userIdA.toString();
  const b = userIdB.toString();
  return a < b ? [userIdA, userIdB] : [userIdB, userIdA];
}

const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
      ],
      validate: {
        validator(v) {
          return Array.isArray(v) && v.length === 2;
        },
        message: 'Conversation must have exactly 2 participants',
      },
      required: true,
    },
    /** Optional context (e.g. "chat about this listing") — same pair can have another thread per book */
    relatedBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      default: null,
    },
    /** Plain-text preview of the most recent message; updated whenever a new Message is saved */
    latestMessage: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * participants[0] / participants[1] are scalars after normalization — safe for a
 * unique compound index (avoids MongoDB "unique multikey" limitations on full array paths).
 */
conversationSchema.index({ participants: 1, updatedAt: -1 });
conversationSchema.index(
  { 'participants.0': 1, 'participants.1': 1, relatedBook: 1 },
  { unique: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
module.exports.normalizeParticipantIds = normalizeParticipantIds;
