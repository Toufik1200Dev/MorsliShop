# 🗄️ Database Setup Guide

This guide explains how to configure the database for both **local development** and **production** environments.

## 📋 Quick Start

The application automatically detects which database to use:

- **If `MONGODB_URI` is set** → Uses MongoDB Atlas (Production)
- **If `MONGODB_URI` is NOT set** → Uses local MongoDB

## 🏠 Local MongoDB Setup

### Option 1: Using MongoDB Community Server

1. **Install MongoDB:**
   - Download from: https://www.mongodb.com/try/download/community
   - Follow installation instructions for your OS

2. **Start MongoDB:**
   ```bash
   # Windows (as a service, usually auto-starts)
   # Or manually:
   mongod
   
   # Mac/Linux
   sudo systemctl start mongod
   # Or:
   mongod
   ```

3. **Verify MongoDB is running:**
   ```bash
   mongosh
   # Should connect to: mongodb://localhost:27017
   ```

4. **Configure `.env` file:**
   ```env
   # Don't set MONGODB_URI - leave it empty or remove it
   # The app will automatically use: mongodb://localhost:27017/morsli-sport-shop
   
   # Optional: Set custom database name
   MONGODB_DB_NAME=my-custom-db-name
   ```

### Option 2: Using MongoDB Compass (GUI)

1. **Download MongoDB Compass:**
   - https://www.mongodb.com/products/compass

2. **Connect to local MongoDB:**
   - Connection string: `mongodb://localhost:27017`
   - Click "Connect"

3. **Configure `.env` file:**
   ```env
   # Leave MONGODB_URI empty
   ```

## ☁️ Production MongoDB Atlas Setup

1. **Create MongoDB Atlas Account:**
   - Sign up at: https://www.mongodb.com/cloud/atlas

2. **Create a Cluster:**
   - Choose a free tier (M0) or paid tier
   - Select your preferred cloud provider and region

3. **Configure Database Access:**
   - Go to "Database Access"
   - Create a database user with username and password
   - Set user privileges (read/write to any database)

4. **Configure Network Access:**
   - Go to "Network Access"
   - Add your IP address (or `0.0.0.0/0` for all IPs - **not recommended for production**)

5. **Get Connection String:**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with your database name (e.g., `morsli-sport-shop`)

6. **Configure `.env` file:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/morsli-sport-shop
   NODE_ENV=production
   ```

## 🔄 Switching Between Local and Production

### To Use Local MongoDB:
```env
# .env file
# Remove or comment out MONGODB_URI
# MONGODB_URI=
NODE_ENV=development
```

### To Use MongoDB Atlas:
```env
# .env file
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name
NODE_ENV=production
```

## ✅ Verification

After starting the server, you should see:

**For Local MongoDB:**
```
🔄 Connecting to MongoDB...
📍 Type: Local MongoDB
📍 URI: mongodb://localhost:27017/morsli-sport-shop
✅ MongoDB Connected: localhost
📊 Database: morsli-sport-shop
🌍 Environment: Development
```

**For MongoDB Atlas:**
```
🔄 Connecting to MongoDB...
📍 Type: MongoDB Atlas (Production)
📍 URI: mongodb+srv://username:****@cluster.mongodb.net/database-name
✅ MongoDB Connected: cluster-shard-00-00.xxxxx.mongodb.net
📊 Database: morsli-sport-shop
🌍 Environment: Production
```

## 🐛 Troubleshooting

### Local MongoDB Issues

**Error: "connect ECONNREFUSED 127.0.0.1:27017"**
- MongoDB is not running
- Solution: Start MongoDB service (`mongod` or via system service)

**Error: "MongoServerError: Authentication failed"**
- Wrong credentials (shouldn't happen with local MongoDB)
- Solution: Check if MongoDB requires authentication (usually not needed for local)

### MongoDB Atlas Issues

**Error: "MongoServerSelectionError: connect ETIMEDOUT"**
- IP address not whitelisted
- Solution: Add your IP to Network Access in MongoDB Atlas

**Error: "MongoServerError: Authentication failed"**
- Wrong username/password in connection string
- Solution: Verify credentials in MongoDB Atlas Database Access

**Error: "MongoServerError: bad auth"**
- Database user doesn't have proper permissions
- Solution: Check user privileges in Database Access

## 📝 Environment Variables Summary

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `MONGODB_URI` | No | MongoDB connection string (Atlas) | Uses local MongoDB if not set |
| `MONGODB_DB_NAME` | No | Database name for local MongoDB | `morsli-sport-shop` |
| `NODE_ENV` | No | Environment mode | `development` |

## 💡 Best Practices

1. **Development**: Use local MongoDB for faster development and no internet dependency
2. **Production**: Always use MongoDB Atlas for reliability and scalability
3. **Never commit `.env` files** to version control
4. **Use different database names** for development and production
5. **Regular backups** for production databases

