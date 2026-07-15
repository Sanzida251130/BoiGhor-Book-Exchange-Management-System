/**
 * Report model — ethical moderation entry point.
 *
 * Users flag harmful content; admins review only what was reported.
 * Private messages are NOT browsable here unless targetType is "message"
 * and a future flagged-message workflow exists (see status + targetType).
 */
const mongoose = require('mongoose');

const TARGET_TYPES = ['user', 'book', 'message'];
const REPORT_REASONS = [
  'fake_book',
  'spam',
  'abusive_user',
  'inappropriate_content',
  'other',
];
const REPORT_STATUSES = ['pending', 'resolved', 'dismissed'];

const reportSchema = new mongoose.Schema(
  {
    /** Who filed the report — used for abuse prevention, not shown to reported party */
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      required: true,
      enum: {
        values: TARGET_TYPES,
        message: `targetType must be one of: ${TARGET_TYPES.join(', ')}`,
      },
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      enum: {
        values: REPORT_REASONS,
        message: `reason must be one of: ${REPORT_REASONS.join(', ')}`,
      },
    },
    details: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: {
        values: REPORT_STATUSES,
        message: `status must be one of: ${REPORT_STATUSES.join(', ')}`,
      },
      default: 'pending',
      index: true,
    },
    /** Admin who resolved — audit trail foundation for future admin activity logs */
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    adminNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ targetType: 1, targetId: 1, status: 1 });

module.exports = mongoose.model('Report', reportSchema);
module.exports.TARGET_TYPES = TARGET_TYPES;
module.exports.REPORT_REASONS = REPORT_REASONS;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
