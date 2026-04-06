const mongoose = require('mongoose');

// Prevent Mongoose from buffering operations when not connected
// This will cause operations to fail immediately instead of timing out
mongoose.set('bufferCommands', false);

const connectDB = async () => {
  try {
    // Determine MongoDB URI - support both local and production
    const isProduction = process.env.NODE_ENV === 'production';
    let mongoURI = process.env.MONGODB_URI;
    let dbType = 'production';
    
    // If MONGODB_URI is not set, use local MongoDB
    if (!mongoURI) {
      const dbName = process.env.MONGODB_DB_NAME || 'morsli-sport-shop';
      mongoURI = `mongodb://localhost:27017/${dbName}`;
      dbType = 'local';
      console.log('📌 MONGODB_URI not set, using local MongoDB');
    }

    // If already connected, return early
    if (mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB already connected');
      return mongoose.connection;
    }

    console.log('🔄 Connecting to MongoDB...');
    console.log(`📍 Type: ${dbType === 'local' ? 'Local MongoDB' : 'MongoDB Atlas (Production)'}`);
    
    // Hide password in logs for production
    if (dbType === 'production') {
      const maskedURI = mongoURI.replace(/:[^:@]+@/, ':****@');
      console.log(`📍 URI: ${maskedURI}`);
    } else {
      console.log(`📍 URI: ${mongoURI}`);
    }
    
    // Connection options optimized for both local and production
    const connectionOptions = {
      serverSelectionTimeoutMS: dbType === 'local' ? 5000 : 30000, // Faster timeout for local
      socketTimeoutMS: dbType === 'local' ? 10000 : 45000,
      connectTimeoutMS: dbType === 'local' ? 5000 : 30000,
      bufferCommands: false, // Disable mongoose buffering
    };

    // Production-specific options
    if (dbType === 'production') {
      connectionOptions.maxPoolSize = 10; // Maintain up to 10 socket connections
      connectionOptions.minPoolSize = 2; // Maintain at least 2 socket connections
    }

    const conn = await mongoose.connect(mongoURI, connectionOptions);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    console.log(`🌍 Environment: ${isProduction ? 'Production' : 'Development'}`);
    
    // Set up connection event handlers
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error(`\n💡 Troubleshooting tips:`);
    
    // Different tips for local vs production
    if (!process.env.MONGODB_URI) {
      console.error(`   LOCAL MONGODB:`);
      console.error(`   1. Make sure MongoDB is installed and running locally`);
      console.error(`   2. Start MongoDB service: mongod (or use MongoDB Compass)`);
      console.error(`   3. Check if MongoDB is running on port 27017`);
      console.error(`   4. Verify connection: mongodb://localhost:27017`);
    } else {
      console.error(`   PRODUCTION (MongoDB Atlas):`);
      console.error(`   1. Check if MongoDB Atlas cluster is running (not paused)`);
      console.error(`   2. Verify your IP is whitelisted in MongoDB Atlas (Network Access)`);
      console.error(`   3. Check network connectivity`);
      console.error(`   4. Verify connection string is correct in .env file`);
      console.error(`   5. Check if your MongoDB Atlas cluster allows connections from your IP`);
      console.error(`   6. Check MongoDB Atlas dashboard: https://cloud.mongodb.com`);
    }
    
    console.error(`\n⚠️  Server will continue but database features won't work until MongoDB is connected.\n`);
    // Re-throw error so caller can handle it, but don't exit process
    throw error;
  }
};

module.exports = connectDB;