# 📊 Meta Pixel Integration Guide

This guide explains the Meta Pixel (Facebook Pixel) integration in the e-commerce website.

## 🎯 Overview

The Meta Pixel integration includes:
- **Client-side tracking** via Meta Pixel JavaScript code
- **Server-side tracking** via Meta Conversion API for better accuracy and privacy compliance

## 🔧 Setup

### 1. Environment Variables

#### Backend Environment Variables

Add these to your `Backend/.env` file:

```env
# Meta Pixel Configuration
META_PIXEL_ID=1207218013516113
META_CONVERSION_API_TOKEN=EAAQsvNLadXABQQ2joVEINy79ZBa2sa5GXPgihJPkJgOOtV2jYE9edziioUXaJsJhwoyG5aliJt6T7vbcYkut55ReZALQ9pFSSenV5ebHKjlXiZBgcYVZCXBiLf9BisJNwP5KANZBJUB0vL6r5YZA71TiwhCUrNUZBkHOZAqyU2cgia3esgBImcA1bWUBywfJp8veogZDZD
```

**Note:** These environment variables are required for the Meta Conversion API to work. The code will not use hardcoded defaults.

#### Frontend Environment Variables

Add this to your `Frontend/.env` file (or `.env.production` for production builds):

```env
# Meta Pixel Configuration
VITE_META_PIXEL_ID=1207218013516113
```

**Note:** The frontend will default to `1207218013516113` if the environment variable is not set, but it's recommended to set it explicitly.

### 2. Pixel Code

The Meta Pixel code is already integrated in `Frontend/index.html`. The pixel ID is configured via the `VITE_META_PIXEL_ID` environment variable (defaults to `1207218013516113`).

## 📈 Tracked Events

### Client-Side Events (via Meta Pixel)

1. **PageView** - Automatically tracked on every page load
2. **ViewContent** - Tracked when a product page is viewed
3. **InitiateCheckout** - Tracked when user starts checkout process
4. **Purchase** - Tracked when an order is successfully created

### Server-Side Events (via Conversion API)

1. **Purchase** - Sent to Meta Conversion API when an order is created (for better accuracy and privacy compliance)

## 🔍 Event Details

### ViewContent Event
- Triggered: When a product detail page loads
- Data sent:
  - Product name
  - Product ID
  - Product price
  - Currency (DZD)

### InitiateCheckout Event
- Triggered: When user submits the order form
- Data sent:
  - Total value
  - Number of items
  - Currency (DZD)

### Purchase Event
- Triggered: After successful order creation
- Data sent (both client and server):
  - Order ID
  - Total value
  - Currency (DZD)
  - Product IDs and quantities
  - Customer information (hashed for privacy)

## 📁 File Structure

```
Frontend/
  ├── index.html                    # Meta Pixel base code
  └── src/
      ├── utils/
      │   └── metaPixel.js          # Client-side tracking utilities
      └── components/
          └── main/
              └── ProductDetailsPage.jsx  # Event tracking implementation

Backend/
  └── src/
      ├── utils/
      │   └── metaConversionAPI.js   # Server-side Conversion API
      └── controllers/
          └── orderController.js    # Purchase event integration
```

## 🛠️ Usage

### Client-Side Tracking

The tracking functions are automatically called in the appropriate components:

```javascript
import { trackViewContent, trackPurchase } from '../../utils/metaPixel';

// Track product view
trackViewContent(product);

// Track purchase
trackPurchase(orderId, total, 'DZD', orderItems);
```

### Server-Side Tracking

The Conversion API is automatically called when orders are created. No manual intervention needed.

## 🔒 Privacy & Security

- **PII Hashing**: Customer email and phone are hashed before sending to Meta (SHA256 recommended for production)
- **IP Address**: Client IP is automatically captured from request headers
- **User Agent**: Browser user agent is captured for better tracking accuracy

## ✅ Verification

### Test Client-Side Events

1. Open browser DevTools → Network tab
2. Filter by "facebook" or "fbevents"
3. Navigate to a product page
4. You should see requests to `connect.facebook.net`

### Test Server-Side Events

1. Check backend console logs for:
   ```
   Meta Conversion API: Successfully sent Purchase event
   ```
2. In Meta Events Manager, verify events are being received

### Meta Events Manager

1. Go to [Meta Events Manager](https://business.facebook.com/events_manager2)
2. Select your pixel
3. Check "Test Events" tab to see real-time events
4. Verify events are showing up correctly

## 🐛 Troubleshooting

### Events Not Showing in Meta Events Manager

1. **Check Pixel ID**: Verify the pixel ID in `index.html` matches your Meta Pixel
2. **Check Access Token**: Verify the Conversion API token is valid
3. **Check Network**: Ensure requests aren't blocked by ad blockers
4. **Check Console**: Look for errors in browser console or server logs

### Conversion API Errors

- Check backend logs for API errors
- Verify the access token hasn't expired
- Ensure the pixel ID is correct
- Check that the API version is supported

## 📝 Notes

- The Conversion API token should be kept secure and not committed to version control
- For production, implement proper SHA256 hashing for PII data
- Consider implementing event deduplication using `event_id` parameter
- The current implementation uses API version `v21.0` - update if needed

## 🔗 Resources

- [Meta Pixel Documentation](https://developers.facebook.com/docs/meta-pixel)
- [Meta Conversion API Documentation](https://developers.facebook.com/docs/marketing-api/conversions-api)
- [Meta Events Manager](https://business.facebook.com/events_manager2)

