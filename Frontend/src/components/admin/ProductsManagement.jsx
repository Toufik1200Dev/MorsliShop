import { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { invalidateProducts } from '../../Redux/product';
import {
  Box,
  Paper,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Card,
  CardContent,
  InputAdornment,
  Checkbox,
  Pagination,
  Stack,
  Menu,
  ListItemText,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  TrendingUp as TrendingUpIcon,
  Inventory as InventoryIcon,
  AddShoppingCart as NewProductsIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import { SketchPicker } from 'react-color';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} from '../../api/products';

const PRODUCT_SIZES = [
  'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL', '6XL',
  '150cm', '155cm', '160cm', '165cm', '170cm', '175cm', '180cm', '185cm', '190cm'
];
const PRODUCT_COLORS = [
  'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet',
  'Black', 'White', 'Gray', 'Brown', 'Pink'
];

const ProductsManagement = () => {
  const dispatch = useDispatch();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  
  // Use refs to prevent race conditions (refs update immediately, state is async)
  const submittingRef = useRef(false);
  const deletingRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [filterDialogOpen, setFilterDialogOpen] = useState(false);
  const [sortMenuAnchor, setSortMenuAnchor] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, nameAsc, nameDesc, priceAsc, priceDesc
  const [filters, setFilters] = useState({
    category: 'all',
    minPrice: '',
    maxPrice: '',
    minStock: '',
    maxStock: '',
  });

  // Form state
  const [formData, setFormData] = useState({
    Product_name: '',
    Product_desctiption: '',
    Product_price: '',
    Product_category: '',
    Product_subcategory: '',
    Product_sizes: [],
    Product_color: [],
    delivery_type: 'standard',
    delivery_price: '',
    bulk_prices: {
      qty_2: '',
      qty_3: '',
      qty_4: '',
      qty_5: '',
    },
    custom_sizes: '',
    newCategory: '',
    newSubcategory: '',
  });
  const [productImages, setProductImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedColorIndex, setSelectedColorIndex] = useState(-1);
  const [customColor, setCustomColor] = useState({ hex: '#ff0000', rgb: { r: 255, g: 0, b: 0, a: 1 } });

  // Helper function to capitalize text (title case - first letter of each word)
  const capitalizeText = (text) => {
    if (!text || typeof text !== 'string') return text;
    return text
      .split(' ')
      .map(word => {
        if (word.length === 0) return word;
        // Capitalize first letter, lowercase the rest
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ')
      .trim();
  };

  // Extract unique categories and subcategories from products (normalized to avoid duplicates)
  const getUniqueCategories = () => {
    const categoryMap = new Map(); // key: lowercase category, value: original category
    const subcategoryMap = new Map(); // key: lowercase subcategory, value: original subcategory
    const categorySubcategoryMap = new Map(); // key: lowercase category, value: Set of subcategories

    products.forEach(product => {
      if (!product.Product_category) return;
      
      const parts = product.Product_category.split(' > ');
      const category = parts[0]?.trim();
      const subcategory = parts[1]?.trim();

      if (category) {
        const categoryLower = category.toLowerCase();
        // Store the first occurrence with proper capitalization
        if (!categoryMap.has(categoryLower)) {
          categoryMap.set(categoryLower, category);
        }
      }

      if (subcategory) {
        const subcategoryLower = subcategory.toLowerCase();
        // Store the first occurrence with proper capitalization
        if (!subcategoryMap.has(subcategoryLower)) {
          subcategoryMap.set(subcategoryLower, subcategory);
        }
        
        // Map subcategory to its category
        if (category) {
          const categoryLower = category.toLowerCase();
          if (!categorySubcategoryMap.has(categoryLower)) {
            categorySubcategoryMap.set(categoryLower, new Set());
          }
          categorySubcategoryMap.get(categoryLower).add(subcategory);
        }
      }
    });

    return {
      categories: Array.from(categoryMap.values()).sort(),
      subcategories: Array.from(subcategoryMap.values()).sort(),
      categorySubcategoryMap: categorySubcategoryMap
    };
  };

  const uniqueCategoriesData = getUniqueCategories();

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, products, filters, sortBy]);

  const filterProducts = () => {
    let filtered = [...products];
    
    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.Product_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.Product_category && product.Product_category.toLowerCase().includes(searchQuery.toLowerCase())) ||
        product.Product_price?.toString().includes(searchQuery)
      );
    }
    
    // Apply category filter
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(product => {
        if (!product.Product_category) return false;
        // Check if category matches (handles both "Category" and "Category > Subcategory" formats)
        const categoryParts = product.Product_category.split(' > ');
        return categoryParts[0]?.toLowerCase() === filters.category.toLowerCase();
      });
    }
    
    // Apply price filters
    if (filters.minPrice) {
      const minPrice = parseFloat(filters.minPrice);
      if (!isNaN(minPrice)) {
        filtered = filtered.filter(product => (product.Product_price || 0) >= minPrice);
      }
    }
    if (filters.maxPrice) {
      const maxPrice = parseFloat(filters.maxPrice);
      if (!isNaN(maxPrice)) {
        filtered = filtered.filter(product => (product.Product_price || 0) <= maxPrice);
      }
    }
    
    // Apply stock filters
    if (filters.minStock) {
      const minStock = parseInt(filters.minStock);
      if (!isNaN(minStock)) {
        filtered = filtered.filter(product => (product.stock || 0) >= minStock);
      }
    }
    if (filters.maxStock) {
      const maxStock = parseInt(filters.maxStock);
      if (!isNaN(maxStock)) {
        filtered = filtered.filter(product => (product.stock || 0) <= maxStock);
      }
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          const dateA = a.createdAt || a.updatedAt || '';
          const dateB = b.createdAt || b.updatedAt || '';
          const dateAVal = dateA ? new Date(dateA).getTime() : 0;
          const dateBVal = dateB ? new Date(dateB).getTime() : 0;
          return dateBVal - dateAVal;
        case 'oldest':
          const dateA2 = a.createdAt || a.updatedAt || '';
          const dateB2 = b.createdAt || b.updatedAt || '';
          const dateA2Val = dateA2 ? new Date(dateA2).getTime() : 0;
          const dateB2Val = dateB2 ? new Date(dateB2).getTime() : 0;
          return dateA2Val - dateB2Val;
        case 'nameAsc':
          return (a.Product_name || '').localeCompare(b.Product_name || '');
        case 'nameDesc':
          return (b.Product_name || '').localeCompare(a.Product_name || '');
        case 'priceAsc':
          return (a.Product_price || 0) - (b.Product_price || 0);
        case 'priceDesc':
          return (b.Product_price || 0) - (a.Product_price || 0);
        default:
          return 0;
      }
    });
    
    setFilteredProducts(filtered);
    setPage(1); // Reset to first page when filtering
  };

  const loadProducts = async (forceRefresh = false) => {
    const loadStartTime = performance.now();
    console.log(`[TIMER] Loading products from DB (forceRefresh: ${forceRefresh})...`);
    
    try {
      // Only show loading spinner if we don't have products yet (initial load)
      if (products.length === 0 || forceRefresh) {
        setLoading(true);
      }
      setError('');
      
      // If force refresh, clear existing products first to show only DB data
      if (forceRefresh) {
        setProducts([]);
        setFilteredProducts([]);
      }
      
      // Reduced timeout to 10 seconds (was 30s - too long)
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout: La connexion au serveur a pris trop de temps')), 10000)
      );
      
      const fetchStartTime = performance.now();
      const data = await Promise.race([
        getProducts(forceRefresh),
        timeoutPromise
      ]);
      const fetchTime = performance.now() - fetchStartTime;
      console.log(`[TIMER] Database fetch completed in ${fetchTime.toFixed(2)}ms`);
      
      // Ensure data is always an array and normalize IDs
      // Also filter out any products without valid IDs (deleted products)
      const processStartTime = performance.now();
      const productsArray = Array.isArray(data) 
        ? data
            .filter(product => {
              // Filter out null, undefined, or products without valid IDs
              if (!product) return false;
              const hasId = product.id || product._id;
              return !!hasId;
            })
            .map(product => ({
              ...product,
              id: String(product.id || product._id || ''),
            }))
        : [];
      const processTime = performance.now() - processStartTime;
      console.log(`[TIMER] Data processing completed in ${processTime.toFixed(2)}ms (${productsArray.length} products)`);
      
      // Always set products from DB (no optimistic updates - only show DB data)
      setProducts(productsArray);
      setFilteredProducts(productsArray);
      
      const totalTime = performance.now() - loadStartTime;
      console.log(`[TIMER] ✅ Total loadProducts completed in ${totalTime.toFixed(2)}ms`);
    } catch (err) {
      const totalTime = performance.now() - loadStartTime;
      const errorMessage = err.message || 'Erreur inconnue';
      console.error(`[TIMER] ❌ Load products failed after ${totalTime.toFixed(2)}ms:`, err);
      setError('Échec du chargement des produits: ' + errorMessage);
      // On error, only clear if it's a critical error
      if (err.message?.includes('Timeout') || products.length === 0) {
        setProducts([]);
        setFilteredProducts([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const currentPageProducts = getCurrentPageProducts();
      setSelectedProducts(currentPageProducts.map(p => String(p.id || p._id || '')));
    } else {
      setSelectedProducts([]);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const getCurrentPageProducts = () => {
    const startIndex = (page - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredProducts.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);

  const handleOpenDialog = async (product = null) => {
    if (product) {
      // Fetch full product details if description is missing (list view excludes it)
      let fullProduct = product;
      if (!product.Product_desctiption && (product.id || product._id)) {
        try {
          const productId = product.id || product._id;
          const fullProductData = await getProduct(productId, false);
          if (fullProductData) {
            fullProduct = fullProductData;
          }
        } catch (err) {
          console.error('Error fetching full product details:', err);
          // Continue with the product data we have
        }
      }

      setEditingProduct(fullProduct);
      // Parse category and subcategory from Product_category and capitalize them
      const categoryParts = (fullProduct.Product_category || '').split(' > ');
      const category = categoryParts[0] || '';
      const subcategory = categoryParts[1] || '';
      setFormData({
        Product_name: fullProduct.Product_name || '',
        Product_desctiption: fullProduct.Product_desctiption || '',
        Product_price: fullProduct.Product_price?.toString() || '',
        Product_category: capitalizeText(category),
        Product_subcategory: capitalizeText(subcategory),
        Product_sizes: fullProduct.Product_sizes || [],
        Product_color: fullProduct.Product_color || [],
        delivery_type: fullProduct.delivery_type || 'standard',
        delivery_price: fullProduct.delivery_price?.toString() || '',
        bulk_prices: fullProduct.bulk_prices ? {
          qty_2: fullProduct.bulk_prices.qty_2?.toString() || '',
          qty_3: fullProduct.bulk_prices.qty_3?.toString() || '',
          qty_4: fullProduct.bulk_prices.qty_4?.toString() || '',
          qty_5: fullProduct.bulk_prices.qty_5?.toString() || '',
        } : {
          qty_2: '',
          qty_3: '',
          qty_4: '',
          qty_5: '',
        },
        custom_sizes: fullProduct.custom_sizes || '',
      });
      // Ensure Product_img is an array and normalize URLs
      const normalizedImages = Array.isArray(fullProduct.Product_img) 
        ? fullProduct.Product_img.map(img => {
            // If it's already a string URL, use it
            if (typeof img === 'string') return img;
            // If it's an object, extract the URL
            return img?.url || img?.secure_url || img?.formats?.medium?.url || String(img || '');
          }).filter(img => img) // Filter out empty strings
        : [];
      setProductImages(normalizedImages);
      setNewImages([]);
    } else {
      setEditingProduct(null);
      setFormData({
        Product_name: '',
        Product_desctiption: '',
        Product_price: '',
        Product_category: '',
        Product_subcategory: '',
        Product_sizes: [],
        Product_color: [],
        delivery_type: 'standard',
        delivery_price: '',
        bulk_prices: {
          qty_2: '',
          qty_3: '',
          qty_4: '',
          qty_5: '',
        },
        custom_sizes: '',
        newCategory: '',
        newSubcategory: '',
      });
      setProductImages([]);
      setNewImages([]);
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProduct(null);
    setProductImages([]);
    setNewImages([]);
    setColorPickerOpen(false);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (event) => {
    const files = Array.from(event.target.files);
    setNewImages((prev) => [...prev, ...files]);
  };

  const handleRemoveImage = (index, isNew = false) => {
    if (isNew) {
      setNewImages((prev) => prev.filter((_, i) => i !== index));
    } else {
      setProductImages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleSizeToggle = (size) => {
    setFormData((prev) => ({
      ...prev,
      Product_sizes: prev.Product_sizes.includes(size)
        ? prev.Product_sizes.filter((s) => s !== size)
        : [...prev.Product_sizes, size],
    }));
  };

  const handleColorToggle = (color) => {
    setFormData((prev) => ({
      ...prev,
      Product_color: prev.Product_color.includes(color)
        ? prev.Product_color.filter((c) => c !== color)
        : [...prev.Product_color, color],
    }));
  };

  const handleAddCustomColor = () => {
    if (customColor && customColor.rgb) {
      const rgbaColor = `rgba(${customColor.rgb.r}, ${customColor.rgb.g}, ${customColor.rgb.b}, ${customColor.rgb.a || 1})`;
      if (!formData.Product_color.includes(rgbaColor)) {
        setFormData((prev) => ({
          ...prev,
          Product_color: [...prev.Product_color, rgbaColor],
        }));
      }
    }
    setColorPickerOpen(false);
  };

  const handleSubmit = async () => {
    // Prevent multiple simultaneous submissions using ref (immediate check)
    if (submittingRef.current || submitting) {
      return;
    }

    try {
      setError('');
      setSuccess('');

      // Validate required fields
      if (!formData.Product_name || !formData.Product_price) {
        setError('Veuillez remplir tous les champs requis (Nom et Prix)');
        return;
      }

      if (productImages.length + newImages.length === 0) {
        setError('Veuillez ajouter au moins une image');
        return;
      }

      // Validate category
      if (!formData.Product_category || formData.Product_category.trim() === '') {
        setError('Veuillez entrer une catégorie');
        return;
      }

      // Validate delivery price only for personnalisé delivery
      if (formData.delivery_type === 'personnalisé' && !formData.delivery_price) {
        setError('Veuillez entrer un prix supplémentaire pour la livraison personnalisée');
        return;
      }

      // Process custom sizes - split by comma and add to Product_sizes
      let finalSizes = [...formData.Product_sizes];
      if (formData.custom_sizes && formData.custom_sizes.trim()) {
        const customSizesArray = formData.custom_sizes
          .split(',')
          .map(s => s.trim())
          .filter(s => s.length > 0);
        finalSizes = [...finalSizes, ...customSizesArray];
      }

      // Set both ref and state immediately to prevent race conditions
      submittingRef.current = true;
      setSubmitting(true);

      // Start performance timer
      const startTime = performance.now();
      console.log(`[TIMER] Starting ${editingProduct ? 'update' : 'create'} product operation...`);

      let createdProduct = null;
      
      try {
        // Capitalize category and subcategory before saving
        const capitalizedCategory = capitalizeText(formData.Product_category);
        const capitalizedSubcategory = formData.Product_subcategory 
          ? capitalizeText(formData.Product_subcategory)
          : '';
        
        // Prepare product data with processed sizes and combined category
        const fullCategory = capitalizedSubcategory
          ? `${capitalizedCategory} > ${capitalizedSubcategory}`
          : capitalizedCategory;
        
        const productData = {
          ...formData,
          Product_category: fullCategory,
          Product_sizes: finalSizes,
          delivery_type: formData.delivery_type,
          // For standard: delivery_price is not used (uses delivery-pricing.js)
          // For personnalisé: delivery_price is the extra amount added to wilaya prices
          // For gratuite: no delivery price
          delivery_price: formData.delivery_type === 'personnalisé'
            ? (parseFloat(formData.delivery_price) || 0)
            : (formData.delivery_type === 'gratuite' ? 0 : null),
          bulk_prices: {
            qty_2: formData.bulk_prices.qty_2 && formData.bulk_prices.qty_2.trim() !== '' 
              ? parseFloat(formData.bulk_prices.qty_2) || null 
              : null,
            qty_3: formData.bulk_prices.qty_3 && formData.bulk_prices.qty_3.trim() !== '' 
              ? parseFloat(formData.bulk_prices.qty_3) || null 
              : null,
            qty_4: formData.bulk_prices.qty_4 && formData.bulk_prices.qty_4.trim() !== '' 
              ? parseFloat(formData.bulk_prices.qty_4) || null 
              : null,
            qty_5: formData.bulk_prices.qty_5 && formData.bulk_prices.qty_5.trim() !== '' 
              ? parseFloat(formData.bulk_prices.qty_5) || null 
              : null,
          },
        };
        // Remove Product_subcategory from data sent to backend
        delete productData.Product_subcategory;

        if (editingProduct) {
          // Update existing product - separate existing URLs and new File objects
          const updateStartTime = performance.now();
          createdProduct = await updateProduct(editingProduct.id, {
            ...productData,
            existingImages: productImages.filter(img => typeof img === 'string'), // Only URLs
            newImages: newImages, // Only File objects
            removedImages: [], // Track removed images if needed
          });
          const updateTime = performance.now() - updateStartTime;
          console.log(`[TIMER] Backend update completed in ${updateTime.toFixed(2)}ms`);
          setSuccess('Produit mis à jour avec succès!');
        } else {
          // Create new product - only send File objects (newImages)
          const createStartTime = performance.now();
          createdProduct = await createProduct({
            ...productData,
            images: newImages, // Only File objects for new products
          });
          const createTime = performance.now() - createStartTime;
          console.log(`[TIMER] Backend create completed in ${createTime.toFixed(2)}ms`);
          setSuccess('Produit créé avec succès!');
        }
        
        if (!createdProduct) {
          throw new Error('Product creation/update returned no data');
        }
        
        // Small delay to ensure backend has fully processed the creation
        const delayStartTime = performance.now();
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log(`[TIMER] Backend processing delay: ${(performance.now() - delayStartTime).toFixed(2)}ms`);
        
        // Clear products list to show only DB data (no optimistic updates)
        setProducts([]);
        setFilteredProducts([]);
        
        // Wait for products to refresh from DB (only show DB data)
        const refreshStartTime = performance.now();
        await loadProducts(true);
        const refreshTime = performance.now() - refreshStartTime;
        console.log(`[TIMER] Product list refresh from DB completed in ${refreshTime.toFixed(2)}ms`);
        
        // Then invalidate Redux cache for instant home page update
        const cacheStartTime = performance.now();
        dispatch(invalidateProducts());
        console.log(`[TIMER] Cache invalidation completed in ${(performance.now() - cacheStartTime).toFixed(2)}ms`);
        
        const totalTime = performance.now() - startTime;
        console.log(`[TIMER] ✅ Total ${editingProduct ? 'update' : 'create'} operation completed in ${totalTime.toFixed(2)}ms`);
        
        handleCloseDialog();
        
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        const totalTime = performance.now() - startTime;
        console.error(`[TIMER] ❌ ${editingProduct ? 'Update' : 'Create'} operation failed after ${totalTime.toFixed(2)}ms:`, err);
        throw err; // Re-throw to be caught by outer catch
      }
    } catch (err) {
      console.error('Submit error:', err);
      setError('Erreur lors de la sauvegarde: ' + (err.message || 'Erreur inconnue'));
      // Don't close dialog on error - let user see the error and retry
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (product) => {
    setDeletingProduct(product);
  };

  const handleConfirmDelete = async () => {
    // Prevent multiple simultaneous deletions using ref (immediate check)
    if (deletingRef.current || deleting) {
      return;
    }

    try {
      setError('');
      setSuccess('');
      
      // Use _id if id doesn't exist (MongoDB format)
      const productId = deletingProduct?.id || deletingProduct?._id;
      if (!productId) {
        throw new Error('Product ID is missing');
      }
      
      // Convert to string to ensure consistency
      const idString = String(productId).trim();
      if (!idString) {
        throw new Error('Invalid product ID');
      }
      
      // Set both ref and state immediately to prevent race conditions
      deletingRef.current = true;
      setDeleting(true);
      
      // Start performance timer
      const startTime = performance.now();
      console.log(`[TIMER] Starting delete product operation for ID: ${idString}...`);
      
      // DON'T use optimistic updates - only show data from DB
      // Clear products list to show loading state while fetching fresh data
      setProducts([]);
      setFilteredProducts([]);
      
      try {
        // Actually delete from backend - wait for it to complete
        const deleteStartTime = performance.now();
        const deleteResult = await deleteProduct(idString);
        const deleteTime = performance.now() - deleteStartTime;
        console.log(`[TIMER] Backend delete completed in ${deleteTime.toFixed(2)}ms`);
        
        if (!deleteResult) {
          throw new Error('Delete operation returned false');
        }
        
        // Small delay to ensure backend has fully processed the deletion
        const delayStartTime = performance.now();
        await new Promise(resolve => setTimeout(resolve, 500));
        console.log(`[TIMER] Backend processing delay: ${(performance.now() - delayStartTime).toFixed(2)}ms`);
        
        // Wait for products to refresh from DB (only show DB data, no optimistic updates)
        const refreshStartTime = performance.now();
        await loadProducts(true);
        const refreshTime = performance.now() - refreshStartTime;
        console.log(`[TIMER] Product list refresh from DB completed in ${refreshTime.toFixed(2)}ms`);
        
        // Then invalidate Redux cache for instant home page update
        const cacheStartTime = performance.now();
        dispatch(invalidateProducts());
        console.log(`[TIMER] Cache invalidation completed in ${(performance.now() - cacheStartTime).toFixed(2)}ms`);
        
        const totalTime = performance.now() - startTime;
        console.log(`[TIMER] ✅ Total delete operation completed in ${totalTime.toFixed(2)}ms`);
        
        setSuccess('Product deleted successfully!');
        setDeletingProduct(null);
        
        setTimeout(() => setSuccess(''), 3000);
      } catch (deleteErr) {
        // Extract error message safely
        const errorMessage = deleteErr?.message || String(deleteErr) || 'Unknown error';
        const totalTime = performance.now() - startTime;
        console.error(`[TIMER] ❌ Delete operation failed after ${totalTime.toFixed(2)}ms:`, deleteErr);
        
        // Reload products from DB to show actual state (no optimistic updates)
        await loadProducts(true);
        
        // If product not found, it might already be deleted - that's OK
        if (errorMessage.toLowerCase().includes('not found') || errorMessage.includes('404')) {
          setSuccess('Product was already deleted');
        } else {
          // Real error - show it
          setError('Failed to delete product: ' + errorMessage);
        }
        
        setDeletingProduct(null);
      } finally {
        deletingRef.current = false;
        setDeleting(false);
      }
    } catch (err) {
      // Outer catch for any unexpected errors
      const errorMessage = err?.message || String(err) || 'Unknown error occurred';
      console.error('[TIMER] ❌ Unexpected delete error:', err);
      setError('Failed to delete product: ' + errorMessage);
      // Reload products from DB to show actual state
      await loadProducts(true);
      setDeletingProduct(null);
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  if (loading && products.length === 0 && !error) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '50vh', gap: 2 }}>
        <CircularProgress sx={{ color: '#000000' }} />
        <Typography variant="body2" sx={{ color: '#666666' }}>
          Chargement des produits...
        </Typography>
      </Box>
    );
  }

  // Calculate statistics
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.Product_category && p.Product_category !== 'all').length;
  const newProductsThisMonth = products.filter(p => {
    if (!p.createdAt) return false;
    try {
      const createdDate = p.createdAt?.toDate ? p.createdAt.toDate() : (p.createdAt instanceof Date ? p.createdAt : new Date(p.createdAt));
      const now = new Date();
      return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear();
    } catch {
      return false;
    }
  }).length;

  return (
    <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Statistics Cards */}
      <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: { xs: 3, sm: 4 } }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ 
            width: '100%',
            borderRadius: 2, 
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            height: '100%',
          }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: { xs: 2, sm: 0 } }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Total Produits
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', mb: 0.5, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                    {totalProducts}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6b7280', fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                    +{newProductsThisMonth} ce mois
                  </Typography>
                </Box>
                <Box sx={{ 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }, 
                  borderRadius: 2, 
                  background: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <InventoryIcon sx={{ color: '#fff', fontSize: { xs: 24, sm: 28 } }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ 
            width: '100%',
            borderRadius: 2, 
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            height: '100%',
          }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: { xs: 2, sm: 0 } }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Produits Actifs
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', mb: 0.5, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                    {activeProducts}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6b7280', fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                    Disponibles
                  </Typography>
                </Box>
                <Box sx={{ 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }, 
                  borderRadius: 2, 
                  background: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <TrendingUpIcon sx={{ color: '#fff', fontSize: { xs: 24, sm: 28 } }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ 
            width: '100%',
            borderRadius: 2, 
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            height: '100%',
          }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: { xs: 2, sm: 0 } }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Nouveaux Produits
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#111827', mb: 0.5, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                    {newProductsThisMonth}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6b7280', fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                    Ce mois-ci
                  </Typography>
                </Box>
                <Box sx={{ 
                  width: { xs: 48, sm: 56 }, 
                  height: { xs: 48, sm: 56 }, 
                  borderRadius: 2, 
                  background: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <NewProductsIcon sx={{ color: '#fff', fontSize: { xs: 24, sm: 28 } }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Title and Actions */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ mb: 2 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            sx={{ 
              fontWeight: 900,
              color: '#000000',
              mb: 0.5,
              fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.2rem' },
              wordBreak: 'break-word',
            }}
          >
            Mes Produits
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              color: '#666666', 
              letterSpacing: 0.5,
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
            }}
          >
            Gérez vos produits ({filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''})
          </Typography>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: { xs: 'stretch', sm: 'flex-end' }, 
          mb: 3,
        }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{
              background: '#000000',
              color: '#ffffff',
              fontWeight: 600,
              px: { xs: 2, sm: 3 },
              py: 1,
              borderRadius: 2,
              textTransform: 'none',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
              width: { xs: '100%', sm: 'auto' },
              fontSize: { xs: '0.875rem', sm: '1rem' },
              '&:hover': {
                background: '#333333',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Ajouter un Produit
          </Button>
        </Box>
      </Box>

      {/* Search and Filters */}
      <Box sx={{ 
        display: 'flex', 
        gap: { xs: 1, sm: 2 }, 
        mb: 3, 
        flexWrap: 'wrap',
        flexDirection: { xs: 'column', sm: 'row' },
      }}>
        <TextField
          placeholder="Rechercher un produit"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{
            flex: 1,
            minWidth: { xs: '100%', sm: 250 },
            width: { xs: '100%', sm: 'auto' },
            '& .MuiOutlinedInput-root': {
              backgroundColor: '#ffffff',
              borderRadius: 2,
              color: '#000000',
              '& fieldset': {
                borderColor: '#e0e0e0',
              },
              '&:hover fieldset': {
                borderColor: '#000000',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#000000',
              },
            },
            '& .MuiInputBase-input': {
              color: '#000000',
              '&::placeholder': {
                color: '#999999',
                opacity: 1,
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#000000' }} />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="outlined"
          startIcon={<FilterIcon />}
          onClick={() => setFilterDialogOpen(true)}
          sx={{
            borderColor: filters.category !== 'all' || filters.minPrice || filters.maxPrice || filters.minStock || filters.maxStock
              ? '#000000'
              : '#e0e0e0',
            color: '#000000',
            textTransform: 'none',
            borderRadius: 2,
            px: 2,
            backgroundColor: filters.category !== 'all' || filters.minPrice || filters.maxPrice || filters.minStock || filters.maxStock
              ? '#f5f5f5'
              : 'transparent',
            '&:hover': {
              borderColor: '#000000',
              backgroundColor: '#f5f5f5',
            },
          }}
        >
          Filtres
          {(filters.category !== 'all' || filters.minPrice || filters.maxPrice || filters.minStock || filters.maxStock) && (
            <Chip
              label="Actif"
              size="small"
              sx={{
                ml: 1,
                height: 20,
                fontSize: '0.7rem',
                backgroundColor: '#000000',
                color: '#ffffff',
                fontWeight: 700,
              }}
            />
          )}
        </Button>
        <Button
          variant="outlined"
          onClick={(e) => setSortMenuAnchor(e.currentTarget)}
          sx={{
            borderColor: sortBy !== 'newest'
              ? '#000000'
              : '#e0e0e0',
            color: '#000000',
            textTransform: 'none',
            borderRadius: 2,
            px: 2,
            backgroundColor: sortBy !== 'newest'
              ? '#f5f5f5'
              : 'transparent',
            '&:hover': {
              borderColor: '#000000',
              backgroundColor: '#f5f5f5',
            },
          }}
        >
          Trier par
        </Button>
      </Box>

      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 2,
            borderRadius: 2,
            '& .MuiAlert-icon': {
              color: '#ef4444',
            },
          }} 
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert 
          severity="success" 
          sx={{ 
            mb: 2,
            borderRadius: 2,
            '& .MuiAlert-icon': {
              color: '#10b981',
            },
          }} 
          onClose={() => setSuccess('')}
        >
          {success}
        </Alert>
      )}

      <TableContainer 
        component={Paper} 
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: '100%',
          borderRadius: 3,
          border: '2px solid #000000',
          overflowX: 'auto',
          overflowY: 'hidden',
          background: '#ffffff',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          WebkitOverflowScrolling: 'touch',
          '&::-webkit-scrollbar': {
            height: 8,
          },
          '&::-webkit-scrollbar-track': {
            background: '#f5f5f5',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#000000',
            borderRadius: 4,
            '&:hover': {
              background: '#333333',
            },
          },
        }}
      >
        <Table sx={{ minWidth: { xs: 800, sm: 1000 } }}>
          <TableHead>
            <TableRow sx={{ 
              background: '#f5f5f5',
              borderBottom: '2px solid #000000',
            }}>
              <TableCell padding="checkbox" sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                py: { xs: 2, sm: 2.5 },
              }}>
                <Checkbox
                  indeterminate={selectedProducts.length > 0 && selectedProducts.length < getCurrentPageProducts().length}
                  checked={getCurrentPageProducts().length > 0 && selectedProducts.length === getCurrentPageProducts().length}
                  onChange={handleSelectAll}
                  sx={{ color: '#666666', '&.Mui-checked': { color: '#000000' } }}
                />
              </TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 70, sm: 100 },
              }}>Image</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 150, sm: 200 },
              }}>Nom du Produit</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 100, sm: 120 },
              }}>Prix</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', md: 'table-cell' },
                minWidth: 120,
              }}>Catégorie</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', lg: 'table-cell' },
                minWidth: 120,
              }}>Tailles</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', lg: 'table-cell' },
                minWidth: 120,
              }}>Couleurs</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', sm: 'table-cell' },
                minWidth: 80,
              }}>Stock</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: '0.95rem',
              }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {getCurrentPageProducts().length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" sx={{ color: '#666666' }}>
                    {searchQuery ? 'Aucun produit trouvé pour votre recherche' : 'Aucun produit trouvé. Ajoutez votre premier produit!'}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              getCurrentPageProducts().map((product, rowIdx) => (
                <TableRow 
                  key={String(product.id || product._id || `product-${rowIdx}`)} 
                  hover
                  selected={selectedProducts.includes(String(product.id || product._id || ''))}
                  sx={{
                    borderBottom: '1px solid #e0e0e0',
                    backgroundColor: '#ffffff',
                    '&:hover': {
                      backgroundColor: '#f5f5f5',
                    },
                    '&.Mui-selected': {
                      backgroundColor: '#e0e0e0',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedProducts.includes(String(product.id || product._id || ''))}
                      onChange={() => handleSelectProduct(String(product.id || product._id || ''))}
                      sx={{ color: '#666666', '&.Mui-checked': { color: '#000000' } }}
                    />
                  </TableCell>
                  <TableCell sx={{ minWidth: { xs: 70, sm: 100 } }}>
                    <Box
                      sx={{
                        width: { xs: 50, sm: 70 },
                        height: { xs: 50, sm: 70 },
                        borderRadius: 2,
                        overflow: 'hidden',
                        border: '2px solid #e0e0e0',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#f3f4f6',
                        position: 'relative',
                      }}
                    >
                      {(() => {
                        const imageUrl = product.Product_img?.[0];
                        const imageSrc = typeof imageUrl === 'string' 
                          ? imageUrl 
                          : (imageUrl?.url || imageUrl || null);
                        
                        return imageSrc ? (
                          <Box
                            component="img"
                            src={imageSrc}
                            alt={product.Product_name || 'Product image'}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.style.display = 'none';
                            }}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <InventoryIcon sx={{ fontSize: 28, color: '#9ca3af' }} />
                        );
                      })()}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ 
                    fontWeight: 600, 
                    color: '#000000',
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    minWidth: { xs: 150, sm: 200 },
                  }}>
                    {product.Product_name}
                  </TableCell>
                  <TableCell sx={{ 
                    fontWeight: 700, 
                    color: '#000000',
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    minWidth: { xs: 100, sm: 120 },
                  }}>
                    {product.Product_price?.toLocaleString()} DZD
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', md: 'table-cell' },
                  }}>
                    <Chip 
                      label={product.Product_category} 
                      size="small" 
                      sx={{
                        background: '#f5f5f5',
                        color: '#000000',
                        fontWeight: 700,
                        border: '1px solid #e0e0e0',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ 
                    color: '#666666', 
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    display: { xs: 'none', lg: 'table-cell' },
                  }}>
                    {product.Product_sizes?.slice(0, 3).join(', ')}
                    {product.Product_sizes?.length > 3 && '...'}
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', lg: 'table-cell' },
                  }}>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {product.Product_color?.slice(0, 3).map((color, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            backgroundColor: color,
                            border: '2px solid #e0e0e0',
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                          }}
                        />
                      ))}
                      {product.Product_color?.length > 3 && '...'}
                    </Box>
                  </TableCell>
                  <TableCell sx={{ 
                    display: { xs: 'none', sm: 'table-cell' },
                    color: '#666666',
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  }}>
                    {product.stock || 0}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      onClick={() => handleOpenDialog(product)}
                      size="small"
                      sx={{
                        color: '#000000',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 212, 255, 0.15)',
                          transform: 'scale(1.15)',
                          boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
                        },
                        transition: 'all 0.3s ease',
                        mr: 0.5,
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDeleteClick(product)}
                      size="small"
                      sx={{
                        color: '#ef4444',
                        '&:hover': {
                          backgroundColor: 'rgba(239, 68, 68, 0.15)',
                          transform: 'scale(1.15)',
                          boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
          <Stack spacing={2}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(event, value) => setPage(value)}
              color="primary"
              shape="rounded"
              showFirstButton
              showLastButton
            />
          </Stack>
        </Box>
      )}

      {/* Add/Edit Product Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={submitting ? undefined : handleCloseDialog}
        maxWidth="md"
        fullWidth
        disableEnforceFocus
        PaperProps={{
          sx: {
            m: { xs: 1, sm: 2 },
            maxHeight: { xs: '95vh', sm: '90vh' },
            overflow: 'auto',
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }
        }}
      >
        <DialogTitle
          sx={{
            background: '#1e293b',
            color: '#ffffff',
            fontWeight: 700,
            py: 2.5,
            px: 3,
            borderBottom: '2px solid #334155',
          }}
        >
          <Typography sx={{ 
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '1.25rem',
          }}>
            {editingProduct ? 'Modifier le Produit' : 'Ajouter un Produit'}
          </Typography>
          <IconButton
            onClick={submitting ? undefined : handleCloseDialog}
            disabled={submitting}
            sx={{ 
              position: 'absolute', 
              right: 12, 
              top: 12,
              color: submitting ? '#9ca3af' : '#94a3b8',
              '&:hover': {
                backgroundColor: submitting ? 'transparent' : 'rgba(239, 68, 68, 0.2)',
                color: submitting ? '#9ca3af' : '#ef4444',
              },
              '&.Mui-disabled': {
                color: '#9ca3af',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3, backgroundColor: '#ffffff', borderColor: '#e5e7eb', maxHeight: '80vh', overflowY: 'auto' }}>
          {/* Basic Information Section */}
          <Accordion defaultExpanded sx={{ mb: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 700, color: '#3b82f6' }}>Informations de Base</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nom du Produit *"
                    value={formData.Product_name}
                    onChange={(e) => handleInputChange('Product_name', e.target.value)}
                    required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f9fafb',
                    borderRadius: 2,
                    color: '#111827',
                    '& fieldset': {
                      borderColor: '#e5e7eb',
                      borderWidth: 1,
                    },
                    '&:hover fieldset': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                      borderWidth: 2,
                      boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#6b7280',
                    '&.Mui-focused': {
                      color: '#3b82f6',
                      fontWeight: 700,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: '#111827',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.Product_desctiption || ''}
                onChange={(e) => handleInputChange('Product_desctiption', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f9fafb',
                    borderRadius: 2,
                    color: '#111827',
                    '& fieldset': {
                      borderColor: '#e5e7eb',
                      borderWidth: 1,
                    },
                    '&:hover fieldset': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                      borderWidth: 2,
                      boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#6b7280',
                    '&.Mui-focused': {
                      color: '#3b82f6',
                      fontWeight: 700,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: '#111827',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Prix *"
                type="number"
                value={formData.Product_price}
                onChange={(e) => handleInputChange('Product_price', e.target.value)}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f9fafb',
                    borderRadius: 2,
                    color: '#111827',
                    '& fieldset': {
                      borderColor: '#e5e7eb',
                      borderWidth: 1,
                    },
                    '&:hover fieldset': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                      borderWidth: 2,
                      boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#6b7280',
                    '&.Mui-focused': {
                      color: '#3b82f6',
                      fontWeight: 700,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: '#111827',
                  },
                }}
                InputProps={{
                  endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontWeight: 700 }}>DZD</Typography>,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Type de Livraison *"
                value={formData.delivery_type}
                onChange={(e) => handleInputChange('delivery_type', e.target.value)}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f9fafb',
                    borderRadius: 2,
                    color: '#111827',
                    '& fieldset': {
                      borderColor: '#e5e7eb',
                      borderWidth: 1,
                    },
                    '&:hover fieldset': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                      borderWidth: 2,
                      boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#6b7280',
                    '&.Mui-focused': {
                      color: '#3b82f6',
                      fontWeight: 700,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: '#111827',
                  },
                }}
              >
                <MenuItem value="standard">Standard</MenuItem>
                <MenuItem value="gratuite">Gratuite</MenuItem>
                <MenuItem value="personnalisé">Personnalisé</MenuItem>
              </TextField>
            </Grid>
            {formData.delivery_type === 'personnalisé' && (
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Prix Supplémentaire (Personnalisé) *"
                  type="number"
                  value={formData.delivery_price}
                  onChange={(e) => handleInputChange('delivery_price', e.target.value)}
                  required
                  helperText="Ce prix sera ajouté aux prix de base selon la wilaya"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f9fafb',
                      borderRadius: 2,
                      color: '#111827',
                      '& fieldset': {
                        borderColor: '#e5e7eb',
                        borderWidth: 1,
                      },
                      '&:hover fieldset': {
                        borderColor: '#3b82f6',
                        boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#3b82f6',
                        borderWidth: 2,
                        boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                      },
                    },
                    '& .MuiInputLabel-root': {
                      color: '#6b7280',
                      '&.Mui-focused': {
                        color: '#3b82f6',
                        fontWeight: 700,
                      },
                    },
                    '& .MuiInputBase-input': {
                      color: '#111827',
                    },
                  }}
                  InputProps={{
                    endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontWeight: 700 }}>DZD</Typography>,
                  }}
                />
              </Grid>
            )}
              </Grid>
            </AccordionDetails>
          </Accordion>

          {/* Category & Pricing Section */}
          <Accordion defaultExpanded sx={{ mb: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 700, color: '#3b82f6' }}>Catégorie & Prix</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Catégorie *"
                    value={formData.Product_category}
                    onChange={(e) => {
                      const selectedCategory = e.target.value;
                      const capitalizedCategory = selectedCategory === '__new__' || selectedCategory === '' 
                        ? selectedCategory 
                        : capitalizeText(selectedCategory);
                      handleInputChange('Product_category', capitalizedCategory);
                      handleInputChange('Product_subcategory', '');
                    }}
                    required
                    SelectProps={{ native: false }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': { borderColor: '#e5e7eb', borderWidth: 1 },
                        '&:hover fieldset': { borderColor: '#3b82f6', boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)' },
                        '&.Mui-focused fieldset': { borderColor: '#3b82f6', borderWidth: 2, boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)' },
                      },
                      '& .MuiInputLabel-root': { color: '#6b7280', '&.Mui-focused': { color: '#3b82f6', fontWeight: 700 } },
                      '& .MuiInputBase-input': { color: '#111827' },
                    }}
                  >
                    <MenuItem value=""><em>Sélectionner une catégorie</em></MenuItem>
                    {uniqueCategoriesData.categories.map((category) => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                    <MenuItem value="__new__"><em>+ Ajouter une nouvelle catégorie</em></MenuItem>
                  </TextField>
                  {formData.Product_category === '__new__' && (
                    <TextField
                      fullWidth
                      label="Nouvelle Catégorie *"
                      value={formData.newCategory || ''}
                      onChange={(e) => {
                        const newCat = e.target.value;
                        const capitalizedCat = capitalizeText(newCat);
                        setFormData(prev => ({ ...prev, newCategory: capitalizedCat }));
                        if (newCat) handleInputChange('Product_category', capitalizedCat);
                      }}
                      sx={{ mt: 1 }}
                      placeholder="Ex: Football, Sport de Combat, Gym"
                    />
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Sous-catégorie (Optionnel)"
                    value={formData.Product_subcategory}
                    onChange={(e) => {
                      const selectedSubcategory = e.target.value;
                      const capitalizedSubcategory = selectedSubcategory === '__new__' || selectedSubcategory === ''
                        ? selectedSubcategory
                        : capitalizeText(selectedSubcategory);
                      handleInputChange('Product_subcategory', capitalizedSubcategory);
                    }}
                    disabled={!formData.Product_category || formData.Product_category === '__new__'}
                    SelectProps={{ native: false }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': { borderColor: '#e5e7eb', borderWidth: 1 },
                        '&:hover fieldset': { borderColor: '#3b82f6', boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)' },
                        '&.Mui-focused fieldset': { borderColor: '#3b82f6', borderWidth: 2, boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)' },
                      },
                      '& .MuiInputLabel-root': { color: '#6b7280', '&.Mui-focused': { color: '#3b82f6', fontWeight: 700 } },
                      '& .MuiInputBase-input': { color: '#111827' },
                    }}
                  >
                    <MenuItem value=""><em>Aucune sous-catégorie</em></MenuItem>
                    {formData.Product_category && uniqueCategoriesData.categorySubcategoryMap.has(formData.Product_category.toLowerCase()) && 
                      Array.from(uniqueCategoriesData.categorySubcategoryMap.get(formData.Product_category.toLowerCase())).sort().map((subcategory) => (
                        <MenuItem key={subcategory} value={subcategory}>{subcategory}</MenuItem>
                      ))
                    }
                    <MenuItem value="__new__"><em>+ Ajouter une nouvelle sous-catégorie</em></MenuItem>
                  </TextField>
                  {formData.Product_subcategory === '__new__' && (
                    <TextField
                      fullWidth
                      label="Nouvelle Sous-catégorie *"
                      value={formData.newSubcategory || ''}
                      onChange={(e) => {
                        const newSub = e.target.value;
                        const capitalizedSub = capitalizeText(newSub);
                        setFormData(prev => ({ ...prev, newSubcategory: capitalizedSub }));
                        if (newSub) handleInputChange('Product_subcategory', capitalizedSub);
                      }}
                      sx={{ mt: 1 }}
                      placeholder="Ex: Chaussures, Maillots, Équipements"
                    />
                  )}
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="subtitle2" gutterBottom sx={{ color: '#3b82f6', fontWeight: 700, mb: 1.5, fontSize: '1rem' }}>
                    Offres (Optionnel)
                  </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Prix pour 2"
                    type="number"
                    value={formData.bulk_prices.qty_2}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bulk_prices: { ...prev.bulk_prices, qty_2: e.target.value }
                    }))}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                          borderWidth: 1,
                        },
                      },
                    }}
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontSize: '0.75rem' }}>DZD</Typography>,
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Prix pour 3"
                    type="number"
                    value={formData.bulk_prices.qty_3}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bulk_prices: { ...prev.bulk_prices, qty_3: e.target.value }
                    }))}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                          borderWidth: 1,
                        },
                      },
                    }}
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontSize: '0.75rem' }}>DZD</Typography>,
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Prix pour 4"
                    type="number"
                    value={formData.bulk_prices.qty_4}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bulk_prices: { ...prev.bulk_prices, qty_4: e.target.value }
                    }))}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                          borderWidth: 1,
                        },
                      },
                    }}
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontSize: '0.75rem' }}>DZD</Typography>,
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Prix pour 5"
                    type="number"
                    value={formData.bulk_prices.qty_5}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bulk_prices: { ...prev.bulk_prices, qty_5: e.target.value }
                    }))}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f9fafb',
                        borderRadius: 2,
                        color: '#111827',
                        '& fieldset': {
                          borderColor: '#e5e7eb',
                          borderWidth: 1,
                        },
                      },
                    }}
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1, color: '#666666', fontSize: '0.75rem' }}>DZD</Typography>,
                    }}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Typography 
                variant="subtitle2" 
                gutterBottom
                sx={{ 
                  color: '#3b82f6',
                  fontWeight: 700,
                  mb: 1.5,
                  fontSize: '1rem',
                }}
              >
                Images du Produit *
              </Typography>
              <Box sx={{ mb: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="image-upload"
                  multiple
                  type="file"
                  onChange={handleImageUpload}
                />
                <label htmlFor="image-upload">
                  <Button 
                    variant="outlined" 
                    component="span"
                    sx={{
                      borderColor: 'rgba(59, 130, 246, 0.4)',
                      color: '#3b82f6',
                      fontWeight: 600,
                      px: 3,
                      py: 1,
                      borderRadius: 2,
                      '&:hover': {
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
                      },
                    }}
                  >
                    Ajouter des Images
                  </Button>
                </label>
              </Box>
              {(productImages.length > 0 || newImages.length > 0) && (
                <ImageList cols={3} gap={8} sx={{ maxHeight: 300 }}>
                  {productImages.map((img, idx) => {
                    // Extract URL string from image (handle both string URLs and objects)
                    const imageUrl = typeof img === 'string' 
                      ? img 
                      : (img?.url || img?.secure_url || img?.formats?.medium?.url || '');
                    
                    if (!imageUrl) return null;
                    
                    return (
                      <ImageListItem 
                      key={`existing-${String(idx)}`}
                      sx={{
                        borderRadius: 2,
                        overflow: 'hidden',
                        border: '2px solid #e5e7eb',
                        '&:hover': {
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <img src={imageUrl} alt={`Product ${idx}`} loading="lazy" />
                      <ImageListItemBar
                        title={`Image ${idx + 1}`}
                        subtitle={`Position ${idx + 1}`}
                        sx={{
                          background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 70%, transparent 100%)',
                        }}
                        actionIcon={
                          <IconButton
                            sx={{ 
                              color: '#fff',
                              '&:hover': {
                                color: '#fff',
                                backgroundColor: 'rgba(239, 68, 68, 0.9)',
                              },
                            }}
                            onClick={() => handleRemoveImage(idx, false)}
                          >
                            <CloseIcon />
                          </IconButton>
                        }
                      />
                    </ImageListItem>
                    );
                  })}
                  {newImages.map((img, idx) => {
                    // Ensure img is a File/Blob object before creating object URL
                    if (!(img instanceof File || img instanceof Blob)) {
                      console.warn('Invalid image file:', img);
                      return null;
                    }
                    
                    const objectUrl = URL.createObjectURL(img);
                    
                    return (
                      <ImageListItem 
                        key={`new-${String(idx)}`}
                        sx={{
                          borderRadius: 2,
                          overflow: 'hidden',
                          border: '2px solid #e5e7eb',
                          '&:hover': {
                            borderColor: '#3b82f6',
                            boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <img src={objectUrl} alt={`New ${idx}`} loading="lazy" />
                        <ImageListItemBar
                          title={`Image ${productImages.length + idx + 1}`}
                          subtitle={`Position ${productImages.length + idx + 1}`}
                          sx={{
                            background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.4) 70%, transparent 100%)',
                          }}
                          actionIcon={
                            <IconButton
                              sx={{ 
                                color: '#fff',
                                '&:hover': {
                                  color: '#fff',
                                  backgroundColor: 'rgba(239, 68, 68, 0.9)',
                                },
                              }}
                              onClick={() => handleRemoveImage(idx, true)}
                            >
                              <CloseIcon />
                            </IconButton>
                          }
                        />
                      </ImageListItem>
                    );
                  })}
                </ImageList>
              )}
            </Grid>
            <Grid item xs={12}>
              <Typography 
                variant="subtitle2" 
                gutterBottom
                sx={{ 
                  color: '#3b82f6',
                  fontWeight: 700,
                  mb: 1.5,
                  fontSize: '1rem',
                }}
              >
                Tailles Disponibles
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {PRODUCT_SIZES.map((size) => (
                  <Chip
                    key={size}
                    label={size}
                    onClick={() => handleSizeToggle(size)}
                    sx={{
                      ...(formData.Product_sizes.includes(size) ? {
                        background: '#3b82f6',
                        color: '#fff',
                        border: '1px solid #3b82f6',
                        fontWeight: 700,
                        boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                        '&:hover': {
                          background: '#2563eb',
                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                        },
                      } : {
                        border: '1px solid #e5e7eb',
                        color: '#6b7280',
                        backgroundColor: '#f9fafb',
                        '&:hover': {
                          borderColor: '#3b82f6',
                          backgroundColor: '#eff6ff',
                          color: '#3b82f6',
                        },
                      }),
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  />
                ))}
              </Box>
              <TextField
                fullWidth
                label="Tailles Personnalisées (séparées par des virgules)"
                value={formData.custom_sizes}
                onChange={(e) => handleInputChange('custom_sizes', e.target.value)}
                placeholder="Ex: 28, 30, 32, 34"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f9fafb',
                    borderRadius: 2,
                    color: '#111827',
                    '& fieldset': {
                      borderColor: '#e5e7eb',
                      borderWidth: 1,
                    },
                    '&:hover fieldset': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 15px rgba(59, 130, 246, 0.2)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#3b82f6',
                      borderWidth: 2,
                      boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#6b7280',
                    '&.Mui-focused': {
                      color: '#3b82f6',
                      fontWeight: 700,
                    },
                  },
                  '& .MuiInputBase-input': {
                    color: '#111827',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography 
                variant="subtitle2" 
                gutterBottom
                sx={{ 
                  color: '#3b82f6',
                  fontWeight: 700,
                  mb: 1.5,
                  fontSize: '1rem',
                }}
              >
                Couleurs Disponibles
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {PRODUCT_COLORS.map((color) => (
                  <Chip
                    key={color}
                    label={color}
                    onClick={() => handleColorToggle(color)}
                    sx={{
                      ...(formData.Product_color.includes(color) ? {
                        background: '#3b82f6',
                        color: '#fff',
                        border: '1px solid #3b82f6',
                        fontWeight: 700,
                        boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                        '&:hover': {
                          background: '#2563eb',
                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                        },
                      } : {
                        border: '1px solid #e5e7eb',
                        color: '#6b7280',
                        backgroundColor: '#f9fafb',
                        '&:hover': {
                          borderColor: '#3b82f6',
                          backgroundColor: '#eff6ff',
                          color: '#3b82f6',
                        },
                      }),
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                    }}
                  />
                ))}
                <Button
                  variant="outlined"
                  onClick={() => setColorPickerOpen(true)}
                  sx={{ 
                    minWidth: 120,
                    borderColor: 'rgba(59, 130, 246, 0.4)',
                    color: '#3b82f6',
                    fontWeight: 600,
                    '&:hover': {
                      borderColor: '#3b82f6',
                      backgroundColor: 'rgba(59, 130, 246, 0.1)',
                      boxShadow: '0 0 20px rgba(59, 130, 246, 0.3)',
                    },
                  }}
                >
                  Couleur RGBA
                </Button>
              </Box>
              {formData.Product_color.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1 }}>
                  {formData.Product_color.map((color, idx) => (
                    <Box
                      key={String(color || idx)}
                      sx={{
                        width: 45,
                        height: 45,
                        borderRadius: 2,
                        backgroundColor: color,
                        border: '2px solid #3b82f6',
                        cursor: 'pointer',
                        position: 'relative',
                        boxShadow: '0 4px 15px rgba(59, 130, 246, 0.2)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.1)',
                          borderColor: '#3b82f6',
                          boxShadow: '0 0 25px rgba(59, 130, 246, 0.5)',
                        },
                      }}
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          Product_color: prev.Product_color.filter((_, i) => i !== idx),
                        }));
                      }}
                    >
                      <CloseIcon
                        sx={{
                          position: 'absolute',
                          top: -10,
                          right: -10,
                          fontSize: 20,
                          color: '#fff',
                          backgroundColor: '#ef4444',
                          borderRadius: '50%',
                          width: 24,
                          height: 24,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
                          '&:hover': {
                            backgroundColor: '#ef4444',
                            transform: 'scale(1.1)',
                          },
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              )}
            </Grid>
              </Grid>
            </AccordionDetails>
          </Accordion>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
          <Button 
            onClick={handleCloseDialog}
            sx={{
              color: '#6b7280',
              fontWeight: 600,
              px: 3,
              py: 1,
              '&:hover': {
                backgroundColor: '#f3f4f6',
                color: '#374151',
              },
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={submitting}
            sx={{
              background: submitting ? '#9ca3af' : '#3b82f6',
              color: '#fff',
              fontWeight: 600,
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: submitting ? 'none' : '0 2px 8px rgba(59, 130, 246, 0.3)',
              '&:hover': {
                background: submitting ? '#9ca3af' : '#2563eb',
                boxShadow: submitting ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.4)',
                transform: submitting ? 'none' : 'translateY(-2px)',
              },
              '&.Mui-disabled': {
                background: '#9ca3af',
                color: '#fff',
              },
            }}
          >
            {submitting ? (
              <>
                <CircularProgress size={16} sx={{ mr: 1, color: '#fff' }} />
                {editingProduct ? 'Modification...' : 'Ajout...'}
              </>
            ) : (
              editingProduct ? 'Modifier' : 'Ajouter'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Color Picker Dialog */}
      <Dialog 
        open={colorPickerOpen} 
        onClose={() => setColorPickerOpen(false)}
        disableEnforceFocus
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
            background: '#f5f5f5',
            border: '1px solid #e5e7eb',
          },
        }}
      >
        <DialogTitle
          sx={{
            background: '#1e293b',
            color: '#ffffff',
            fontWeight: 700,
            py: 2.5,
            px: 3,
            borderBottom: '2px solid #334155',
          }}
        >
          <Typography sx={{ 
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '1.25rem',
          }}>
            Choisir une Couleur RGBA
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#ffffff' }}>
          <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
            <SketchPicker
              color={customColor.hex || customColor}
              onChange={(color) => setCustomColor(color)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
          <Button 
            onClick={() => setColorPickerOpen(false)}
            sx={{
              color: '#6b7280',
              fontWeight: 600,
              px: 3,
              py: 1,
              '&:hover': {
                backgroundColor: '#f3f4f6',
                color: '#374151',
              },
            }}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleAddCustomColor} 
            variant="contained"
            sx={{
              background: '#3b82f6',
              color: '#fff',
              fontWeight: 600,
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
              '&:hover': {
                background: '#2563eb',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Ajouter
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={Boolean(deletingProduct)} 
        onClose={() => setDeletingProduct(null)}
        disableEnforceFocus
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(239, 68, 68, 0.2)',
            background: 'rgba(17, 17, 17, 0.98)',
            border: '1px solid #e5e7eb',
          },
        }}
      >
        <DialogTitle
          sx={{
            background: '#1e293b',
            color: '#ffffff',
            fontWeight: 700,
            py: 2.5,
            px: 3,
            borderBottom: '2px solid #334155',
          }}
        >
          <Typography sx={{ 
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '1.25rem',
          }}>
            Confirmer la Suppression
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#ffffff' }}>
          <Typography sx={{ color: '#374151', fontSize: '1rem' }}>
            Êtes-vous sûr de vouloir supprimer <strong style={{ color: '#3b82f6' }}>"{deletingProduct?.Product_name}"</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #e5e7eb', backgroundColor: '#ffffff' }}>
          <Button 
            onClick={() => setDeletingProduct(null)}
            sx={{
              color: '#6b7280',
              fontWeight: 600,
              px: 3,
              py: 1,
              '&:hover': {
                backgroundColor: '#f3f4f6',
                color: '#374151',
              },
            }}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleConfirmDelete} 
            variant="contained"
            disabled={deleting}
            sx={{
              background: deleting ? '#9ca3af' : '#ef4444',
              color: '#fff',
              fontWeight: 600,
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: deleting ? 'none' : '0 2px 8px rgba(239, 68, 68, 0.3)',
              '&:hover': {
                background: deleting ? '#9ca3af' : '#dc2626',
                boxShadow: deleting ? 'none' : '0 4px 12px rgba(239, 68, 68, 0.4)',
                transform: deleting ? 'none' : 'translateY(-2px)',
              },
              '&.Mui-disabled': {
                background: '#9ca3af',
                color: '#fff',
              },
            }}
          >
            {deleting ? (
              <>
                <CircularProgress size={16} sx={{ mr: 1, color: '#fff' }} />
                Suppression...
              </>
            ) : (
              'Supprimer'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog
        open={filterDialogOpen}
        onClose={() => setFilterDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: 'rgba(17, 17, 17, 0.98)',
            border: '1px solid rgba(0, 212, 255, 0.3)',
          }
        }}
      >
        <DialogTitle sx={{ color: '#000000', fontWeight: 700, borderBottom: '2px solid #000000' }}>
          Filtrer les Produits
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            {/* Category Filter */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Catégorie"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: 'rgba(17, 17, 17, 0.8)',
                    color: '#ffffff',
                    '& fieldset': {
                      borderColor: 'rgba(0, 212, 255, 0.3)',
                    },
                    '&:hover fieldset': {
                      borderColor: 'rgba(0, 212, 255, 0.5)',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#00d4ff',
                    },
                  },
                  '& .MuiInputLabel-root': {
                    color: '#94a3b8',
                    '&.Mui-focused': {
                      color: '#000000',
                    },
                  },
                }}
              >
                <MenuItem value="all">Toutes les catégories</MenuItem>
                <MenuItem value="Football">Football</MenuItem>
                <MenuItem value="Sport de Combat">Sport de Combat</MenuItem>
                <MenuItem value="Gym">Gym</MenuItem>
              </TextField>
            </Grid>

            {/* Price Filters */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ color: '#00d4ff', mb: 1, fontWeight: 600 }}>
                Prix (DZD)
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Prix minimum"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    placeholder="0"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'rgba(17, 17, 17, 0.8)',
                        color: '#ffffff',
                        '& fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#00d4ff',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#94a3b8',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Prix maximum"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    placeholder="1000000"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'rgba(17, 17, 17, 0.8)',
                        color: '#ffffff',
                        '& fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#00d4ff',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#94a3b8',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Grid>

            {/* Stock Filters */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ color: '#00d4ff', mb: 1, fontWeight: 600 }}>
                Stock
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Stock minimum"
                    value={filters.minStock}
                    onChange={(e) => setFilters({ ...filters, minStock: e.target.value })}
                    placeholder="0"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'rgba(17, 17, 17, 0.8)',
                        color: '#ffffff',
                        '& fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#00d4ff',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#94a3b8',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Stock maximum"
                    value={filters.maxStock}
                    onChange={(e) => setFilters({ ...filters, maxStock: e.target.value })}
                    placeholder="1000"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: 'rgba(17, 17, 17, 0.8)',
                        color: '#ffffff',
                        '& fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.3)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'rgba(0, 212, 255, 0.5)',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#00d4ff',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#94a3b8',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(0, 212, 255, 0.2)' }}>
          <Button
            onClick={() => {
              setFilters({
                category: 'all',
                minPrice: '',
                maxPrice: '',
                minStock: '',
                maxStock: '',
              });
            }}
            sx={{ color: '#94a3b8' }}
          >
            Réinitialiser
          </Button>
          <Button
            onClick={() => setFilterDialogOpen(false)}
            variant="contained"
            sx={{
              background: '#00d4ff',
              color: '#000',
              '&:hover': {
                background: '#00b8d4',
              },
            }}
          >
            Appliquer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sort Menu */}
      <Menu
        anchorEl={sortMenuAnchor}
        open={Boolean(sortMenuAnchor)}
        onClose={() => setSortMenuAnchor(null)}
        PaperProps={{
          sx: {
            backgroundColor: 'rgba(17, 17, 17, 0.98)',
            border: '1px solid rgba(0, 212, 255, 0.3)',
            borderRadius: 2,
            minWidth: 200,
          }
        }}
      >
        <MenuItem
          onClick={() => {
            setSortBy('newest');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'newest'}
          sx={{
            color: sortBy === 'newest' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Plus récent" />
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSortBy('oldest');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'oldest'}
          sx={{
            color: sortBy === 'oldest' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Plus ancien" />
        </MenuItem>
        <Divider sx={{ borderColor: 'rgba(0, 212, 255, 0.2)' }} />
        <MenuItem
          onClick={() => {
            setSortBy('nameAsc');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'nameAsc'}
          sx={{
            color: sortBy === 'nameAsc' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Nom (A-Z)" />
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSortBy('nameDesc');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'nameDesc'}
          sx={{
            color: sortBy === 'nameDesc' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Nom (Z-A)" />
        </MenuItem>
        <Divider sx={{ borderColor: 'rgba(0, 212, 255, 0.2)' }} />
        <MenuItem
          onClick={() => {
            setSortBy('priceAsc');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'priceAsc'}
          sx={{
            color: sortBy === 'priceAsc' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Prix (Croissant)" />
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSortBy('priceDesc');
            setSortMenuAnchor(null);
          }}
          selected={sortBy === 'priceDesc'}
          sx={{
            color: sortBy === 'priceDesc' ? '#00d4ff' : '#ffffff',
            '&:hover': {
              backgroundColor: 'rgba(0, 212, 255, 0.1)',
            },
            '&.Mui-selected': {
              backgroundColor: 'rgba(0, 212, 255, 0.2)',
            },
          }}
        >
          <ListItemText primary="Prix (Décroissant)" />
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default ProductsManagement;

