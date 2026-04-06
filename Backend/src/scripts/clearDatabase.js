const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const Order = require('../models/Order');
const connectDB = require('../config/database');

// Load environment variables
dotenv.config();

const clearDatabase = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Clear all existing data
    console.log('🗑️  Clearing all products...');
    const deletedProducts = await Product.deleteMany({});
    console.log(`   Deleted ${deletedProducts.deletedCount} products`);

    console.log('🗑️  Clearing all orders...');
    const deletedOrders = await Order.deleteMany({});
    console.log(`   Deleted ${deletedOrders.deletedCount} orders`);

    console.log('\n✅ Database cleared successfully!');
    console.log(`   Products deleted: ${deletedProducts.deletedCount}`);
    console.log(`   Orders deleted: ${deletedOrders.deletedCount}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

// Run the function
clearDatabase();

