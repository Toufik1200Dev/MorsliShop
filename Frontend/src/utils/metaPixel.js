/**
 * Meta Pixel (Facebook Pixel) tracking utility
 * Provides helper functions to track events for Meta Pixel
 */

// Check if fbq is available
const isFbqAvailable = () => {
  return typeof window !== 'undefined' && typeof window.fbq === 'function';
};

/**
 * Track a custom event
 * @param {string} eventName - The event name (e.g., 'ViewContent', 'AddToCart', 'Purchase')
 * @param {object} params - Event parameters
 */
export const trackEvent = (eventName, params = {}) => {
  if (isFbqAvailable()) {
    try {
      window.fbq('track', eventName, params);
      console.log(`Meta Pixel: Tracked ${eventName}`, params);
    } catch (error) {
      console.error('Meta Pixel tracking error:', error);
    }
  } else {
    console.warn('Meta Pixel (fbq) is not available');
  }
};

/**
 * Track ViewContent event - when a product page is viewed
 * @param {object} product - Product object
 */
export const trackViewContent = (product) => {
  if (!product) return;
  
  trackEvent('ViewContent', {
    content_name: product.Product_name || product.name,
    content_ids: [product._id || product.id],
    content_type: 'product',
    value: parseFloat(product.Product_price || product.price || 0),
    currency: 'DZD',
  });
};

/**
 * Track AddToCart event - when a product is added to cart
 * @param {object} product - Product object
 * @param {number} quantity - Quantity added
 * @param {number} value - Total value
 */
export const trackAddToCart = (product, quantity = 1, value = null) => {
  if (!product) return;
  
  const productValue = value !== null 
    ? value 
    : parseFloat(product.Product_price || product.price || 0) * quantity;
  
  trackEvent('AddToCart', {
    content_name: product.Product_name || product.name,
    content_ids: [product._id || product.id],
    content_type: 'product',
    value: productValue,
    currency: 'DZD',
    num_items: quantity,
  });
};

/**
 * Track InitiateCheckout event - when checkout process starts
 * @param {number} value - Total value
 * @param {number} numItems - Number of items
 */
export const trackInitiateCheckout = (value, numItems = 1) => {
  trackEvent('InitiateCheckout', {
    value: parseFloat(value) || 0,
    currency: 'DZD',
    num_items: numItems,
  });
};

/**
 * Track Purchase event - when an order is completed
 * @param {string} orderId - Order ID
 * @param {number} value - Total order value
 * @param {string} currency - Currency code (default: DZD)
 * @param {array} contents - Array of product contents
 */
export const trackPurchase = (orderId, value, currency = 'DZD', contents = []) => {
  trackEvent('Purchase', {
    content_ids: contents.map(item => item.productId || item.id),
    contents: contents.map(item => ({
      id: item.productId || item.id,
      quantity: item.quantity || 1,
      item_price: item.price || 0,
    })),
    content_type: 'product',
    value: parseFloat(value) || 0,
    currency: currency,
    num_items: contents.reduce((sum, item) => sum + (item.quantity || 1), 0),
    order_id: orderId,
  });
};

/**
 * Track Search event - when a user searches
 * @param {string} searchString - Search query
 */
export const trackSearch = (searchString) => {
  trackEvent('Search', {
    search_string: searchString,
  });
};

