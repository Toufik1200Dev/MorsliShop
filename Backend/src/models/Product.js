const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    Product_name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    Product_desctiption: {
      type: String,
      default: '',
      trim: true,
    },
    Product_price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price must be positive'],
    },
    Product_img: {
      type: [String],
      default: [],
      validate: {
        validator: function(v) {
          return v.length > 0;
        },
        message: 'At least one image is required',
      },
    },
    Product_category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
    },
    Product_sizes: {
      type: [String],
      default: [],
    },
    Product_color: {
      type: [String],
      default: [],
    },
    delivery_type: {
      type: String,
      enum: ['standard', 'gratuite', 'personnalisé'],
      default: 'standard',
    },
    delivery_price: {
      type: Number,
      default: 0,
      min: [0, 'Delivery price cannot be negative'],
    },
    bulk_prices: {
      qty_2: {
        type: Number,
        default: null,
        min: [0, 'Bulk price cannot be negative'],
      },
      qty_3: {
        type: Number,
        default: null,
        min: [0, 'Bulk price cannot be negative'],
      },
      qty_4: {
        type: Number,
        default: null,
        min: [0, 'Bulk price cannot be negative'],
      },
      qty_5: {
        type: Number,
        default: null,
        min: [0, 'Bulk price cannot be negative'],
      },
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    // Analytics fields
    analytics: {
      views: {
        type: Number,
        default: 0,
        min: [0, 'Views cannot be negative'],
      },
      clicks: {
        type: Number,
        default: 0,
        min: [0, 'Clicks cannot be negative'],
      },
      orders: {
        type: Number,
        default: 0,
        min: [0, 'Orders cannot be negative'],
      },
      revenue: {
        type: Number,
        default: 0,
        min: [0, 'Revenue cannot be negative'],
      },
    },
  },
  {
    timestamps: true, // Creates createdAt and updatedAt automatically
  }
);

// Index for better query performance
productSchema.index({ Product_category: 1, createdAt: -1 });
productSchema.index({ Product_name: 'text' });

const Product = mongoose.model('Product', productSchema);

module.exports = Product;