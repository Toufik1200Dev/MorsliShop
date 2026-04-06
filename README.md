# 🏃 Morsli Sport Shop - E-commerce Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) e-commerce application for Morsli Sport Shop.

## 🚀 Features

- **Product Management**: Browse products with categories, filters, and search
- **Admin Panel**: Full CRUD operations for products and orders
- **Order System**: Customer order placement with delivery options
- **Responsive Design**: Fully responsive admin panel and storefront
- **Image Storage**: Cloudinary integration for product images
- **Authentication**: JWT-based admin authentication

## 📋 Tech Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- JWT Authentication
- Cloudinary for image storage
- Multer for file uploads

### Frontend
- React.js
- Material-UI (MUI)
- Redux Toolkit Query
- React Router DOM
- Swiper.js for image sliders

## 🛠️ Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (either local installation or MongoDB Atlas account)
- Cloudinary account (for image storage)

**MongoDB Setup Options:**
- **Local MongoDB**: Install MongoDB locally (recommended for development)
  - Download from: https://www.mongodb.com/try/download/community
  - Or use MongoDB Compass GUI
- **MongoDB Atlas**: Cloud-hosted MongoDB (recommended for production)
  - Sign up at: https://www.mongodb.com/cloud/atlas

### Backend Setup

1. **Navigate to Backend folder:**
   ```bash
   cd Backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   
   **For Local Development (using local MongoDB):**
   ```env
   PORT=5000
   NODE_ENV=development
   # Leave MONGODB_URI empty to use local MongoDB (mongodb://localhost:27017/morsli-sport-shop)
   # Or set custom database name: MONGODB_DB_NAME=your-db-name
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   FRONTEND_URL=http://localhost:5173
   CLOUDINARY_NAME=your-cloudinary-name
   CLOUDINARY_KEY=your-cloudinary-key
   CLOUDINARY_SECRET=your-cloudinary-secret
   ```
   
   **For Production (using MongoDB Atlas):**
   ```env
   PORT=5000
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database-name
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   FRONTEND_URL=https://your-frontend-url.com
   CLOUDINARY_NAME=your-cloudinary-name
   CLOUDINARY_KEY=your-cloudinary-key
   CLOUDINARY_SECRET=your-cloudinary-secret
   ```
   
   **Note:** The app automatically detects the database type:
   - If `MONGODB_URI` is set → Uses MongoDB Atlas (Production)
   - If `MONGODB_URI` is not set → Uses local MongoDB at `mongodb://localhost:27017/morsli-sport-shop`

4. **Create admin user:**
   ```bash
   node scripts/createAdmin.js
   ```

5. **Start server:**
   ```bash
   npm start
   ```

### Frontend Setup

1. **Navigate to Frontend folder:**
   ```bash
   cd Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env` file:**
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

## 📁 Project Structure

```
e-commerce/
├── Backend/
│   ├── src/
│   │   ├── config/          # Database, Cloudinary config
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, error handling
│   │   └── index.js         # Server entry point
│   ├── scripts/
│   │   └── createAdmin.js   # Admin user creation script
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── api/             # API service layer
│   │   ├── components/      # React components
│   │   ├── context/         # React context providers
│   │   ├── Redux/           # Redux store and slices
│   │   └── main.jsx         # App entry point
│   └── package.json
│
└── README.md
```

## 🔐 Admin Access

**Email:** `morslisport97@gmail.com`  
**Password:** `MorsliSport99@T`

Use these credentials to access the admin panel at `/admin/login`.

## 📡 API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Orders
- `POST /api/orders` - Create order (Public)
- `GET /api/orders` - Get all orders (Admin only)
- `GET /api/orders/:id` - Get single order (Admin only)
- `PUT /api/orders/:id/status` - Update order status (Admin only)
- `DELETE /api/orders/:id` - Delete order (Admin only)

### Authentication
- `POST /api/auth/login` - Admin login
- `GET /api/auth/me` - Get current admin (Protected)
- `POST /api/auth/logout` - Logout (Protected)

## 🌐 Deployment

### 📖 Full Deployment Guide

**👉 For detailed cPanel deployment instructions, see [CPANEL_DEPLOYMENT.md](./CPANEL_DEPLOYMENT.md)**

### Quick Deployment Summary

#### Backend Deployment

1. Upload `Backend` folder to cPanel (`/home/hsdpazzk/backend/`)
2. Install dependencies: `npm install --production`
3. Create `.env` file with environment variables (see [Environment Variables](#-environment-variables))
4. Setup Node.js App in cPanel
5. Create admin user: `node scripts/createAdmin.js`
6. Start the application

#### Frontend Deployment

1. Build locally:
   ```bash
   cd Frontend
   npm run build
   ```
2. Upload contents of `Frontend/dist/` to `/public_html/` in cPanel
3. Ensure `.htaccess` file is present (included in dist folder)
4. Set `VITE_API_BASE_URL` in `.env.production` before building

**💡 Tip:** Use `build-production.sh` (Linux/Mac) or `build-production.bat` (Windows) for automated builds.

## 📝 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `MONGODB_URI` - MongoDB connection string (optional)
  - **If set**: Uses MongoDB Atlas (production)
  - **If not set**: Uses local MongoDB at `mongodb://localhost:27017/morsli-sport-shop`
- `MONGODB_DB_NAME` - Custom database name for local MongoDB (optional, default: `morsli-sport-shop`)
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRE` - JWT expiration time
- `FRONTEND_URL` - Frontend URL for CORS
- `CLOUDINARY_NAME` - Cloudinary cloud name
- `CLOUDINARY_KEY` - Cloudinary API key
- `CLOUDINARY_SECRET` - Cloudinary API secret

### Frontend (.env)
- `VITE_API_BASE_URL` - Backend API base URL

## 🔒 Security Features

- JWT authentication
- Password hashing with bcrypt
- Helmet.js for security headers
- CORS configuration
- Rate limiting
- Input validation

## 📄 License

ISC

## 👨‍💻 Author

Morsli Sport Shop

