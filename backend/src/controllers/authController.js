import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { memoryStore } from '../utils/inMemoryStore.js';

const isDBConnected = () => mongoose.connection.readyState === 1;

/**
 * Generate a JWT token for a given user
 */
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'fruico_jwt_secret_key_2026_ensta_wamd_secure_random';
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    secret,
    { expiresIn: '24h' }
  );
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid input. Please provide name, email, and password.'
      });
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid email format. Please provide a valid email.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDBConnected()) {
      // 2. Check if user already exists
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          statusCode: 409,
          message: 'Email already registered. Please log in or use another email.'
        });
      }

      // 3. Hash password before storing
      const passwordHash = await User.hashPassword(password);

      // 4. Create and store user in MongoDB
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash
      });

      // 5. Generate JWT token
      const token = generateToken(user);

      return res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'User registered successfully.',
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    // In-memory fallback
    const existingMemoryUser = memoryStore.findUserByEmail(normalizedEmail);
    if (existingMemoryUser) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        message: 'Email already registered. Please log in or use another email.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const memoryUser = await memoryStore.createUser({
      name,
      email: normalizedEmail,
      passwordHash
    });

    const token = generateToken(memoryUser);

    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: 'User registered successfully.',
      token,
      user: {
        id: memoryUser.id,
        name: memoryUser.name,
        email: memoryUser.email,
        role: memoryUser.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT token
 * @route   POST /api/auth/login
 * @access  Public (Rate limited to 5 req / 15 min)
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Invalid input. Both email and password are required.'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (isDBConnected()) {
      const user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        return res.status(401).json({
          success: false,
          statusCode: 401,
          message: 'Invalid email or password.'
        });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          statusCode: 401,
          message: 'Invalid email or password.'
        });
      }

      const token = generateToken(user);

      return res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Login successful.',
        token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }

    // In-memory fallback
    const memoryUser = memoryStore.findUserByEmail(normalizedEmail);
    if (!memoryUser) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, memoryUser.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(memoryUser);

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Login successful.',
      token,
      user: {
        id: memoryUser.id,
        name: memoryUser.name,
        email: memoryUser.email,
        role: memoryUser.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private (JWT required)
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        statusCode: 401,
        message: 'Not authenticated.'
      });
    }

    if (isDBConnected()) {
      if (mongoose.Types.ObjectId.isValid(req.user.id)) {
        const user = await User.findById(req.user.id).select('-passwordHash');
        if (user) {
          return res.status(200).json({
            success: true,
            statusCode: 200,
            user: {
              id: user._id.toString(),
              name: user.name,
              email: user.email,
              role: user.role
            }
          });
        }
      }
    }

    const memoryUser = memoryStore.findUserById(req.user.id);
    if (memoryUser) {
      return res.status(200).json({
        success: true,
        statusCode: 200,
        user: {
          id: memoryUser.id,
          name: memoryUser.name,
          email: memoryUser.email,
          role: memoryUser.role
        }
      });
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registered users (Admin access)
 * @route   GET /api/auth/users
 * @access  Private (JWT required)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    if (isDBConnected()) {
      const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
      return res.status(200).json(users);
    }

    const memUsers = memoryStore.getUsers().map((u) => ({
      id: u.id,
      _id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt
    }));
    return res.status(200).json(memUsers);
  } catch (error) {
    next(error);
  }
};
