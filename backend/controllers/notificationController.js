/**
 * Notification inbox — read-only for recipients except explicit "mark read".
 * Listing is paginate-ready (limit/skip) for when notification volume grows.
 */
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Notification = require('../models/Notification');

const SENDER_POPULATE = 'name institution area profilePicture';
const BOOK_POPULATE = 'title image category';

const populateNotification = (query) =>
  query.populate('sender', SENDER_POPULATE).populate('book', BOOK_POPULATE);

const assertValidObjectId = (id, res) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid id');
  }
};

/**
 * @desc    Logged-in user's notifications (newest first)
 * @route   GET /api/notifications
 * @access  Private
 */
const getNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
  const skip = parseInt(req.query.skip, 10) || 0;

  const filter = { recipient: req.user._id };

  const [items, unreadCount, total] = await Promise.all([
    populateNotification(
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
    ).exec(),
    Notification.countDocuments({ ...filter, isRead: false }),
    Notification.countDocuments(filter),
  ]);

  res.json({
    success: true,
    unreadCount,
    total,
    count: items.length,
    data: items,
  });
});

/**
 * @desc    Mark one notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const notification = await Notification.findById(id);
  if (!notification) {
    res.status(404);
    throw new Error('Notification not found');
  }

  /** Inbox privacy: IDs are guessable; always verify recipient */
  if (!notification.recipient.equals(req.user._id)) {
    res.status(403);
    throw new Error('Not authorized to update this notification');
  }

  notification.isRead = true;
  await notification.save();

  const populated = await populateNotification(Notification.findById(notification._id)).exec();

  res.json({ success: true, data: populated });
});

module.exports = {
  getNotifications,
  markAsRead,
};
