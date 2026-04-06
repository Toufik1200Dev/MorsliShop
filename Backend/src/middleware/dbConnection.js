const mongoose = require('mongoose');
const connectDB = require('../config/database');

// Middleware to ensure MongoDB connection before processing requests
const ensureDBConnection = async (req, res, next) => {
  try {
    // Check if MongoDB is connected
    if (mongoose.connection.readyState === 1) {
      // Connected
      return next();
    }

    // If not connected, try to connect
    if (mongoose.connection.readyState === 0) {
      // Disconnected - try to connect
      console.log('🔄 MongoDB not connected. Attempting to connect...');
      try {
        await connectDB();
        return next();
      } catch (error) {
        return res.status(503).json({
          success: false,
          error: 'Database connection unavailable. Please try again later.',
          message: 'The database is currently unavailable. Our team has been notified.',
        });
      }
    }

    // Connection is in progress (readyState === 2) or disconnecting (readyState === 3)
    // Wait a bit and check again
    if (mongoose.connection.readyState === 2) {
      // Connecting - wait a moment
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (mongoose.connection.readyState === 1) {
        return next();
      }
    }

    // If still not connected, return error
    return res.status(503).json({
      success: false,
      error: 'Database connection in progress. Please try again in a moment.',
    });
  } catch (error) {
    console.error('Database connection check error:', error);
    return res.status(503).json({
      success: false,
      error: 'Database connection error. Please try again later.',
    });
  }
};

module.exports = { ensureDBConnection };

