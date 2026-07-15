/**
 * Admin controller — privacy-respecting platform moderation.
 *
 * Design principles:
 * - Aggregate statistics only (no message content)
 * - User lists exclude passwords, tokens, and contact numbers
 * - Exchange monitoring shows metadata, not chat transcripts
 * - Reports are the gateway to reviewing flagged content
 */
const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const Report = require('../models/Report');
const ExchangeRequest = require('../models/ExchangeRequest');
const Notification = require('../models/Notification');
const { CATEGORIES } = require('../models/Book');
const {
  ADMIN_USER_LIST_FIELDS,
  ADMIN_USER_FIELDS,
  ADMIN_BOOK_FIELDS,
} = require('../utils/adminSafeSelect');
const { buildAdminUserFilter, nonAdminUserCountFilter } = require('../utils/buildAdminUserFilter');

const isDev = process.env.NODE_ENV !== 'production';

const assertValidObjectId = (id, res) => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error('Invalid id');
  }
};

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * @desc    Dashboard overview statistics
 * @route   GET /api/admin/stats
 * @access  Admin
 */
const getStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalBooks,
    activeExchanges,
    successfulExchanges,
    pendingReports,
    totalExchanges,
    rejectedExchanges,
  ] = await Promise.all([
    User.countDocuments(nonAdminUserCountFilter()),
    Book.countDocuments(),
    ExchangeRequest.countDocuments({ status: { $in: ['Pending', 'Accepted'] } }),
    ExchangeRequest.countDocuments({ status: 'Accepted' }),
    Report.countDocuments({ status: 'pending' }),
    ExchangeRequest.countDocuments(),
    ExchangeRequest.countDocuments({ status: 'Rejected' }),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalBooks,
      totalCategories: CATEGORIES.length,
      activeExchanges,
      successfulExchanges,
      totalExchanges,
      rejectedExchanges,
      pendingReports,
    },
  });
});

/**
 * @desc    Chart-ready analytics (last 30 days buckets + category breakdown)
 * @route   GET /api/admin/analytics
 * @access  Admin
 */
const getAnalytics = asyncHandler(async (req, res) => {
  const since = daysAgo(29);

  const [userGrowth, bookUploads, exchangeActivity, categoryAgg, recentActivity] =
    await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: since }, role: { $ne: 'admin' } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Book.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      ExchangeRequest.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              status: '$status',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.date': 1 } },
      ]),
      Book.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      buildRecentActivity(),
    ]);

  res.json({
    success: true,
    data: {
      userGrowth: userGrowth.map((r) => ({ date: r._id, count: r.count })),
      bookUploads: bookUploads.map((r) => ({ date: r._id, count: r.count })),
      exchangeActivity,
      categoryDistribution: categoryAgg.map((r) => ({
        category: r._id,
        count: r.count,
      })),
      recentActivity,
    },
  });
});

