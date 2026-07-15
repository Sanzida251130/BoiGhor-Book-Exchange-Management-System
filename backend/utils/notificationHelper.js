/**
 * Central place to create Notification documents.
 *
 * Controllers stay focused on exchange rules; this helper keeps message wording
 * consistent and gives one hook to later fan-out to Socket.io / email / push.
 */
const Notification = require('../models/Notification');

/**
 * @param {object} params
 * @param {import('mongoose').Types.ObjectId|string} params.recipient
 * @param {import('mongoose').Types.ObjectId|string|null} [params.sender]
 * @param {import('mongoose').Types.ObjectId|string|null} [params.book]
 * @param {string} params.type — one of NOTIFICATION_TYPES
 * @param {string} params.message
 */
const createNotification = async ({ recipient, sender = null, book = null, type, message }) => {
  return Notification.create({
    recipient,
    sender: sender || undefined,
    book: book || undefined,
    type,
    message,
    isRead: false,
  });
};

module.exports = { createNotification };
