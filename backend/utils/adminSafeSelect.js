/**
 * Privacy-safe field lists for admin APIs.
 * Excludes: password, contactNumber (unnecessary for most moderation),
 * and never exposes JWT or message thread content from other modules.
 */

const ADMIN_USER_FIELDS =
  'name email userType institution area role isSuspended suspendedAt suspendedReason createdAt updatedAt';

const ADMIN_USER_LIST_FIELDS =
  'name email userType institution area role isSuspended createdAt';

const ADMIN_BOOK_FIELDS =
  'title author category condition exchangeType price status image institution area owner createdAt updatedAt';

module.exports = {
  ADMIN_USER_FIELDS,
  ADMIN_USER_LIST_FIELDS,
  ADMIN_BOOK_FIELDS,
};
