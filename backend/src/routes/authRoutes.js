import express from 'express';
import { registerUser, loginUser, getCurrentUser, getAllUsers } from '../controllers/authController.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and get JWT
 * @access  Public (Rate limited to 5 requests per 15 minutes)
 */
router.post('/login', loginLimiter, loginUser);

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user
 * @access  Protected (JWT or OAuth2 required)
 */
router.get('/me', authenticateToken, getCurrentUser);

/**
 * @route   GET /api/auth/users
 * @desc    Get all users for admin dashboard
 * @access  Protected (JWT required)
 */
router.get('/users', authenticateToken, getAllUsers);

export default router;
