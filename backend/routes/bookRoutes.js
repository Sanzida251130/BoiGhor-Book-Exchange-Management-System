/**
 * Book routes — order matters: `/my/books` must be registered before `/:id`
 * or Express would treat "my" as an ObjectId and return CastError noise to clients.
 */
const express = require('express');
const {
  createBook,
  getBooks,
  getFeaturedBooks,
  getBookById,
  getRelatedBooks,
  updateBook,
  deleteBook,
  getMyBooks,
  updateBookStatus,
} = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');
const { uploadBookImage, handleUploadError } = require('../middleware/uploadMiddleware');

const router = express.Router();

/** Public discovery — supports query filters (see controller) */
router.get('/', getBooks);

/** Must stay above `/:id` */
router.get('/my/books', protect, getMyBooks);

/** Must stay above `/:id` */
router.get('/featured', getFeaturedBooks);

/** Must stay above `/:id` */
router.get('/related/:id', getRelatedBooks);

router.get('/:id', getBookById);

/** Create requires multipart field `image` plus text fields */
router.post('/', protect, uploadBookImage.single('image'), handleUploadError, createBook);

/** Optional new cover image — omit file to keep existing image */
router.put('/:id', protect, uploadBookImage.single('image'), handleUploadError, updateBook);

router.delete('/:id', protect, deleteBook);
router.patch('/:id/status', protect, updateBookStatus);

module.exports = router;
