import apiCall, { API_BASE_URL } from './config.js';

// Get all products
export const getProducts = async (forceRefresh = false) => {
  const fetchStartTime = performance.now();
  try {
    // Add cache-busting parameter for production to prevent stale data
    const url = forceRefresh ? `/products?t=${Date.now()}` : '/products';
    console.log(`[TIMER] Fetching products from DB: ${url}`);
    const response = await apiCall(url);
    const fetchTime = performance.now() - fetchStartTime;
    console.log(`[TIMER] API call completed in ${fetchTime.toFixed(2)}ms`);
    
    // Handle different response formats
    let products = [];
    
    // If response is an array, use it directly (apiCall already extracted data.data)
    if (Array.isArray(response)) {
      products = response;
    } 
    // If response has a data property that's an array (backend format: { success: true, data: [...] })
    else if (response && Array.isArray(response.data)) {
      products = response.data;
    }
    // If response is an object with products array
    else if (response && response.products && Array.isArray(response.products)) {
      products = response.products;
    }
    // If response is undefined, null, or empty, return empty array
    else if (!response) {
      return [];
    }
    // If it's something else unexpected, return empty
    else {
      return [];
    }
    
    // Ensure products is an array before mapping
    if (!Array.isArray(products)) {
      return [];
    }
    
    // Normalize MongoDB _id to id for compatibility
    const normalized = products.map(product => ({
      ...product,
      id: product._id || product.id,
    }));
    
    const totalTime = performance.now() - fetchStartTime;
    console.log(`[TIMER] ✅ getProducts completed in ${totalTime.toFixed(2)}ms (${normalized.length} products from DB)`);
    
    return normalized;
  } catch (error) {
    const totalTime = performance.now() - fetchStartTime;
    console.error(`[TIMER] ❌ getProducts failed after ${totalTime.toFixed(2)}ms:`, error);
    // Return empty array on error instead of throwing
    return [];
  }
};

// Get single product
export const getProduct = async (productId, trackView = false) => {
  const url = `/products/${productId}${trackView ? '?trackView=true' : ''}`;
  const product = await apiCall(url);
  // Normalize MongoDB _id to id for compatibility
  return {
    ...product,
    id: product._id || product.id,
  };
};

// Track product click
export const trackProductClick = async (productId) => {
  try {
    await apiCall(`/products/${productId}/click`, {
      method: 'POST',
    });
  } catch (error) {
    // Don't throw - tracking shouldn't break the UI
    console.error('Error tracking product click:', error);
  }
};

// Get product analytics
export const getProductAnalytics = async (productId) => {
  const response = await apiCall(`/products/${productId}/analytics`);
  return response;
};

