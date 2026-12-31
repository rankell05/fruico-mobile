import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import oauthRoutes from './routes/oauthRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import Product from './models/Product.js';
import User from './models/User.js';
import { sampleProducts, sampleUsers } from './utils/seedData.js';

// Load environment variables from backend/.env or root .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB().then(async (conn) => {
  if (conn) {
    try {
      // Auto-seed if database is currently empty
      const productCount = await Product.countDocuments();
      if (productCount === 0) {
        console.log('[AutoSeed] Empty database detected. Populating with initial Fruico products & users...');
        const hashedUsers = await Promise.all(
          sampleUsers.map(async (u) => ({
            name: u.name,
            email: u.email.toLowerCase().trim(),
            passwordHash: await User.hashPassword(u.password),
            role: u.role
          }))
        );
        await User.insertMany(hashedUsers);
        await Product.insertMany(sampleProducts);
        console.log(`[AutoSeed] Seeded ${sampleProducts.length} products and ${hashedUsers.length} users.`);
      }
    } catch (seedErr) {
      console.warn(`[AutoSeed] Note: Could not auto-seed: ${seedErr.message}`);
    }
  }
});

// Configure CORS for React frontend integration
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (such as mobile apps, curl, or Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in development
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// Body parsing middleware
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// HTTP Request Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 9. General Rate Limiter on API: max 100 requests per 15 minutes
app.use('/api', generalLimiter);

// Root informational endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    project: 'Fruico E-Commerce REST API',
    institution: 'Higher National School of Advanced Technologies (ENSTA)',
    course: 'WAMD - TD-TP 3',
    author: 'Fruico Team',
    status: 'Running',
    version: '1.0.0',
    documentation: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (Bearer Token required)'
      },
      products: {
        listAll: 'GET /api/products',
        getById: 'GET /api/products/:id',
        create: 'POST /api/products (Bearer Token required)',
        update: 'PUT /api/products/:id (Bearer Token required)',
        delete: 'DELETE /api/products/:id (Bearer Token required)'
      },
      oauth2: {
        authorize: 'GET /api/oauth/authorize',
        token: 'POST /api/oauth/token'
      }
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/oauth', oauthRoutes);

// 404 & Centralized Error Handlers
app.use(notFound);
app.use(errorHandler);

// Start server
const server = app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 FRUICO REST API is running on port ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`📚 Health check: http://localhost:${PORT}/api/health`);
  console.log(`======================================================\n`);
});

export default app;
