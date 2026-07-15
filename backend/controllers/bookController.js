/**
 * Book CRUD + filters + ownership checks.
 *
 * Why populate('owner'): clients need seller name/area/institution for trust and
 * future “nearby exchange” features without N+1 queries.
 *
 * Why ownership checks: JWT only proves who is calling — it does not prove they
 * own a given book id. Always compare req.user._id to book.owner before mutating.
 */
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const asyncHandler = require('express-async-handler');
const Book = require('../models/Book');
const User = require('../models/User');
const { STATUSES, CATEGORIES, CONDITIONS, EXCHANGE_TYPES } = require('../models/Book');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');

const OWNER_POPULATE = 'name institution area profilePicture';

/** Build public URL path for static file serving */
const publicImagePath = (filename) => `/uploads/${filename}`;

/**
 * Remove stored file if it lives under our uploads folder (best-effort cleanup).
 * Why: avoids orphaned files when replacing or deleting a book cover.
 */
const safeUnlinkImage = (imagePath) => {
  if (!imagePath || typeof imagePath !== 'string') return;
  if (!imagePath.startsWith('/uploads/')) return;
  const relative = imagePath.replace('/uploads/', '');
  const abs = path.join(UPLOAD_DIR, path.basename(relative));
  if (!abs.startsWith(UPLOAD_DIR)) return;
  fs.unlink(abs, () => {});
};

const parseOptionalNumber = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
};

/** Sets res.status so the global error handler returns 403 instead of a generic 500 */
const assertOwner = (book, userId, res) => {
  const ownerId = book.owner._id ? book.owner._id : book.owner;
  if (!ownerId.equals(userId)) {
    res.status(403);
    throw new Error('Not authorized to modify this book');
  }
};

/**
 * @desc    Create book (multipart: fields + image file required)
 * @route   POST /api/books
 * @access  Private
 */
const createBook = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Book image is required (field name: image)');
  }

  const {
    title,
    author,
    category,
    description,
    condition,
    exchangeType,
    price: priceRaw,
    status,
  } = req.body;

  if (!title || !author || !category || !condition || !exchangeType) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error('Please provide title, author, category, condition, and exchangeType');
  }

  if (!CATEGORIES.includes(category)) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error(`Invalid category. Must be one of: ${CATEGORIES.join(', ')}`);
  }
  if (!CONDITIONS.includes(condition)) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error(`Invalid condition. Must be one of: ${CONDITIONS.join(', ')}`);
  }
  if (!EXCHANGE_TYPES.includes(exchangeType)) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error(`Invalid exchangeType. Must be one of: ${EXCHANGE_TYPES.join(', ')}`);
  }

  const price = parseOptionalNumber(priceRaw);
  if (exchangeType === 'Sell' && (price === undefined || price === null)) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error('Price is required when exchange type is Sell');
  }
  let statusVal = status || 'Available';
  if (!STATUSES.includes(statusVal)) {
    safeUnlinkImage(publicImagePath(req.file.filename));
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${STATUSES.join(', ')}`);
  }

  const imageUrl = publicImagePath(req.file.filename);

  let book;
  try {
    book = await Book.create({
      title: String(title).trim(),
      author: String(author).trim(),
      category,
      description: description !== undefined ? String(description).trim() : '',
      condition,
      exchangeType,
      price: exchangeType === 'Sell' ? price : undefined,
      status: statusVal,
      image: imageUrl,
      owner: req.user._id,
      institution: req.user.institution,
      area: req.user.area,
    });
  } catch (e) {
    safeUnlinkImage(imageUrl);
    throw e;
  }

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { uploadedBooks: book._id } });

  const populated = await Book.findById(book._id).populate('owner', OWNER_POPULATE);
  res.status(201).json({ success: true, book: populated });
});

/**
 * @desc    List books with optional filters (public discovery / marketplace)
 * @route   GET /api/books
 * @access  Public
 */
const getBooks = asyncHandler(async (req, res) => {
  const { category, condition, exchangeType, status, institution, area, search, q } =
    req.query;
  const filter = {};

  const searchTerm = String(search || q || '')
    .trim()
    .slice(0, 120);
  if (searchTerm) {
    const regex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { author: regex }, { category: regex }];
  }

  if (category) {
    if (!CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error(`Invalid category filter. Must be one of: ${CATEGORIES.join(', ')}`);
    }
    filter.category = category;
  }
  if (condition) {
    if (!CONDITIONS.includes(condition)) {
      res.status(400);
      throw new Error(`Invalid condition filter. Must be one of: ${CONDITIONS.join(', ')}`);
    }
    filter.condition = condition;
  }
  if (exchangeType) {
    if (!EXCHANGE_TYPES.includes(exchangeType)) {
      res.status(400);
      throw new Error(`Invalid exchangeType filter. Must be one of: ${EXCHANGE_TYPES.join(', ')}`);
    }
    filter.exchangeType = exchangeType;
  }
  if (status) {
    if (!STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status filter. Must be one of: ${STATUSES.join(', ')}`);
    }
    filter.status = status;
  }
  if (institution) filter.institution = new RegExp(String(institution).trim(), 'i');
  if (area) filter.area = new RegExp(String(area).trim(), 'i');

  const books = await Book.find(filter).populate('owner', OWNER_POPULATE).sort({ createdAt: -1 });
  res.json({ success: true, count: books.length, books });
});

