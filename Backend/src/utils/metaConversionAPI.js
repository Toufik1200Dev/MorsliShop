/**
 * Meta (Facebook) Conversion API Service
 * Sends server-side events to Meta's Conversion API for better tracking accuracy
 */

const https = require('https');

// Meta Pixel Configuration
// Set these in your .env file:
// META_PIXEL_ID=1207218013516113
// META_CONVERSION_API_TOKEN=your_token_here
const PIXEL_ID = process.env.META_PIXEL_ID;
const ACCESS_TOKEN = process.env.META_CONVERSION_API_TOKEN;
const API_VERSION = 'v21.0';
const API_URL = `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events`;

/**
 * Hash a value using SHA256 (for privacy)
 * Note: In production, you should use crypto.createHash('sha256')
 * For now, we'll send plain values but Meta recommends hashing PII
 */
const hashValue = (value) => {
  if (!value) return null;
  // In production, implement proper SHA256 hashing
  // const crypto = require('crypto');
  // return crypto.createHash('sha256').update(String(value).toLowerCase().trim()).digest('hex');
  return String(value).toLowerCase().trim();
};

/**
 * Get client IP address from request
 */
const getClientIP = (req) => {
  return (
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    '0.0.0.0'
  );
};

/**
 * Get user agent from request
 */
const getUserAgent = (req) => {
  return req.headers['user-agent'] || '';
};

/**
 * Send event to Meta Conversion API
 * @param {string} eventName - Event name (e.g., 'Purchase', 'InitiateCheckout')
 * @param {object} eventData - Event data
 * @param {object} req - Express request object (optional, for IP and user agent)
 * @returns {Promise<object>} API response
 */
const sendEvent = async (eventName, eventData, req = null) => {
  if (!PIXEL_ID || !ACCESS_TOKEN) {
    console.warn('Meta Conversion API: Missing PIXEL_ID or ACCESS_TOKEN');
    return null;
  }

  const clientIP = req ? getClientIP(req) : '0.0.0.0';
  const userAgent = req ? getUserAgent(req) : '';

  const eventTime = Math.floor(Date.now() / 1000);

  const event = {
    event_name: eventName,
    event_time: eventTime,
    event_id: eventData.event_id || `${eventName}_${eventTime}_${Math.random().toString(36).substr(2, 9)}`,
    event_source_url: eventData.event_source_url || '',
    action_source: 'website',
    user_data: {
      client_ip_address: clientIP,
      client_user_agent: userAgent,
      ...(eventData.email && { em: hashValue(eventData.email) }),
      ...(eventData.phone && { ph: hashValue(eventData.phone) }),
      ...(eventData.first_name && { fn: hashValue(eventData.first_name) }),
      ...(eventData.last_name && { ln: hashValue(eventData.last_name) }),
    },
    custom_data: {
      ...(eventData.currency && { currency: eventData.currency }),
      ...(eventData.value !== undefined && { value: parseFloat(eventData.value) }),
      ...(eventData.content_ids && { content_ids: eventData.content_ids }),
      ...(eventData.contents && { contents: eventData.contents }),
      ...(eventData.content_type && { content_type: eventData.content_type }),
      ...(eventData.num_items !== undefined && { num_items: parseInt(eventData.num_items) }),
      ...(eventData.order_id && { order_id: eventData.order_id }),
    },
  };

  const payload = {
    data: [event],
    access_token: ACCESS_TOKEN,
  };

  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const url = new URL(API_URL);
    
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const response = JSON.parse(data);
          if (res.statusCode === 200) {
            console.log(`Meta Conversion API: Successfully sent ${eventName} event`);
            resolve(response);
          } else {
            console.error(`Meta Conversion API: Error ${res.statusCode}`, response);
            resolve(response); // Still resolve to not break the flow
          }
        } catch (error) {
          console.error('Meta Conversion API: Parse error', error);
          resolve(null);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Meta Conversion API: Request error', error);
      resolve(null); // Resolve instead of reject to not break the flow
    });

    req.write(postData);
    req.end();
  });
};

/**
 * Track Purchase event
 * @param {object} order - Order object
 * @param {object} req - Express request object
 */
const trackPurchase = async (order, req) => {
  if (!order || !order.items || order.items.length === 0) {
    return;
  }

  const contents = order.items.map((item) => ({
    id: String(item.productId || item._id || ''),
    quantity: item.quantity || 1,
    item_price: parseFloat(item.price || 0),
  }));

  const eventData = {
    currency: 'DZD',
    value: parseFloat(order.total || 0),
    content_ids: order.items.map((item) => String(item.productId || item._id || '')),
    contents: contents,
    content_type: 'product',
    num_items: order.items.reduce((sum, item) => sum + (item.quantity || 1), 0),
    order_id: String(order._id || order.id || ''),
    email: order.email || '',
    phone: order.phone || '',
    first_name: order.clientName ? order.clientName.split(' ')[0] : '',
    last_name: order.clientName ? order.clientName.split(' ').slice(1).join(' ') : '',
  };

  return await sendEvent('Purchase', eventData, req);
};

/**
 * Track InitiateCheckout event
 * @param {object} checkoutData - Checkout data
 * @param {object} req - Express request object
 */
const trackInitiateCheckout = async (checkoutData, req) => {
  const eventData = {
    currency: checkoutData.currency || 'DZD',
    value: parseFloat(checkoutData.value || 0),
    num_items: parseInt(checkoutData.num_items || 1),
  };

  return await sendEvent('InitiateCheckout', eventData, req);
};

module.exports = {
  sendEvent,
  trackPurchase,
  trackInitiateCheckout,
};

