/**
 * Book model — core entity for listings, exchanges, and future features
 * (wishlist refs, chat threads, recommendations, geo/institution matching).
 *
 * Images are stored as URL paths (not binary in MongoDB) so the database stays
 * small and fast; large blobs belong on disk or object storage (S3) at scale.
 */
const mongoose = require('mongoose');

/** Allowed values kept in one place for reuse in controllers and validation messages */
const CATEGORIES = [
  'Academic',
  'Fiction',
  'Engineering',
  'Medical',
  'Programming',
  'Story',
  'Islamic',
  'Science',
  'Others',
];

const CONDITIONS = ['New', 'Good', 'Fair', 'Old'];
const EXCHANGE_TYPES = ['Exchange', 'Sell', 'Donate'];
const STATUSES = ['Available', 'Exchanged', 'Sold', 'Donated'];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a book title'],
      trim: true,
      index: true,
    },
    author: {
      type: String,
      required: [true, 'Please add author name'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: {
        values: CATEGORIES,
        message: `category must be one of: ${CATEGORIES.join(', ')}`,
      },
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    condition: {
      type: String,
      required: [true, 'Please specify book condition'],
      enum: {
        values: CONDITIONS,
        message: `condition must be one of: ${CONDITIONS.join(', ')}`,
      },
      index: true,
    },
    exchangeType: {
      type: String,
      required: [true, 'Please specify exchange type'],
      enum: {
        values: EXCHANGE_TYPES,
        message: `exchangeType must be one of: ${EXCHANGE_TYPES.join(', ')}`,
      },
      index: true,
    },
    /**
     * Required only when exchangeType is Sell — enforced in pre('validate').
     * For Exchange/Donate we omit or ignore price so the document stays clean.
     */
    price: {
      type: Number,
      min: [0, 'Price cannot be negative'],
      default: undefined,
    },
    status: {
      type: String,
      required: [true, 'Please set book status'],
      enum: {
        values: STATUSES,
        message: `status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'Available',
      index: true,
    },
    /** Public URL path served by Express static, e.g. /uploads/abc.jpg */
    image: {
      type: String,
      required: [true, 'Book image is required'],
      trim: true,
    },
    /** Owner id — only this user may edit/delete/status-update (checked in controller) */
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    /** Copied from owner at create/update time for fast filtering without joins */
    institution: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    area: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Cross-field validation: price is mandatory for Sell listings only.
 * Doing this in pre('validate') keeps rules in the model so API and future
 * admin tools behave the same.
 */
bookSchema.pre('validate', function enforcePriceForSell(next) {
  if (this.exchangeType === 'Sell') {
    if (this.price === undefined || this.price === null) {
      this.invalidate('price', 'Price is required when exchange type is Sell');
    }
  } else {
    this.price = undefined;
  }
  next();
});

module.exports = mongoose.model('Book', bookSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.CONDITIONS = CONDITIONS;
module.exports.EXCHANGE_TYPES = EXCHANGE_TYPES;
module.exports.STATUSES = STATUSES;