/**
 * @desc    Latest available listings for homepage (newest first)
 * @route   GET /api/books/featured
 * @access  Public
 */
const getFeaturedBooks = asyncHandler(async (req, res) => {
  const books = await Book.find({ status: 'Available' })
    .populate('owner', OWNER_POPULATE)
    .sort({ createdAt: -1 })
    .limit(4);

  res.json({ success: true, count: books.length, books });
});

/**
 * @desc    Single book
 * @route   GET /api/books/:id
 * @access  Public
 */
const getBookById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Book not found');
  }
  const book = await Book.findById(req.params.id).populate('owner', OWNER_POPULATE);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  res.json({ success: true, book });
});

/**
 * @desc    Related listings (same category or institution)
 * @route   GET /api/books/related/:id
 * @access  Public
 */
const getRelatedBooks = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Book not found');
  }

  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  const books = await Book.find({
    _id: { $ne: book._id },
    $or: [{ category: book.category }, { institution: book.institution }],
  })
    .populate('owner', OWNER_POPULATE)
    .sort({ createdAt: -1 })
    .limit(8);

  res.json({ success: true, count: books.length, books });
});

/**
 * @desc    Update own book; optional new image replaces old file on disk
 * @route   PUT /api/books/:id
 * @access  Private / owner
 */
const updateBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  assertOwner(book, req.user._id, res);

  const {
    title,
    author,
    category,
    description,
    condition,
    exchangeType,
    price: priceRaw,
    status,
  } = req.body;

  if (title !== undefined) book.title = String(title).trim();
  if (author !== undefined) book.author = String(author).trim();
  if (description !== undefined) book.description = String(description).trim();

  if (category !== undefined) {
    if (!CATEGORIES.includes(category)) {
      res.status(400);
      throw new Error(`Invalid category. Must be one of: ${CATEGORIES.join(', ')}`);
    }
    book.category = category;
  }
  if (condition !== undefined) {
    if (!CONDITIONS.includes(condition)) {
      res.status(400);
      throw new Error(`Invalid condition. Must be one of: ${CONDITIONS.join(', ')}`);
    }
    book.condition = condition;
  }
  if (exchangeType !== undefined) {
    if (!EXCHANGE_TYPES.includes(exchangeType)) {
      res.status(400);
      throw new Error(`Invalid exchangeType. Must be one of: ${EXCHANGE_TYPES.join(', ')}`);
    }
    book.exchangeType = exchangeType;
  }
  if (status !== undefined) {
    if (!STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Must be one of: ${STATUSES.join(', ')}`);
    }
    book.status = status;
  }

  const price = parseOptionalNumber(priceRaw);
  if (priceRaw !== undefined) {
    book.price = book.exchangeType === 'Sell' ? price : undefined;
  } else if (exchangeType !== undefined && book.exchangeType !== 'Sell') {
    book.price = undefined;
  }

  if (book.exchangeType === 'Sell' && (book.price === undefined || book.price === null)) {
    res.status(400);
    throw new Error('Price is required when exchange type is Sell');
  }

  /** Keep listing location in sync if the user moved — helps future “nearby” matching */
  book.institution = req.user.institution;
  book.area = req.user.area;

  const previousImage = book.image;
  let newImagePath;
  if (req.file) {
    newImagePath = publicImagePath(req.file.filename);
    book.image = newImagePath;
  }

  try {
    await book.save();
  } catch (e) {
    if (newImagePath) safeUnlinkImage(newImagePath);
    throw e;
  }

  if (newImagePath) safeUnlinkImage(previousImage);

  const populated = await Book.findById(book._id).populate('owner', OWNER_POPULATE);
  res.json({ success: true, book: populated });
});

/**
 * @desc    Delete own book and remove file + user.uploadedBooks ref
 * @route   DELETE /api/books/:id
 * @access  Private / owner
 */
const deleteBook = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error('Book not found');
  }
  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  assertOwner(book, req.user._id, res);

  safeUnlinkImage(book.image);
  await book.deleteOne();
  await User.findByIdAndUpdate(req.user._id, { $pull: { uploadedBooks: book._id } });

  res.json({ success: true, message: 'Book removed' });
});

/**
 * @desc    Books uploaded by the logged-in user
 * @route   GET /api/books/my/books
 * @access  Private
 */
const getMyBooks = asyncHandler(async (req, res) => {
  const books = await Book.find({ owner: req.user._id })
    .populate('owner', OWNER_POPULATE)
    .sort({ createdAt: -1 });
  res.json({ success: true, count: books.length, books });
});

/**
 * @desc    Update lifecycle status (Available / Exchanged / Sold / Donated)
 * @route   PATCH /api/books/:id/status
 * @access  Private / owner
 */
const updateBookStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!status || !STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Please provide a valid status: ${STATUSES.join(', ')}`);
  }

  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  assertOwner(book, req.user._id, res);

  book.status = status;
  await book.save();

  const populated = await Book.findById(book._id).populate('owner', OWNER_POPULATE);
  res.json({ success: true, book: populated });
});

module.exports = {
  createBook,
  getBooks,
  getFeaturedBooks,
  getBookById,
  getRelatedBooks,
  updateBook,
  deleteBook,
  getMyBooks,
  updateBookStatus,
};