/** Platform activity feed — metadata only, no private messages */
async function buildRecentActivity() {
  const [users, books, exchanges, reports] = await Promise.all([
    User.find(nonAdminUserCountFilter())
      .select('name createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Book.find()
      .select('title createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    ExchangeRequest.find()
      .select('status createdAt')
      .populate('book', 'title')
      .populate('requester', 'name')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Report.find({ status: 'pending' })
      .select('targetType reason createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const items = [];

  users.forEach((u) =>
    items.push({
      type: 'user_registered',
      label: `${u.name} joined`,
      at: u.createdAt,
    })
  );
  books.forEach((b) =>
    items.push({
      type: 'book_listed',
      label: `New listing: ${b.title}`,
      at: b.createdAt,
    })
  );
  exchanges.forEach((e) =>
    items.push({
      type: 'exchange',
      label: `Exchange ${e.status}${e.book?.title ? `: ${e.book.title}` : ''}`,
      at: e.createdAt,
    })
  );
  reports.forEach((r) =>
    items.push({
      type: 'report',
      label: `Report (${r.targetType}): ${r.reason}`,
      at: r.createdAt,
    })
  );

  items.sort((a, b) => new Date(b.at) - new Date(a.at));
  return items.slice(0, 12);
}

/**
 * @desc    Paginated user list (privacy-safe fields)
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = buildAdminUserFilter(req.query);

  if (isDev) {
    console.log('[admin getUsers] req.user:', req.user?._id, 'role:', req.user?.role);
    console.log('[admin getUsers] filter:', JSON.stringify(filter));
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(ADMIN_USER_LIST_FIELDS)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  if (isDev) {
    console.log('[admin getUsers] fetched count:', users.length, 'total:', total);
  }

  const withCounts = await Promise.all(
    users.map(async (u) => {
      const bookCount = await Book.countDocuments({ owner: u._id });
      return {
        ...u,
        role: u.role || 'user',
        bookCount,
      };
    })
  );

  res.json({
    success: true,
    page,
    total,
    totalPages: Math.ceil(total / limit) || 1,
    count: withCounts.length,
    data: withCounts,
  });
});

/**
 * @desc    Suspend user account
 * @route   PATCH /api/admin/users/:id/suspend
 * @access  Admin
 */
const suspendUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const user = await User.findById(id).select(ADMIN_USER_FIELDS);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot suspend admin accounts');
  }
  if (user._id.equals(req.user._id)) {
    res.status(400);
    throw new Error('Cannot suspend your own account');
  }

  user.isSuspended = true;
  user.suspendedAt = new Date();
  user.suspendedReason = req.body.reason
    ? String(req.body.reason).trim().slice(0, 500)
    : 'Suspended by administrator';
  await user.save();

  res.json({ success: true, data: user });
});

/**
 * @desc    Reactivate suspended user
 * @route   PATCH /api/admin/users/:id/activate
 * @access  Admin
 */
const activateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const user = await User.findById(id).select(ADMIN_USER_FIELDS);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isSuspended = false;
  user.suspendedAt = null;
  user.suspendedReason = '';
  await user.save();

  res.json({ success: true, data: user });
});

/**
 * @desc    Delete spam/fake account (and their public listings)
 * @route   DELETE /api/admin/users/:id
 * @access  Admin
 */
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const user = await User.findById(id).select('role');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete admin accounts');
  }

  await Book.deleteMany({ owner: id });
  await User.findByIdAndDelete(id);

  res.json({ success: true, message: 'User and their book listings removed' });
});

/**
 * @desc    All public book listings for moderation
 * @route   GET /api/admin/books
 * @access  Admin
 */
const getBooks = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status) filter.status = req.query.status;
  const search = (req.query.search || '').trim();
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { author: regex }];
  }

  const [books, total] = await Promise.all([
    Book.find(filter)
      .select(ADMIN_BOOK_FIELDS)
      .populate('owner', 'name email institution')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Book.countDocuments(filter),
  ]);

  res.json({
    success: true,
    page,
    total,
    totalPages: Math.ceil(total / limit),
    data: books,
  });
});

/**
 * @desc    Remove inappropriate/spam book listing
 * @route   DELETE /api/admin/books/:id
 * @access  Admin
 */
const deleteBook = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const book = await Book.findById(id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  await User.findByIdAndUpdate(book.owner, {
    $pull: { uploadedBooks: book._id },
  });
  await book.deleteOne();

  res.json({ success: true, message: 'Book removed' });
});

/**
 * @desc    Pending and historical reports
 * @route   GET /api/admin/reports
 * @access  Admin
 */
