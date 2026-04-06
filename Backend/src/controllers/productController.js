const mongoose = require('mongoose');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');
const { uploadImageToCloudinary, deleteImageFromCloudinary } = require('../config/cloudinary');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    
    // Build query
    let query = {};
    if (category && category !== 'all') {
      // Support both "Category" and "Category > Subcategory" formats
      // Match exact category or category with any subcategory
      // Escape special regex characters in category name
      const escapedCategory = category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { Product_category: category },
        { Product_category: { $regex: `^${escapedCategory} >`, $options: 'i' } }
      ];
    }
    if (search) {
      query.Product_name = { $regex: search, $options: 'i' };
    }

    // Optimize query: exclude description, limit fields, use lean() for faster queries
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .select('-Product_desctiption') // Exclude description for list view
      .lean() // Use lean() for faster queries (returns plain JS objects, not Mongoose documents)
      .limit(1000); // Limit to prevent loading too many products at once

    // Set cache-control headers to prevent stale data in production
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { trackView } = req.query; // Optional query param to track view
    
    // Validate MongoDB ObjectId format
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format',
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Track view if requested (non-blocking)
    if (trackView === 'true') {
      Product.findByIdAndUpdate(id, {
        $inc: { 'analytics.views': 1 }
      }).catch(err => console.error('Error tracking view:', err));
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Track product click
// @route   POST /api/products/:id/click
// @access  Public
const trackClick = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Validate MongoDB ObjectId format
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format',
      });
    }

    const product = await Product.findByIdAndUpdate(
      id,
      { $inc: { 'analytics.clicks': 1 } },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        clicks: product.analytics.clicks,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product analytics
// @route   GET /api/products/:id/analytics
// @access  Public
const getProductAnalytics = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Validate MongoDB ObjectId format
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format',
      });
    }

    const product = await Product.findById(id).select('analytics Product_name');

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Calculate conversion rate
    const conversionRate = product.analytics.clicks > 0
      ? ((product.analytics.orders / product.analytics.clicks) * 100).toFixed(2)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        views: product.analytics.views,
        clicks: product.analytics.clicks,
        orders: product.analytics.orders,
        revenue: product.analytics.revenue,
        conversionRate: parseFloat(conversionRate),
        clickThroughRate: product.analytics.views > 0
          ? ((product.analytics.clicks / product.analytics.views) * 100).toFixed(2)
          : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const {
      Product_name,
      Product_desctiption,
      Product_price,
      Product_img,
      Product_category,
      Product_sizes,
      Product_color,
      delivery_type,
      delivery_price,
      bulk_prices,
      stock,
    } = req.body;

    // Validate required fields
    if (!Product_name || !Product_price) {
      return res.status(400).json({
        success: false,
        error: 'Product name and price are required',
      });
    }

    // Get uploaded images from middleware
    let imageUrls = [];
    if (req.body.uploadedImages && Array.isArray(req.body.uploadedImages)) {
      imageUrls = req.body.uploadedImages;
    }

    if (imageUrls.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one image is required',
      });
    }

    // Parse sizes and colors if they come as JSON strings
    let sizes = [];
    let colors = [];
    try {
      sizes = Array.isArray(Product_sizes) 
        ? Product_sizes 
        : (typeof Product_sizes === 'string' ? JSON.parse(Product_sizes) : []);
      colors = Array.isArray(Product_color) 
        ? Product_color 
        : (typeof Product_color === 'string' ? JSON.parse(Product_color) : []);
    } catch (e) {
      sizes = [];
      colors = [];
    }

    // Parse bulk_prices if it comes as JSON string or object
    let bulkPricesObj = {};
    try {
      if (bulk_prices) {
        if (typeof bulk_prices === 'string') {
          bulkPricesObj = JSON.parse(bulk_prices);
        } else if (typeof bulk_prices === 'object') {
          bulkPricesObj = bulk_prices;
        }
      }
    } catch (e) {
      bulkPricesObj = {};
    }

    const product = await Product.create({
      Product_name: String(Product_name).trim(),
      Product_desctiption: String(Product_desctiption || '').trim(),
      Product_price: parseInt(Product_price) || 0,
      Product_img: imageUrls,
      Product_category: String(Product_category || '').trim(),
      Product_sizes: sizes,
      Product_color: colors,
      delivery_type: delivery_type || 'standard',
      // For standard: delivery_price is not used (uses delivery-pricing.js)
      // For personnalisé: delivery_price is the extra amount added to wilaya prices
      // For gratuite: no delivery price
      delivery_price: delivery_type === 'personnalisé' 
        ? (parseFloat(delivery_price) || 0) 
        : (delivery_type === 'gratuite' ? 0 : null),
      bulk_prices: {
        qty_2: bulkPricesObj.qty_2 ? parseFloat(bulkPricesObj.qty_2) : null,
        qty_3: bulkPricesObj.qty_3 ? parseFloat(bulkPricesObj.qty_3) : null,
        qty_4: bulkPricesObj.qty_4 ? parseFloat(bulkPricesObj.qty_4) : null,
        qty_5: bulkPricesObj.qty_5 ? parseFloat(bulkPricesObj.qty_5) : null,
      },
      stock: parseInt(stock) || 0,
    });

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const { id } = req.params;
    
    // Validate MongoDB ObjectId format
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format',
      });
    }

    let product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    const {
      Product_name,
      Product_desctiption,
      Product_price,
      Product_img,
      Product_category,
      Product_sizes,
      Product_color,
      delivery_type,
      delivery_price,
      bulk_prices,
      stock,
      existingImages,
      removedImages,
    } = req.body;

    // Validate required fields
    if (!Product_name || !Product_price) {
      return res.status(400).json({
        success: false,
        error: 'Product name and price are required',
      });
    }

    // Handle image URLs - combine existing and new
    let imageUrls = [];
    
    // Add existing images (if provided)
    if (existingImages && Array.isArray(existingImages)) {
      imageUrls.push(...existingImages);
    }
    
    // Add new images from upload middleware
    if (req.body.uploadedImages && Array.isArray(req.body.uploadedImages)) {
      imageUrls.push(...req.body.uploadedImages);
    }

    // Remove deleted images from Cloudinary in parallel
    if (removedImages && Array.isArray(removedImages)) {
      const deletePromises = removedImages
        .filter(imageUrl => typeof imageUrl === 'string' && imageUrl.includes('cloudinary.com'))
        .map(imageUrl => 
          deleteImageFromCloudinary(imageUrl).catch(imgError => {
            console.error('Error deleting removed image from Cloudinary:', imgError);
            return null;
          })
        );
      
      // Wait for all deletions to complete in parallel
      await Promise.allSettled(deletePromises);
      
      // Filter out removed images from URLs
      imageUrls = imageUrls.filter(url => !removedImages.includes(url));
    }

    if (imageUrls.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one image is required',
      });
    }

    // Parse sizes and colors if they come as JSON strings
    let sizes = [];
    let colors = [];
    try {
      sizes = Array.isArray(Product_sizes) 
        ? Product_sizes 
        : (typeof Product_sizes === 'string' ? JSON.parse(Product_sizes) : []);
      colors = Array.isArray(Product_color) 
        ? Product_color 
        : (typeof Product_color === 'string' ? JSON.parse(Product_color) : []);
    } catch (e) {
      sizes = product.Product_sizes || [];
      colors = product.Product_color || [];
    }

    // Parse bulk_prices if it comes as JSON string or object
    let bulkPricesObj = {};
    try {
      if (bulk_prices) {
        if (typeof bulk_prices === 'string') {
          bulkPricesObj = JSON.parse(bulk_prices);
        } else if (typeof bulk_prices === 'object') {
          bulkPricesObj = bulk_prices;
        }
      }
    } catch (e) {
      bulkPricesObj = product.bulk_prices || {};
    }

    // Store old images to delete if they're being replaced
    const oldImages = product.Product_img || [];
    const imagesToDelete = oldImages.filter(img => !imageUrls.includes(img));

    // Delete old images from Cloudinary in parallel that are no longer used
    if (imagesToDelete.length > 0) {
      const deletePromises = imagesToDelete
        .filter(imageUrl => typeof imageUrl === 'string' && imageUrl.includes('cloudinary.com'))
        .map(imageUrl => 
          deleteImageFromCloudinary(imageUrl).catch(imgError => {
            console.error('Error deleting old image from Cloudinary:', imgError);
            return null;
          })
        );
      
      // Wait for all deletions to complete in parallel
      await Promise.allSettled(deletePromises);
    }

    // Build update object
    const updateData = {
      Product_name: String(Product_name).trim(),
      Product_desctiption: String(Product_desctiption || '').trim(),
      Product_price: parseInt(Product_price) || 0,
      Product_img: imageUrls,
      Product_category: String(Product_category || product.Product_category || '').trim(),
      Product_sizes: sizes,
      Product_color: colors,
      delivery_type: delivery_type || product.delivery_type || 'standard',
      // For standard: delivery_price is not used (uses delivery-pricing.js)
      // For personnalisé: delivery_price is the extra amount added to wilaya prices
      // For gratuite: no delivery price
      delivery_price: delivery_type === 'personnalisé'
        ? (parseFloat(delivery_price) || product.delivery_price || 0)
        : (delivery_type === 'gratuite' ? 0 : (product.delivery_price || null)),
      bulk_prices: {
        qty_2: bulkPricesObj.qty_2 ? parseFloat(bulkPricesObj.qty_2) : (product.bulk_prices?.qty_2 || null),
        qty_3: bulkPricesObj.qty_3 ? parseFloat(bulkPricesObj.qty_3) : (product.bulk_prices?.qty_3 || null),
        qty_4: bulkPricesObj.qty_4 ? parseFloat(bulkPricesObj.qty_4) : (product.bulk_prices?.qty_4 || null),
        qty_5: bulkPricesObj.qty_5 ? parseFloat(bulkPricesObj.qty_5) : (product.bulk_prices?.qty_5 || null),
      },
      stock: parseInt(stock) || product.stock || 0,
    };

    product = await Product.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Validate MongoDB ObjectId format
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid product ID format',
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Delete images from Cloudinary in parallel before deleting product
    if (product.Product_img && Array.isArray(product.Product_img)) {
      const deletePromises = product.Product_img
        .filter(imageUrl => typeof imageUrl === 'string' && imageUrl.includes('cloudinary.com'))
        .map(imageUrl => 
          deleteImageFromCloudinary(imageUrl).catch(imgError => {
            // Log but don't fail deletion if image deletion fails
            console.error('Error deleting image from Cloudinary:', imgError);
            return null; // Return null on error to allow Promise.allSettled to continue
          })
        );
      
      // Wait for all deletions to complete (or fail) in parallel
      await Promise.allSettled(deletePromises);
    }

    // Delete the product from database
    const deletedProduct = await product.deleteOne();
    
    // Verify deletion was successful
    if (!deletedProduct || deletedProduct.deletedCount !== 1) {
      console.error('Product deletion failed:', { productId: id, deletedProduct });
      return res.status(500).json({
        success: false,
        error: 'Failed to delete product from database',
      });
    }

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      data: {},
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  trackClick,
  getProductAnalytics,
};