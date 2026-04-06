// Backend API-based product service using RTK Query
import { createApi } from '@reduxjs/toolkit/query/react';
import { getProducts as fetchProducts } from '../api/products';

// Define a service using backend API
export const productApi = createApi({
  reducerPath: "productApi",
  tagTypes: ['Products'],
  baseQuery: async (args) => {
    try {
      const data = await fetchProducts();
      return { data };
    } catch (error) {
      return { error: { status: 'CUSTOM_ERROR', error: error.message } };
    }
  },
  endpoints: (builder) => ({
    getProducts: builder.query({
      queryFn: async (page = 1, pageSize = 100) => {
        const fetchStartTime = performance.now();
        console.log('[TIMER] [Home page] Fetching products from DB...');
        try {
          // Always fetch fresh from DB (forceRefresh=true for home page)
          const products = await fetchProducts(true);
          const fetchTime = performance.now() - fetchStartTime;
          console.log(`[TIMER] [Home page] API fetch completed in ${fetchTime.toFixed(2)}ms`);
          
          // Ensure products is always an array
          if (!Array.isArray(products)) {
            console.warn('[TIMER] [Home page] Products is not an array:', products);
            return { data: [] };
          }
          
          // Transform API products to match expected format - only include necessary fields
          const transformedProducts = products.map((product) => {
            // Safely handle images array
            let productImages = [];
            if (Array.isArray(product.Product_img) && product.Product_img.length > 0) {
              // Only include first image URL to reduce data size
              const firstImage = product.Product_img[0];
              const imageUrl = typeof firstImage === 'string' ? firstImage : (firstImage?.url || firstImage || '');
              if (imageUrl) {
                productImages = [{
                  url: imageUrl,
                  formats: {
                    medium: { url: imageUrl },
                    small: { url: imageUrl },
                    thumbnail: { url: imageUrl }
                  }
                }];
              }
            }
            
            return {
              id: product._id || product.id || String(product),
              attributes: {
                Product_name: product.Product_name || '',
                Product_price: product.Product_price || 0,
                Product_img: productImages,
                Product_category: product.Product_category || 'Gym',
                // Remove sizes and colors from initial load to reduce data
                Product_sizes: [],
                Product_color: [],
              }
            };
          });
          
          const totalTime = performance.now() - fetchStartTime;
          console.log(`[TIMER] [Home page] ✅ Total fetch completed in ${totalTime.toFixed(2)}ms (${transformedProducts.length} products from DB)`);
          
          return { data: transformedProducts };
        } catch (error) {
          const totalTime = performance.now() - fetchStartTime;
          console.error(`[TIMER] [Home page] ❌ Fetch failed after ${totalTime.toFixed(2)}ms:`, error);
          return { error: { status: 'CUSTOM_ERROR', error: error.message } };
        }
      },
      providesTags: ['Products'],
      // Enable refetching to get fresh data
      refetchOnFocus: true,
      refetchOnReconnect: true,
      // Keep data in cache for very short time for instant updates
      keepUnusedDataFor: 0, // No cache - always fetch fresh data
    }),
  }),
});

// Export hooks for usage in functional components
export const { useGetProductsQuery, useLazyGetProductsQuery } = productApi;

// Export invalidation function for manual cache invalidation
// This properly creates an action that can be dispatched
export const invalidateProducts = () => productApi.util.invalidateTags(['Products']);