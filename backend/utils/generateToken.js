/**
 * JWT helper: creates a signed token carrying the user id.
 *
 * Why JWT: the server can verify identity on each request without storing sessions in memory/Redis.
 * The client sends the token; middleware verifies the signature with JWT_SECRET.
 */
const jwt = require('jsonwebtoken');

/**
 * @param {string} userId - MongoDB user _id as string
 * @returns {string} JWT
 */
const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set in environment');
  }
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
