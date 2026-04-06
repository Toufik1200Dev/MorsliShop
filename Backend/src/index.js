const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');
const { errorHandler } = require('./middleware/errorHandler');

// Import routes
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const configRoutes = require('./routes/configRoutes');
const Order = require('./models/Order');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration - Allow multiple origins for development and production
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'https://morsli-sport-shop.com',
      'http://morsli-sport-shop.com',
      'http://localhost:3000',
      'http://localhost:5173',
    ].filter(Boolean); // Remove undefined values
    
    // Always allow the production domain
    if (origin === 'https://morsli-sport-shop.com' || origin === 'http://morsli-sport-shop.com') {
      return callback(null, true);
    }
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      // In production, allow all origins (or restrict as needed)
      callback(null, true);
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Rate limiting - apply to all /api routes except root /api
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
// Apply rate limiting to /api/* but not /api itself
app.use('/api/', (req, res, next) => {
  // Skip rate limiting for /api and /api/ routes
  if (req.path === '/' || req.path === '') {
    return next();
  }
  return limiter(req, res, next);
});

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// IMPORTANT: Define specific routes BEFORE app.use() routes
// Root route handler (for direct domain access) - must be first
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Server is running',
    domain: req.get('host'),
    endpoints: {
      health: '/api/health',
      api: '/api',
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
      config: '/api/config',
    },
    note: 'All API routes start with /api/',
  });
});

// Root API route (for health checks) - must be before other /api routes
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
    },
  });
});

// Also handle /api/ with trailing slash
app.get('/api/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      products: '/api/products',
      orders: '/api/orders',
    },
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/config', configRoutes);

// 404 handler - must be last, after all routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: {
      root: '/',
      api: '/api',
      health: '/api/health',
      products: '/api/products',
      orders: '/api/orders',
      auth: '/api/auth',
    },
  });
});

// Error handler middleware (must be last)
app.use(errorHandler);

// Scheduled cleanup of old orders (runs every hour)
setInterval(async () => {
  try {
    await Order.deleteOldOrders();
  } catch (error) {
    console.error('Error cleaning up old orders:', error);
  }
}, 60 * 60 * 1000); // 1 hour

// Connect to database and start server
const startServer = async () => {
  let dbConnected = false;
  
  try {
    // Try to connect to database first
    await connectDB();
    dbConnected = true;
    console.log('✅ Database connection established. Starting server...');
  } catch (err) {
    console.error('⚠️  Initial database connection attempt failed.');
    console.error('Server will start but database operations may fail.');
    console.error('The server will attempt to reconnect on first database request.');
    dbConnected = false;
  }

  // Start server regardless of database connection status
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    if (!dbConnected) {
      console.warn('⚠️  Warning: Database not connected. Some features may not work.');
    }
  });
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  // Close server & exit process
  // server.close(() => process.exit(1));
});

module.exports = app;