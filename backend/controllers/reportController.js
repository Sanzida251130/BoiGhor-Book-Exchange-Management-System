/**
 * User-facing reports — lets members flag content without admin surveillance.
 * Admins review only submitted reports via adminController.
 */
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const User = require('../models/User');
const Book = require('../models/Book');

const assertValidObjectId = (id, res) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid id');
  }
};

/**
 * @desc    Submit a report (book or user; message reserved for future flagged flow)
 * @route   POST /api/reports
 * @access  Private
 */
const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason, details } = req.body;

  if (!targetType || !targetId || !reason) {
    res.status(400);
    throw new Error('Please provide targetType, targetId, and reason');
  }

  assertValidObjectId(targetId, res);

  if (targetType === 'message') {
    res.status(400);
    throw new Error('Message reports are not enabled yet. Only flagged messages will be reviewable.');
  }

  if (targetType === 'user') {
    const target = await User.findById(targetId).select('_id role');
    if (!target) {
      res.status(404);
      throw new Error('Reported user not found');
    }
    if (target.role === 'admin') {
      res.status(400);
      throw new Error('Cannot report admin accounts');
    }
    if (target._id.equals(req.user._id)) {
      res.status(400);
      throw new Error('Cannot report yourself');
    }
  }

  if (targetType === 'book') {
    const book = await Book.findById(targetId).select('_id');
    if (!book) {
      res.status(404);
      throw new Error('Reported book not found');
    }
  }

  const duplicate = await Report.findOne({
    reporter: req.user._id,
    targetType,
    targetId,
    status: 'pending',
  });
  if (duplicate) {
    res.status(400);
    throw new Error('You already have a pending report for this item');
  }

  const report = await Report.create({
    reporter: req.user._id,
    targetType,
    targetId,
    reason,
    details: details ? String(details).trim() : '',
  });

  res.status(201).json({ success: true, data: report });
});

/**
 * @desc    Reports filed by the current user
 * @route   GET /api/reports/mine
 * @access  Private
 */
const getMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ reporter: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  res.json({ success: true, data: reports });
});

module.exports = {
  createReport,
  getMyReports,
};
