// API Configuration
// Smart API URL detection:
// 1. Use VITE_API_BASE_URL if set (highest priority)
// 2. In production, try to detect API subdomain (e.g., api.domain.com)
// 3. Fall back to same-domain /api path
// 4. In development, use localhost:5000
const getApiBaseUrl = () => {
  // Priority 1: Environment variable (explicit configuration)
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Priority 2: Browser environment (production)
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    const origin = window.location.origin;
    
    // Check if we're in production (not localhost)
    const isProduction = !hostname.includes('localhost') && !hostname.includes('127.0.0.1');
    
    if (isProduction) {
      // In production, NEVER use localhost - use the subdomain or same domain
      // Check if we have an API subdomain configured
      if (hostname.includes('morsli-sport-shop.com')) {
        // Use API subdomain if available
        return 'https://api.morsli-sport-shop.com/api';
      }
      // Fallback to same domain with /api path
      return `${origin}/api`;
    }
  }

  // Priority 3: Development fallback (only if window is undefined or localhost)
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

// Log API URL in development and production (for debugging)
if (typeof window !== 'undefined') {
  console.log('🔍 API_BASE_URL configured as:', API_BASE_URL);
  console.log('🔍 Current origin:', window.location.origin);
  console.log('🔍 VITE_API_BASE_URL env:', import.meta.env.VITE_API_BASE_URL || 'not set');
}

// Export API_BASE_URL for use in other files (like products.js for FormData uploads)
export { API_BASE_URL };

// Helper function to get auth token from localStorage
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

// Base fetch wrapper with error handling
// Use function declaration to avoid minification issues
async function apiCall(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type') || '';
    
    // Clone response to check content without consuming the original
    const clonedResponse = response.clone();
    
    // Check if we got HTML instead of JSON (means backend isn't accessible)
    if (contentType.includes('text/html')) {
      const htmlText = await clonedResponse.text();
      console.error('❌ Received HTML instead of JSON. Backend API not accessible!');
      console.error('URL called:', url);
      console.error('Current API_BASE_URL:', API_BASE_URL);
      console.error('Response preview:', htmlText.substring(0, 200));
      
      // Provide helpful error message based on the situation
      let errorMessage = 'Backend API not accessible. ';
      
      if (!import.meta.env.VITE_API_BASE_URL) {
        errorMessage += 'Please set VITE_API_BASE_URL in Frontend/.env.production before building. Example: VITE_API_BASE_URL=https://api.morsli-sport-shop.com/api';
      } else {
        errorMessage += `Please check that the backend is running and VITE_API_BASE_URL is correctly configured.`;
      }
      
      throw new Error(errorMessage);
    }
    
    // Try to parse as JSON
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      // If JSON parsing fails, get the text to show in error
      const errorText = await clonedResponse.text();
      console.error('❌ Failed to parse response as JSON');
      console.error('URL called:', url);
      console.error('Content-Type:', contentType);
      console.error('Response preview:', errorText.substring(0, 500));
      
      // Check if it looks like HTML
      if (errorText.trim().toLowerCase().startsWith('<!doctype') || errorText.trim().toLowerCase().startsWith('<html')) {
        let errorMessage = 'Backend API not accessible. The server returned HTML instead of JSON. ';
        
        if (!import.meta.env.VITE_API_BASE_URL) {
          errorMessage += 'Please set VITE_API_BASE_URL in Frontend/.env.production before building. Example: VITE_API_BASE_URL=https://api.morsli-sport-shop.com/api';
        } else {
          errorMessage += 'Please check that the backend is running and VITE_API_BASE_URL is correctly configured.';
        }
        
        throw new Error(errorMessage);
      }
      
      throw new Error(`Invalid JSON response from ${url}. Response: ${errorText.substring(0, 100)}...`);
    }

    if (!response.ok) {
      throw new Error(data.error || `API error: ${response.status} ${response.statusText}`);
    }

    // Return the entire response for auth endpoints (they have token at root level)
    // For other endpoints, return data.data or data
    if (data.token) {
      return data; // Return full response for auth endpoints
    }
    
    // If response has data property, return it (for products, orders, etc.)
    if (data.data !== undefined) {
      return data.data;
    }
    
    // Otherwise return the whole response
    return data;
  } catch (error) {
    // Re-throw with more context if it's our custom error
    if (error.message) {
      throw error;
    }
    throw new Error(`Network error: ${error.message || 'Failed to fetch'}`);
  }
}

// Export as default to avoid minification issues
export default apiCall;

