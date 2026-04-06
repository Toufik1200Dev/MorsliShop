import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Base path for assets - use absolute paths from root
  base: '/',
  plugins: [
    react({
      jsxRuntime: 'automatic',
    }),
  ],
  server: {
    port: 3000,
    host: true,
  },
  build: {
    // Maximum optimization for production
    minify: 'esbuild', // Fast and efficient
    target: 'es2020', // More modern target for better compatibility
    cssCodeSplit: true,
    sourcemap: false, // Disable sourcemaps to reduce size
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Simplified chunking: Put ALL React and React-dependent code together
          // This ensures React is always available before MUI tries to use hooks
          if (id.includes('node_modules')) {
            // Everything that needs React goes in one chunk
            if (
              id.includes('react') ||
              id.includes('@mui') ||
              id.includes('@emotion') ||
              id.includes('@reduxjs/toolkit') ||
              id.includes('react-router') ||
              id.includes('react-redux') ||
              id.includes('react-color') ||
              id.includes('use-sync-external-store') ||
              id.includes('scheduler')
            ) {
              return 'vendor-react';
            }
            // Everything else
            return 'vendor-other';
          }
        },
        // Optimize chunk names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },
    // Reduce chunk size warnings
    chunkSizeWarningLimit: 1000,
    // Optimize asset handling
    assetsInlineLimit: 4096, // Inline small assets (< 4KB)
    reportCompressedSize: false, // Faster builds
    // Ensure proper chunk loading order
    commonjsOptions: {
      include: [/node_modules/],
      transformMixedEsModules: true,
    },
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'prop-types',
      '@mui/material',
      '@mui/icons-material',
      '@emotion/react',
      '@emotion/styled',
    ],
    exclude: [],
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
      },
      // Handle CommonJS modules
      mainFields: ['module', 'main'],
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom', 'prop-types', '@emotion/react', '@emotion/styled'],
    alias: {
      // Ensure React is always resolved to the same instance
      'react': 'react',
      'react-dom': 'react-dom',
    },
  },
})