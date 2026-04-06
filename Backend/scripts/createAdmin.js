const mongoose = require('mongoose');
const User = require('../src/models/User');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const createAdmin = async () => {
  try {
    // Check for required environment variables
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      console.error('❌ Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables');
      console.error('   Add these to your .env file or cPanel Node.js App environment variables:');
      console.error('   ADMIN_EMAIL=your-admin-email@example.com');
      console.error('   ADMIN_PASSWORD=your-secure-password');
      process.exit(1);
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const adminEmail = process.env.ADMIN_EMAIL.toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME || 'Admin User';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log(`⚠️  Admin user already exists with email: ${adminEmail}`);
      console.log('   Updating to admin role and password...');
      existingAdmin.role = 'admin';
      existingAdmin.password = adminPassword; // Will be hashed by pre-save hook
      existingAdmin.name = adminName;
      await existingAdmin.save();
      console.log('✅ Admin user updated successfully!');
    } else {
      console.log('Creating admin user...');
      const admin = await User.create({
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        name: adminName
      });
      
      console.log('✅ Admin user created successfully!');
      console.log('   Email:', admin.email);
      console.log('   Role:', admin.role);
      console.log('   Name:', admin.name);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();