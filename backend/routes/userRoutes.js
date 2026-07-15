/**
 * User routes — public (register/login) vs private (Bearer JWT via protect).
 */
const express = require('express');
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getMyUploadedBooks,
  logoutUser,
  protectedDemo,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/my-books', protect, getMyUploadedBooks);
router.post('/logout', protect, logoutUser);

/** Example: any route can be protected by adding `protect` first */
router.get('/protected-demo', protect, protectedDemo);

module.exports = router;
