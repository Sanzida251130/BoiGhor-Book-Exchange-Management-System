/**
 * Exchange flow controllers — JWT proves *who* is calling; explicit checks prove
 * *what* they may do (owner vs requester). Never trust IDs from the URL alone.
 *
 * Note: accept uses ordered writes without a multi-document transaction so this works
 * on a standalone MongoDB (typical local dev). On a replica set, you can wrap the
 * same steps in session.withTransaction() for stronger all-or-nothing guarantees.
 */
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const Book = require('../models/Book');
const ExchangeRequest = require('../models/ExchangeRequest');
const { createNotification } = require('../utils/notificationHelper');
const { NOTIFICATION_TYPE } = require('../models/Notification');

const REQUESTER_OWNER_POPULATE = 'name institution area profilePicture';
const BOOK_POPULATE = 'title image category status owner';

/**
 * Standard list shape for clients — ObjectIds alone are not enough for UI cards.
 * populate() joins related documents in one round-trip instead of N+1 queries.
 */
const populateExchange = (query) =>
  query
    .populate('requester', REQUESTER_OWNER_POPULATE)
    .populate('owner', REQUESTER_OWNER_POPULATE)
    .populate('book', BOOK_POPULATE);

const assertValidObjectId = (id, res) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid id');
  }
};

/** Owner of the *book* must match logged-in user for accept/reject */
const assertExchangeOwner = (exchange, userId, res) => {
  const ownerId = exchange.owner._id ? exchange.owner._id : exchange.owner;
  if (!ownerId.equals(userId)) {
    res.status(403);
    throw new Error('Only the book owner can accept or reject this request');
  }
};

/** Person who created the request must match logged-in user for cancel */
const assertRequester = (exchange, userId, res) => {
  const requesterId = exchange.requester._id ? exchange.requester._id : exchange.requester;
  if (!requesterId.equals(userId)) {
    res.status(403);
    throw new Error('Only the requester can cancel this request');
  }
};

/**
 * @desc    Create a pending exchange request for a book
 * @route   POST /api/exchanges/request/:bookId
 * @access  Private
 */
const createExchangeRequest = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  assertValidObjectId(bookId, res);

  const message =
    req.body && req.body.message !== undefined ? String(req.body.message).trim() : '';

  const book = await Book.findById(bookId);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  /** Rule: cannot trade with yourself — avoids nonsense rows and abuse */
  if (book.owner.equals(req.user._id)) {
    res.status(400);
    throw new Error('You cannot request your own book');
  }

  /** Only listings actively offered can enter the exchange funnel */
  if (book.status !== 'Available') {
    res.status(400);
    throw new Error('This book is not available for exchange');
  }

  try {
    const exchange = await ExchangeRequest.create({
      requester: req.user._id,
      owner: book.owner,
      book: book._id,
      message,
      status: 'Pending',
    });

    await createNotification({
      recipient: book.owner,
      sender: req.user._id,
      book: book._id,
      type: NOTIFICATION_TYPE.REQUEST_RECEIVED,
      message: `${req.user.name} requested your book "${book.title}"`,
    });

    const populated = await populateExchange(ExchangeRequest.findById(exchange._id)).exec();

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    /** Race-safe duplicate Pending guard (see partial unique index on model) */
    if (err && err.code === 11000) {
      res.status(400);
      throw new Error('You already have a pending request for this book');
    }
    throw err;
  }
});

/**
 * @desc    Requests others made on books you own
 * @route   GET /api/exchanges/incoming
 * @access  Private
 */
const getIncomingRequests = asyncHandler(async (req, res) => {
  const rows = await populateExchange(
    ExchangeRequest.find({ owner: req.user._id }).sort({ createdAt: -1 })
  ).exec();

  res.json({ success: true, count: rows.length, data: rows });
});

/**
 * @desc    Requests you sent
 * @route   GET /api/exchanges/sent
 * @access  Private
 */
const getSentRequests = asyncHandler(async (req, res) => {
  const rows = await populateExchange(
    ExchangeRequest.find({ requester: req.user._id }).sort({ createdAt: -1 })
  ).exec();

  res.json({ success: true, count: rows.length, data: rows });
});