// Create product (admin only)
export const createProduct = async (productData) => {
  // Create FormData for multipart/form-data upload
  const formData = new FormData();
  
  // Add text fields
  formData.append('Product_name', productData.Product_name || '');
  formData.append('Product_desctiption', productData.Product_desctiption || '');
  formData.append('Product_price', productData.Product_price || 0);
  formData.append('Product_category', productData.Product_category || 'Gym');
  formData.append('stock', productData.stock || 0);
  
  // Add delivery fields
  if (productData.delivery_type) {
    formData.append('delivery_type', productData.delivery_type);
  }
  if (productData.delivery_price !== undefined && productData.delivery_price !== null) {
    formData.append('delivery_price', productData.delivery_price);
  }
  
  // Add bulk_prices as JSON string
  if (productData.bulk_prices && typeof productData.bulk_prices === 'object') {
    formData.append('bulk_prices', JSON.stringify(productData.bulk_prices));
  }
  
  // Add arrays as JSON strings
  if (productData.Product_sizes && Array.isArray(productData.Product_sizes)) {
    formData.append('Product_sizes', JSON.stringify(productData.Product_sizes));
  }
  if (productData.Product_color && Array.isArray(productData.Product_color)) {
    formData.append('Product_color', JSON.stringify(productData.Product_color));
  }
  
  // Add image files
  if (productData.images && productData.images.length > 0) {
    for (const image of productData.images) {
      if (image instanceof File) {
        formData.append('images', image);
      }
    }
  }

  // Use custom fetch for FormData (don't set Content-Type, browser will set it with boundary)
  const token = localStorage.getItem('authToken');
  // Use API_BASE_URL from config.js (already imported)
  const url = `${API_BASE_URL}/products`;
  
  // Build headers object - don't set Content-Type for FormData (browser sets it automatically)
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  
  const response = await fetch(url, {
    method: 'POST',
    headers: headers,
    body: formData,
  });

  // Clone response to check content without consuming the original
  const clonedResponse = response.clone();
  const contentType = response.headers.get('content-type') || '';

  // Check if we got HTML instead of JSON (404 page or error)
  if (contentType.includes('text/html')) {
    const htmlText = await clonedResponse.text();
    console.error('❌ Received HTML instead of JSON when creating product');
    console.error('URL called:', url);
    console.error('API_BASE_URL:', API_BASE_URL);
    console.error('Response preview:', htmlText.substring(0, 200));
    throw new Error(`Backend API not accessible at ${url}. The server returned HTML instead of JSON. Please check your API configuration.`);
  }

  let data = null;
  try {
    const responseText = await response.text();
    if (responseText) {
      data = JSON.parse(responseText);
    }
  } catch (jsonError) {
    // If JSON parsing fails, get the text to show in error
    const errorText = await clonedResponse.text();
    console.error('❌ Failed to parse response as JSON');
    console.error('URL called:', url);
    console.error('Content-Type:', contentType);
    console.error('Response:', errorText.substring(0, 500));
    
    // Check if it looks like HTML
    if (errorText.trim().toLowerCase().startsWith('<!doctype') || errorText.trim().toLowerCase().startsWith('<html')) {
      throw new Error(`Backend API not accessible at ${url}. The server returned HTML instead of JSON. Please check your API configuration.`);
    }
    
    throw new Error(`Invalid JSON response from server. Response: ${errorText.substring(0, 100)}...`);
  }

  if (!response.ok) {
    const errorMessage = (data && (data.error || data.message)) || `Server error: ${response.status} ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return data && data.data !== undefined ? data.data : data;
};

// Update product (admin only)
export const updateProduct = async (productId, productData) => {
  // Create FormData for multipart/form-data upload
  const formData = new FormData();
  
  // Add text fields
  formData.append('Product_name', productData.Product_name || '');
  formData.append('Product_desctiption', productData.Product_desctiption || '');
  formData.append('Product_price', productData.Product_price || 0);
  formData.append('Product_category', productData.Product_category || 'Gym');
  formData.append('stock', productData.stock || 0);
  
  // Add delivery fields
  if (productData.delivery_type) {
    formData.append('delivery_type', productData.delivery_type);
  }
  if (productData.delivery_price !== undefined && productData.delivery_price !== null) {
    formData.append('delivery_price', productData.delivery_price);
  }
  
  // Add bulk_prices as JSON string
  if (productData.bulk_prices && typeof productData.bulk_prices === 'object') {
    formData.append('bulk_prices', JSON.stringify(productData.bulk_prices));
  }
  
  // Add arrays as JSON strings
  if (productData.Product_sizes && Array.isArray(productData.Product_sizes)) {
    formData.append('Product_sizes', JSON.stringify(productData.Product_sizes));
  }
  if (productData.Product_color && Array.isArray(productData.Product_color)) {
    formData.append('Product_color', JSON.stringify(productData.Product_color));
  }
  
  // Handle existing images (URLs)
  if (productData.existingImages && Array.isArray(productData.existingImages)) {
    formData.append('existingImages', JSON.stringify(productData.existingImages));
  }
  
  // Add new image files
  if (productData.newImages && productData.newImages.length > 0) {
    for (const image of productData.newImages) {
      if (image instanceof File) {
        formData.append('images', image);
      }
    }
  }
  
  // Handle removed images
  if (productData.removedImages && Array.isArray(productData.removedImages)) {
    formData.append('removedImages', JSON.stringify(productData.removedImages));
  }

  // Use custom fetch for FormData (don't set Content-Type, browser will set it with boundary)
  const token = localStorage.getItem('authToken');
  // Use API_BASE_URL from config.js (already imported)
  const url = `${API_BASE_URL}/products/${encodeURIComponent(String(productId).trim())}`;
  
  // Build headers object - don't set Content-Type for FormData (browser sets it automatically)
  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  
  const response = await fetch(url, {
    method: 'PUT',
    headers: headers,
    body: formData,
  });

  // Clone response to check content without consuming the original
  const clonedResponse = response.clone();
  const contentType = response.headers.get('content-type') || '';

  // Check if we got HTML instead of JSON (404 page or error)
  if (contentType.includes('text/html')) {
    const htmlText = await clonedResponse.text();
    console.error('❌ Received HTML instead of JSON when updating product');
    console.error('URL called:', url);
    console.error('API_BASE_URL:', API_BASE_URL);
    console.error('Response preview:', htmlText.substring(0, 200));
    throw new Error(`Backend API not accessible at ${url}. The server returned HTML instead of JSON. Please check your API configuration.`);
  }

  let data = null;
  try {
    const responseText = await response.text();
    if (responseText) {
      data = JSON.parse(responseText);
    }
  } catch (jsonError) {
    // If JSON parsing fails, get the text to show in error
    const errorText = await clonedResponse.text();
    console.error('❌ Failed to parse response as JSON');
    console.error('URL called:', url);
    console.error('Content-Type:', contentType);
    console.error('Response:', errorText.substring(0, 500));
    
    // Check if it looks like HTML
    if (errorText.trim().toLowerCase().startsWith('<!doctype') || errorText.trim().toLowerCase().startsWith('<html')) {
      throw new Error(`Backend API not accessible at ${url}. The server returned HTML instead of JSON. Please check your API configuration.`);
    }
    
    throw new Error(`Invalid JSON response from server. Response: ${errorText.substring(0, 100)}...`);
  }

  if (!response.ok) {
    const errorMessage = (data && (data.error || data.message)) || `Server error: ${response.status} ${response.statusText}`;
    throw new Error(errorMessage);
  }

  return data && data.data !== undefined ? data.data : data;
};

// Delete product (admin only)
export const deleteProduct = async (productId) => {
  // Ensure productId is a string and not empty
  if (!productId) {
    throw new Error('Product ID is required');
  }
  
  // Convert to string and trim
  const id = String(productId).trim();
  if (!id) {
    throw new Error('Invalid product ID');
  }
  
  try {
    // Use explicit fetch to avoid minification issues
    const token = localStorage.getItem('authToken');
    const url = `${API_BASE_URL}/products/${encodeURIComponent(id)}`;
    
    // Build headers object with proper typing
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    
    const response = await fetch(url, {
      method: 'DELETE',
      headers: headers,
    });
    
    // Check for HTML response (404 page)
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const htmlText = await response.clone().text();
      console.error('❌ Received HTML instead of JSON when deleting product');
      console.error('URL called:', url);
      console.error('Response preview:', htmlText.substring(0, 200));
      throw new Error(`Backend API not accessible at ${url}. The server returned HTML instead of JSON.`);
    }
    
    // Parse JSON response
    let data = null;
    try {
      const responseText = await response.text();
      if (responseText) {
        data = JSON.parse(responseText);
      }
    } catch (jsonError) {
      // If response is empty or not JSON, check if it was successful
      if (response.ok) {
        return true;
      }
      // If not successful and not JSON, throw error with status
      throw new Error(`Failed to delete product: ${response.status} ${response.statusText}`);
    }
    
    // Handle error responses
    if (!response.ok) {
      const errorMessage = (data && (data.error || data.message)) || `Failed to delete product: ${response.status} ${response.statusText}`;
      throw new Error(errorMessage);
    }
    
    return true;
  } catch (error) {
    // Re-throw with more context if it's not already our custom error
    if (error instanceof Error && error.message) {
      console.error('Error deleting product:', error.message);
      throw error;
    }
    // If it's not an Error object, wrap it
    throw new Error(`Error deleting product: ${String(error)}`);
  }
};

// Upload product image (now handled by Cloudinary on backend)
// This function is kept for backward compatibility but images are uploaded via FormData
export const uploadProductImage = async (file) => {
  // Return a temporary URL for preview purposes
  // Actual upload happens when creating/updating product via FormData
  return URL.createObjectURL(file);
};

// Delete product image (handled by backend when product is deleted/updated)
export const deleteProductImage = async (imageUrl) => {
  // Image deletion is handled by the backend when products are updated/deleted
  return;
};


