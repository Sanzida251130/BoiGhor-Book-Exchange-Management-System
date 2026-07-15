/**
 * ExchangeRequest — links a requester, book owner, and book through a status lifecycle.
 *
 * Kept separate from Book so we can add chat threads, delivery state, ratings, and
 * audit history without bloating the Book document (scalable normalization).
 */
const mongoose = require('mongoose');

/** Human-readable lifecycle — drives who may act next (owner vs requester) */
const EXCHANGE_REQUEST_STATUSES = ['Pending', 'Accepted', 'Rejected', 'Cancelled'];

const exchangeRequestSchema = new mongoose.Schema(
  {
    /** User asking for the book — only they may call PATCH .../cancel while Pending */
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    /** Book owner — only they may accept/reject while Pending */
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: EXCHANGE_REQUEST_STATUSES,
        message: `status must be one of: ${EXCHANGE_REQUEST_STATUSES.join(', ')}`,
      },
      default: 'Pending',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Partial unique index: at most one *Pending* row per (book, requester).
 * Stops duplicate pending requests even if two tabs submit at the same time
 * (app-level checks alone can race; the database is the final gate).
 */
exchangeRequestSchema.index(
  { book: 1, requester: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Pending' },
  }
);

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
module.exports.EXCHANGE_REQUEST_STATUSES = EXCHANGE_REQUEST_STATUSES;