/**
 * @desc    Owner accepts — book becomes Exchanged; competing pendings are closed
 * @route   PATCH /api/exchanges/:id/accept
 * @access  Private (owner)
 */
const acceptRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const exchange = await ExchangeRequest.findById(id);
  if (!exchange) {
    res.status(404);
    throw new Error('Exchange request not found');
  }

  assertExchangeOwner(exchange, req.user._id, res);

  if (exchange.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending requests can be accepted');
  }

  const bookDoc = await Book.findById(exchange.book);
  if (!bookDoc) {
    res.status(404);
    throw new Error('Book not found');
  }

  if (!bookDoc.owner.equals(req.user._id)) {
    res.status(403);
    throw new Error('Book ownership mismatch');
  }

  if (bookDoc.status !== 'Available') {
    res.status(400);
    throw new Error('Book is no longer available');
  }

  const otherRejected = await ExchangeRequest.find({
    book: exchange.book,
    status: 'Pending',
    _id: { $ne: exchange._id },
  });

  if (otherRejected.length) {
    await ExchangeRequest.updateMany(
      { _id: { $in: otherRejected.map((r) => r._id) } },
      { status: 'Rejected' }
    );
  }

  exchange.status = 'Accepted';
  await exchange.save();

  bookDoc.status = 'Exchanged';
  await bookDoc.save();

  const updatedExchange = await populateExchange(ExchangeRequest.findById(id)).exec();
  const requesterId = updatedExchange.requester._id || updatedExchange.requester;

  await createNotification({
    recipient: requesterId,
    sender: req.user._id,
    book: updatedExchange.book._id || updatedExchange.book,
    type: NOTIFICATION_TYPE.REQUEST_ACCEPTED,
    message: `${req.user.name} accepted your request for "${bookDoc.title}"`,
  });

  await Promise.all(
    otherRejected.map((row) =>
      createNotification({
        recipient: row.requester,
        sender: req.user._id,
        book: row.book,
        type: NOTIFICATION_TYPE.REQUEST_REJECTED,
        message: `Your request for "${bookDoc.title}" was closed because another exchange was accepted`,
      })
    )
  );

  res.json({ success: true, data: updatedExchange });
});

/**
 * @desc    Owner rejects — book stays Available
 * @route   PATCH /api/exchanges/:id/reject
 * @access  Private (owner)
 */
const rejectRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const exchange = await ExchangeRequest.findById(id);
  if (!exchange) {
    res.status(404);
    throw new Error('Exchange request not found');
  }

  assertExchangeOwner(exchange, req.user._id, res);

  if (exchange.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending requests can be rejected');
  }

  exchange.status = 'Rejected';
  await exchange.save();

  const book = await Book.findById(exchange.book);

  await createNotification({
    recipient: exchange.requester,
    sender: req.user._id,
    book: exchange.book,
    type: NOTIFICATION_TYPE.REQUEST_REJECTED,
    message: book
      ? `${req.user.name} rejected your request for "${book.title}"`
      : `${req.user.name} rejected your exchange request`,
  });

  const populated = await populateExchange(ExchangeRequest.findById(exchange._id)).exec();

  res.json({ success: true, data: populated });
});

/**
 * @desc    Requester cancels before owner acts
 * @route   PATCH /api/exchanges/:id/cancel
 * @access  Private (requester)
 */
const cancelRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const exchange = await ExchangeRequest.findById(id);
  if (!exchange) {
    res.status(404);
    throw new Error('Exchange request not found');
  }

  assertRequester(exchange, req.user._id, res);

  if (exchange.status !== 'Pending') {
    res.status(400);
    throw new Error('Only pending requests can be cancelled');
  }

  exchange.status = 'Cancelled';
  await exchange.save();

  const book = await Book.findById(exchange.book);

  await createNotification({
    recipient: exchange.owner,
    sender: req.user._id,
    book: exchange.book,
    type: NOTIFICATION_TYPE.REQUEST_CANCELLED,
    message: book
      ? `${req.user.name} cancelled their request for "${book.title}"`
      : `${req.user.name} cancelled an exchange request for your book`,
  });

  const populated = await populateExchange(ExchangeRequest.findById(exchange._id)).exec();

  res.json({ success: true, data: populated });
});

module.exports = {
  createExchangeRequest,
  getIncomingRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
};