const getReports = asyncHandler(async (req, res) => {
  const status = req.query.status || 'pending';
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (['pending', 'resolved', 'dismissed'].includes(status)) {
    filter.status = status;
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter', 'name email')
      .populate('resolvedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ]);

  const enriched = await Promise.all(
    reports.map(async (report) => {
      let target = null;
      if (report.targetType === 'user') {
        target = await User.findById(report.targetId)
          .select(ADMIN_USER_LIST_FIELDS)
          .lean();
      } else if (report.targetType === 'book') {
        target = await Book.findById(report.targetId)
          .select(ADMIN_BOOK_FIELDS)
          .populate('owner', 'name email')
          .lean();
      }
      return { ...report, targetPreview: target };
    })
  );

  res.json({
    success: true,
    page,
    total,
    totalPages: Math.ceil(total / limit),
    data: enriched,
  });
});

/**
 * @desc    Resolve report — optionally remove reported content
 * @route   PATCH /api/admin/reports/:id/resolve
 * @access  Admin
 */
const resolveReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const report = await Report.findById(id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  const { removeContent, adminNote } = req.body;

  if (removeContent) {
    if (report.targetType === 'book') {
      const book = await Book.findById(report.targetId);
      if (book) {
        await User.findByIdAndUpdate(book.owner, { $pull: { uploadedBooks: book._id } });
        await book.deleteOne();
      }
    } else if (report.targetType === 'user') {
      const user = await User.findById(report.targetId).select('role');
      if (user && user.role !== 'admin') {
        await Book.deleteMany({ owner: report.targetId });
        await User.findByIdAndDelete(report.targetId);
      }
    }
  }

  report.status = 'resolved';
  report.resolvedBy = req.user._id;
  report.adminNote = adminNote ? String(adminNote).trim().slice(0, 500) : '';
  await report.save();

  res.json({ success: true, data: report });
});

/**
 * @desc    Dismiss report without action
 * @route   PATCH /api/admin/reports/:id/dismiss
 * @access  Admin
 */
const dismissReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidObjectId(id, res);

  const report = await Report.findById(id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  report.status = 'dismissed';
  report.resolvedBy = req.user._id;
  report.adminNote = req.body.adminNote
    ? String(req.body.adminNote).trim().slice(0, 500)
    : '';
  await report.save();

  res.json({ success: true, data: report });
});

/**
 * @desc    Exchange monitoring — counts and rows without private chat
 * @route   GET /api/admin/exchanges
 * @access  Admin
 */
const getExchanges = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [rows, total, statusCounts] = await Promise.all([
    ExchangeRequest.find(filter)
      .select('requester owner book status createdAt updatedAt')
      .populate('requester', 'name institution')
      .populate('owner', 'name institution')
      .populate('book', 'title category status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ExchangeRequest.countDocuments(filter),
    ExchangeRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    success: true,
    page,
    total,
    totalPages: Math.ceil(total / limit),
    statusCounts: statusCounts.reduce((acc, s) => {
      acc[s._id] = s.count;
      return acc;
    }, {}),
    data: rows,
  });
});

/**
 * @desc    Broadcast platform notification to all users (or filtered)
 * @route   POST /api/admin/notifications/announce
 * @access  Admin
 */
const ANNOUNCEMENT_TYPE_ALIASES = {
  announcement: 'PLATFORM_ANNOUNCEMENT',
  platform_announcement: 'PLATFORM_ANNOUNCEMENT',
};

const sendAnnouncement = asyncHandler(async (req, res) => {
  let { type, message, userType } = req.body;

  const allowed = ['PLATFORM_ANNOUNCEMENT', 'MAINTENANCE', 'WARNING'];
  if (type && ANNOUNCEMENT_TYPE_ALIASES[String(type).toLowerCase()]) {
    type = ANNOUNCEMENT_TYPE_ALIASES[String(type).toLowerCase()];
  }
  if (!type || !allowed.includes(type)) {
    res.status(400);
    throw new Error(`type must be one of: ${allowed.join(', ')} (alias: announcement)`);
  }
  if (!message || !String(message).trim()) {
    res.status(400);
    throw new Error('message is required');
  }

  /** Include legacy accounts without a role field — same rule as admin user listing */
  const userFilter = {
    ...nonAdminUserCountFilter(),
    isSuspended: { $ne: true },
  };
  if (userType === 'Student' || userType === 'Public') {
    userFilter.userType = userType;
  }

  const recipients = await User.find(userFilter).select('_id').lean();
  if (!recipients.length) {
    res.json({ success: true, sent: 0, message: 'No recipients matched' });
    return;
  }

  const docs = recipients.map((r) => ({
    recipient: r._id,
    sender: req.user._id,
    type,
    message: String(message).trim(),
    isRead: false,
  }));

  await Notification.insertMany(docs, { ordered: false });

  res.json({
    success: true,
    sent: docs.length,
    message: `Notification sent to ${docs.length} users`,
  });
});

module.exports = {
  getStats,
  getAnalytics,
  getUsers,
  suspendUser,
  activateUser,
  deleteUser,
  getBooks,
  deleteBook,
  getReports,
  resolveReport,
  dismissReport,
  getExchanges,
  sendAnnouncement,
};
