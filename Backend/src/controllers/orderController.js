const Order = require('../models/Order');
const Product = require('../models/Product');
const { trackPurchase } = require('../utils/metaConversionAPI');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    
    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    } else if (!status || status === 'all') {
      // By default, exclude deleted orders unless explicitly requested
      // Only show deleted orders if status='deleted' is explicitly passed
      query.status = { $ne: 'deleted' };
    }

    const orders = await Order.find(query)
      .populate('items.productId', 'Product_name Product_img')
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for better performance

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private/Admin
const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.productId');

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create order
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res, next) => {
  try {
    const {
      clientName,
      email,
      phone,
      address,
      city,
      wilaya,
      items,
      subtotal,
      deliveryPrice,
      total,
      deliveryType,
    } = req.body;

    // Validate required fields
    if (!clientName || !phone || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Client name, phone, and items are required',
      });
    }

    // Verify products exist and normalize items
    const normalizedItems = [];
    let productForDelivery = null;
    
    for (const item of items) {
      if (item.productId) {
        const product = await Product.findById(item.productId);
        if (!product) {
          return res.status(404).json({
            success: false,
            error: `Product with ID ${item.productId} not found`,
          });
        }
        // Store first product for reference (delivery price is calculated on frontend)
        if (!productForDelivery) {
          productForDelivery = product;
        }
      }
      
      // Normalize item data - ensure all fields are properly set
      normalizedItems.push({
        productId: item.productId,
        productName: item.productName || item.name || item.Product_name || 'Produit',
        quantity: parseInt(item.quantity) || 1,
        price: parseFloat(item.price) || 0,
        size: item.size ? String(item.size).trim() : undefined,
        color: item.color ? String(item.color).trim() : undefined,
      });
    }

    // Delivery price calculation logic:
    // - Frontend calculates delivery price based on:
    //   1. Product delivery_type ('standard', 'gratuite', 'personnalisé')
    //   2. Product delivery_price (extra price for 'personnalisé')
    //   3. Wilaya-based pricing from delivery-pricing.js (bureau/domicile)
    // - For 'standard': uses wilaya pricing from delivery-pricing.js
    // - For 'personnalisé': wilaya pricing + product.delivery_price
    // - For 'gratuite': 0 (free delivery)
    // - Backend stores the calculated deliveryPrice from frontend
    const calculatedDeliveryPrice = parseFloat(deliveryPrice) || 0;

    const order = await Order.create({
      clientName: String(clientName).trim(),
      email: String(email || '').trim(),
      phone: String(phone).trim(),
      address: String(address || '').trim(),
      city: String(city || '').trim(),
      wilaya: String(wilaya || '').trim(),
      items: normalizedItems,
      subtotal: parseFloat(subtotal) || 0,
      deliveryPrice: calculatedDeliveryPrice,
      total: parseFloat(total) || 0,
      deliveryType: String(deliveryType || 'bureau').trim(),
      status: 'pending',
    });

    // Update product analytics (non-blocking)
    normalizedItems.forEach(item => {
      if (item.productId) {
        Product.findByIdAndUpdate(item.productId, {
          $inc: {
            'analytics.orders': 1,
            'analytics.revenue': parseFloat(item.price) * (parseInt(item.quantity) || 1)
          }
        }).catch(err => console.error('Error updating product analytics:', err));
      }
    });

    // Track Purchase event with Meta Conversion API (non-blocking)
    trackPurchase(order, req).catch(err => {
      console.error('Error tracking purchase with Meta Conversion API:', err);
    });

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['pending', 'confirmed', 'deleted'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be: pending, confirmed, or deleted',
      });
    }

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    // Calculate scheduled deletion time
    let scheduledDeleteAt = null;
    const now = new Date();
    
    if (status === 'deleted') {
      // Delete after 1 day
      scheduledDeleteAt = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);
    } else if (status === 'confirmed') {
      // Delete after 3 days
      scheduledDeleteAt = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    }

    order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        status,
        scheduledDeleteAt,
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: 'Order not found',
      });
    }

    await order.deleteOne();

    // Set cache-control headers to prevent caching
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete old orders
// @route   DELETE /api/orders/cleanup
// @access  Private/Admin
const deleteOldOrders = async (req, res, next) => {
  try {
    const deletedCount = await Order.deleteOldOrders();
    
    res.status(200).json({
      success: true,
      message: `Deleted ${deletedCount} old orders`,
      deletedCount,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  deleteOldOrders,
};