import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Container, 
  Typography, 
  Button, 
  Stack, 
  TextField, 
  MenuItem, 
  FormControlLabel, 
  Radio, 
  RadioGroup,
  IconButton,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Paper,
  Divider,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import { 
  NavigateBefore, 
  NavigateNext, 
  CheckCircle,
  ArrowBack,
} from '@mui/icons-material';
import { wilayas } from '../../data/algeria-localities.js';
import { deliveryPricing } from '../../data/delivery-pricing';
import { useLanguage } from '../../LanguageContext';
import { getProduct } from '../../api/products';
import { createOrder as createOrderRecord } from '../../api/orders';
import { trackViewContent, trackInitiateCheckout, trackPurchase } from '../../utils/metaPixel';

function ProductDetailsPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { t, currentLanguage } = useLanguage();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedOffer, setSelectedOffer] = useState(null); // null = regular price, 'qty_2', 'qty_3', etc.
  const [offerMultiplier, setOfferMultiplier] = useState(1); // Multiplier for selected offer (e.g., 2x means 2 × offer quantity)
  const [successOpen, setSuccessOpen] = useState(false);
  // Array of items: each item has {size, color}
  const [items, setItems] = useState([{ size: '', color: '' }]);
  
  // Order form state
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    wilayaId: '',
    baladiya: '',
    address: '',
  });
  const [deliveryType, setDeliveryType] = useState('bureau');
  const [submitting, setSubmitting] = useState(false);

  const loadProduct = async () => {
    try {
      setLoading(true);
      // Track view when loading product
      const productData = await getProduct(productId, true);
      if (productData) {
        setProduct(productData);
        // Track ViewContent event for Meta Pixel
        trackViewContent(productData);
        // Initialize items array with default selections
        const defaultSize = productData.Product_sizes?.length > 0 ? productData.Product_sizes[0] : '';
        const defaultColor = productData.Product_color?.length > 0 ? productData.Product_color[0] : '';
        setItems([{ size: defaultSize, color: defaultColor }]);
      } else {
        setError('Product not found');
      }
    } catch (err) {
      setError('Failed to load product: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // All hooks MUST be called before any conditional returns
  useEffect(() => {
    // Scroll to top immediately when component mounts or productId changes
    window.scrollTo(0, 0);
    // Also use smooth scroll as fallback
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // Additional effect to handle hash removal and scroll on mount
  useEffect(() => {
    // Remove any hash from URL that might cause scrolling
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    // Ensure we're at the top
    window.scrollTo(0, 0);
  }, []);

  // Calculate total quantity based on offer and multiplier
  const getTotalQuantity = () => {
    if (!product) return quantity;
    if (selectedOffer) {
      const bulkPrices = product.bulk_prices || {};
      const offer = bulkPrices[selectedOffer];
      if (offer) {
        // Find the offer quantity (2, 3, 4, or 5)
        const offerQty = selectedOffer === 'qty_2' ? 2 :
                        selectedOffer === 'qty_3' ? 3 :
                        selectedOffer === 'qty_4' ? 4 : 5;
        return offerQty * offerMultiplier;
      }
    }
    return quantity;
  };

  // Update items array when quantity changes
  useEffect(() => {
    // Always run this hook, but only update if product exists
    if (!product) return;
    
    const totalQty = getTotalQuantity();
    const defaultSize = product.Product_sizes?.length > 0 ? product.Product_sizes[0] : '';
    const defaultColor = product.Product_color?.length > 0 ? product.Product_color[0] : '';
    
    setItems(prevItems => {
      if (totalQty > prevItems.length) {
        // Add new items with default values
        const newItems = Array.from({ length: totalQty - prevItems.length }, () => ({
          size: defaultSize,
          color: defaultColor,
        }));
        return [...prevItems, ...newItems];
      } else if (totalQty < prevItems.length) {
        // Remove excess items
        return prevItems.slice(0, totalQty);
      }
      return prevItems;
    });
  }, [quantity, selectedOffer, offerMultiplier, product]);

  // Handle offer selection
  const handleSelectOffer = (offerKey) => {
    setSelectedOffer(offerKey);
    setOfferMultiplier(1); // Reset multiplier when selecting a new offer
  };

  // Handle regular quantity selection (no offer)
  const handleSelectRegular = (qty) => {
    setSelectedOffer(null);
    setOfferMultiplier(1);
    setQuantity(qty);
  };

  if (loading) {
    return (
      <Box sx={{ 
        background: '#ffffff',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <CircularProgress sx={{ color: '#000000' }} size={60} />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Box sx={{ 
        background: 'linear-gradient(135deg, #000000 0%, #0a0a0a 50%, #111111 100%)',
        minHeight: '100vh',
        pt: { xs: 10, sm: 12 },
      }}>
        <Container sx={{ py: 8, textAlign: 'center' }}>
          <Alert 
            severity="error"
            sx={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#ef4444',
              mb: 3,
            }}
          >
            {error || 'Product not found'}
          </Alert>
          <Button 
            onClick={() => navigate('/')}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #00b8d4 100%)',
              color: '#000',
              fontWeight: 700,
              px: 4,
              py: 1.5,
              borderRadius: 2,
              '&:hover': {
                background: 'linear-gradient(135deg, #00b8d4 0%, #00a8cc 100%)',
              },
            }}
          >
            Retour à l'accueil
          </Button>
        </Container>
      </Box>
    );
  }

  // Define these after conditional returns but before they're used
  const images = product?.Product_img || [];
  const hasSizes = product?.Product_sizes && product.Product_sizes.length > 0;
  const hasColors = product?.Product_color && product.Product_color.length > 0;

  // Update item size/color
  const updateItem = (index, field, value) => {
    setItems(prev => prev.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    ));
  };

  const nextImage = () => {
    if (images.length > 0) {
      setSelectedImage((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = () => {
    if (images.length > 0) {
      setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    
    if (!form.fullName || !form.phone || !form.wilayaId) {
      alert('Veuillez remplir tous les champs requis');
      return;
    }

    setSubmitting(true);
    try {
      const wilayaObj = wilayas.find(w => w.id === parseInt(form.wilayaId, 10));
      const wilayaName = wilayaObj ? wilayaObj.name : '';
      
      // Calculate item total based on selected offer and multiplier
      const bulkPrices = product.bulk_prices || {};
      const totalQty = getTotalQuantity();
      let calculatedItemTotal = parseFloat(product.Product_price || 0) * quantity;
      let unitPrice = parseFloat(product.Product_price || 0);
      
      // If an offer is selected, use that price multiplied by the multiplier
      if (selectedOffer && bulkPrices[selectedOffer]) {
        const offerPrice = parseFloat(bulkPrices[selectedOffer]);
        calculatedItemTotal = offerPrice * offerMultiplier;
        // Calculate unit price based on the offer
        const offerQty = selectedOffer === 'qty_2' ? 2 :
                        selectedOffer === 'qty_3' ? 3 :
                        selectedOffer === 'qty_4' ? 4 : 5;
        unitPrice = offerPrice / offerQty;
      }
      
      // Create items array - one item per quantity with its own size/color
      const orderItems = items.map((item, index) => ({
        productId: product._id || product.id || productId,
        productName: product.Product_name,
        price: unitPrice,
        quantity: 1, // Each item is quantity 1
        size: hasSizes && item.size ? item.size : undefined,
        color: hasColors && item.color ? item.color : undefined,
      }));
      
      // Use the same logic as getDeliveryPrices for consistency
      const basePrice = deliveryPricing[wilayaName]?.[deliveryType] || 0;
      const productDeliveryType = product.delivery_type || 'standard';
      const productDeliveryPrice = product.delivery_price || 0;
      
      let deliveryPrice = 0;
      if (productDeliveryType === 'gratuite') {
        deliveryPrice = 0;
      } else if (productDeliveryType === 'standard') {
        // Standard: use delivery-pricing.js prices for each wilaya
        deliveryPrice = basePrice;
      } else if (productDeliveryType === 'personnalisé') {
        // Personnalisé: delivery-pricing.js prices (wilaya-based) + product.delivery_price (extra)
        deliveryPrice = basePrice + productDeliveryPrice;
      }
      
      const total = calculatedItemTotal + deliveryPrice;
      
      // Track InitiateCheckout event
      trackInitiateCheckout(total, totalQty);
      
      const orderData = {
        clientName: form.fullName,
        email: '',
        phone: form.phone,
        address: form.address || `${form.baladiya}, ${wilayaName}`,
        city: form.baladiya,
        wilaya: wilayaName,
        items: orderItems,
        total: parseFloat(total) || 0,
        subtotal: parseFloat(calculatedItemTotal) || 0,
        deliveryType: deliveryType,
        deliveryPrice: parseFloat(deliveryPrice) || 0,
        status: 'pending',
      };

      const createdOrder = await createOrderRecord(orderData);
      
      // Track Purchase event after successful order creation
      if (createdOrder && createdOrder.data) {
        trackPurchase(
          createdOrder.data._id || createdOrder.data.id,
          total,
          'DZD',
          orderItems
        );
      }
      
      setSuccessOpen(true);
      
      setForm({
        fullName: '',
        phone: '',
        wilayaId: '',
        baladiya: '',
        address: '',
      });
      setQuantity(1);
      const defaultSize = product.Product_sizes?.length > 0 ? product.Product_sizes[0] : '';
      const defaultColor = product.Product_color?.length > 0 ? product.Product_color[0] : '';
      setItems([{ size: defaultSize, color: defaultColor }]);
    } catch (err) {
      alert('Échec de la commande: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const getImageUrl = (img) => {
    if (typeof img === 'string') return img;
    return img?.url || img?.formats?.medium?.url || '/default-image.png';
  };

  const currentImage = images[selectedImage] ? getImageUrl(images[selectedImage]) : '/default-image.png';

  // Get delivery prices for selected wilaya based on product delivery type
  const getDeliveryPrices = () => {
    if (!form.wilayaId || !product) return { bureau: 0, domicile: 0 };
    
    const wilayaObj = wilayas.find(w => w.id === parseInt(form.wilayaId, 10));
    const wilayaName = wilayaObj ? wilayaObj.name : '';
    
    // Get base prices from delivery-pricing.js
    const baseBureau = deliveryPricing[wilayaName]?.bureau || 0;
    const baseDomicile = deliveryPricing[wilayaName]?.domicile || 0;
    
    // Apply product delivery type logic
    const productDeliveryType = product.delivery_type || 'standard';
    const productDeliveryPrice = product.delivery_price || 0;
    
    if (productDeliveryType === 'gratuite') {
      // Free delivery
      return { bureau: 0, domicile: 0 };
    } else if (productDeliveryType === 'standard') {
      // Standard: use delivery-pricing.js prices for each wilaya
      return {
        bureau: baseBureau,
        domicile: baseDomicile,
      };
    } else if (productDeliveryType === 'personnalisé') {
      // Personnalisé: delivery-pricing.js prices (wilaya-based) + product.delivery_price (extra)
      return {
        bureau: baseBureau + productDeliveryPrice,
        domicile: baseDomicile + productDeliveryPrice,
      };
    } else {
      // Default: use base prices
      return {
        bureau: baseBureau,
        domicile: baseDomicile,
      };
    }
  };

  const deliveryPrices = getDeliveryPrices();

  // Calculate item total based on selected offer and multiplier
  const calculateItemTotal = () => {
    if (!product) return 0;
    
    // If an offer is selected, use that price multiplied by the multiplier
    if (selectedOffer) {
      const bulkPrices = product.bulk_prices || {};
      const offerPrice = bulkPrices[selectedOffer];
      if (offerPrice) {
        return parseFloat(offerPrice) * offerMultiplier;
      }
    }
    
    // Default: regular price * quantity
    return parseFloat(product.Product_price || 0) * quantity;
  };

  // Calculate total price
  const calculateTotal = () => {
    if (!product) return 0;
    const itemTotal = calculateItemTotal();
    const deliveryPrice = deliveryPrices[deliveryType] || 0;
    return itemTotal + deliveryPrice;
  };

  const totalPrice = calculateTotal();
  const itemTotal = calculateItemTotal();

  return (
    <Box sx={{ 
      background: '#f5f5f5', 
      minHeight: '100vh', 
      color: '#000000',
      pt: { xs: 2, sm: 3 },
      pb: 8
    }}>
      <Container maxWidth="lg">
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(-1)}
          sx={{ 
            mb: { xs: 2, sm: 3, md: 4 },
            fontSize: { xs: '0.875rem', sm: '1rem' },
            px: { xs: 1.5, sm: 2 },
            py: { xs: 0.75, sm: 1 },
            color: '#666666',
            '&:hover': {
              color: '#000000',
              backgroundColor: '#f5f5f5',
            },
          }}
        >
          Retour
        </Button>

        <Grid container spacing={{ xs: 2, sm: 3, md: 4 }}>
          {/* Image Section */}
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              background: '#f5f5f5',
              border: 'none',
              borderRadius: 0,
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              position: 'relative',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 6px 24px rgba(0, 0, 0, 0.15)',
              },
            }}>
              {images.length > 1 && (
                <>
                  <IconButton
                    onClick={prevImage}
                    sx={{
                      position: 'absolute',
                      left: { xs: 8, sm: 16 },
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 2,
                      background: '#ffffff',
                      color: '#000000',
                      border: '1px solid #e0e0e0',
                      width: { xs: 32, sm: 40 },
                      height: { xs: 32, sm: 40 },
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      '&:hover': { 
                        background: '#f5f5f5',
                        borderColor: '#000000',
                      }
                    }}
                  >
                    <NavigateBefore sx={{ fontSize: { xs: 20, sm: 24 } }} />
                  </IconButton>
                  <IconButton
                    onClick={nextImage}
                    sx={{
                      position: 'absolute',
                      right: { xs: 8, sm: 16 },
                      top: '50%',
                      transform: 'translateY(-50%)',
                      zIndex: 2,
                      background: '#ffffff',
                      color: '#000000',
                      border: '1px solid #e0e0e0',
                      width: { xs: 32, sm: 40 },
                      height: { xs: 32, sm: 40 },
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      '&:hover': { 
                        background: '#f5f5f5',
                        borderColor: '#000000',
                      }
                    }}
                  >
                    <NavigateNext sx={{ fontSize: { xs: 20, sm: 24 } }} />
                  </IconButton>
                </>
              )}
              <Box
                component="img"
                src={currentImage}
                alt={product.Product_name}
                sx={{
                  width: '100%',
                  height: { xs: 400, sm: 500, md: 600 },
                  display: 'block',
                  objectFit: 'contain',
                }}
                loading="lazy"
              />
            </Card>
            {images.length > 1 && (
              <Box sx={{ 
                display: 'flex', 
                gap: { xs: 0.5, sm: 1 }, 
                p: { xs: 1, sm: 2 }, 
                justifyContent: 'center', 
                flexWrap: 'wrap',
                background: 'transparent',
                mt: { xs: 1, sm: 2 },
              }}>
                {images.map((img, idx) => (
                  <Box
                    key={idx}
                    component="img"
                    src={getImageUrl(img)}
                    alt={`${product.Product_name} ${idx + 1}`}
                    onClick={() => setSelectedImage(idx)}
                    sx={{
                      width: { xs: 50, sm: 60, md: 70 },
                      height: { xs: 50, sm: 60, md: 70 },
                      objectFit: 'cover',
                      borderRadius: 0,
                      cursor: 'pointer',
                      border: selectedImage === idx ? '2px solid #000000' : '2px solid #e0e0e0',
                      opacity: selectedImage === idx ? 1 : 0.7,
                      transition: 'all 0.3s ease',
                      '&:hover': { 
                        opacity: 1,
                        borderColor: '#000000',
                      }
                    }}
                  />
                ))}
              </Box>
            )}
          </Grid>

          {/* Product Info Section */}
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <Typography 
                variant="h3" 
                component="h1" 
                sx={{ 
                  fontWeight: 900,
                  color: '#000000',
                  fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
                }}
              >
                {product.Product_name}
              </Typography>
              
              <Box>
                {(() => {
                  // Show price based on selected offer and multiplier
                  if (selectedOffer) {
                    const bulkPrices = product.bulk_prices || {};
                    const offerPrice = bulkPrices[selectedOffer];
                    if (offerPrice) {
                      const totalOfferPrice = parseFloat(offerPrice) * offerMultiplier;
                      const totalQty = getTotalQuantity();
                      const regularTotal = parseFloat(product.Product_price || 0) * totalQty;
                      const savings = regularTotal - totalOfferPrice;
                      const discountPercent = regularTotal > 0 ? Math.round((savings / regularTotal) * 100) : 0;
                      
                      return (
                        <Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                            <Typography 
                              variant="h4" 
                              sx={{ 
                                color: '#000000', 
                                fontWeight: 900,
                                backgroundColor: '#fbbf24',
                                display: 'inline-block',
                                px: 2,
                                py: 1,
                                borderRadius: 0,
                                fontSize: { xs: '1.5rem', sm: '2rem' },
                              }}
                            >
                              {totalOfferPrice.toLocaleString()} DZD
                            </Typography>
                            {savings > 0 && (
                              <Chip
                                label={`-${discountPercent}%`}
                                sx={{
                                  backgroundColor: '#ef4444',
                                  color: '#ffffff',
                                  fontWeight: 800,
                                  fontSize: '0.875rem',
                                  px: 1.5,
                                  py: 0.5,
                                }}
                              />
                            )}
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                color: '#666666',
                                textDecoration: 'line-through',
                                fontSize: '0.9rem',
                              }}
                            >
                              {regularTotal.toLocaleString()} DZD
                            </Typography>
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                color: '#22c55e',
                                fontWeight: 700,
                                fontSize: '0.9rem',
                              }}
                            >
                              ✓ Économie: {savings.toLocaleString()} DZD
                            </Typography>
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                color: '#666666',
                                fontSize: '0.8rem',
                              }}
                            >
                              ({totalQty} pièces)
                            </Typography>
                          </Box>
                        </Box>
                      );
                    }
                  }
                  // Default: show unit price
                  return (
                    <Typography 
                      variant="h4" 
                      sx={{ 
                        color: '#000000', 
                        fontWeight: 900,
                        backgroundColor: '#fbbf24',
                        display: 'inline-block',
                        px: 2,
                        py: 1,
                        borderRadius: 0,
                        fontSize: { xs: '1.5rem', sm: '2rem' },
                      }}
                    >
                      {product.Product_price?.toLocaleString()} DZD
                    </Typography>
                  );
                })()}
              </Box>

              {/* Show Offers - Next to Product Image */}
              {(() => {
                const bulkPrices = product.bulk_prices || {};
                const offers = [];
                if (bulkPrices.qty_2 && bulkPrices.qty_2 !== null) offers.push({ key: 'qty_2', qty: 2, price: bulkPrices.qty_2 });
                if (bulkPrices.qty_3 && bulkPrices.qty_3 !== null) offers.push({ key: 'qty_3', qty: 3, price: bulkPrices.qty_3 });
                if (bulkPrices.qty_4 && bulkPrices.qty_4 !== null) offers.push({ key: 'qty_4', qty: 4, price: bulkPrices.qty_4 });
                if (bulkPrices.qty_5 && bulkPrices.qty_5 !== null) offers.push({ key: 'qty_5', qty: 5, price: bulkPrices.qty_5 });
                
                if (offers.length > 0) {
                  return (
                    <Box sx={{ mb: 3 }}>
                      <Typography 
                        variant="h5" 
                        gutterBottom 
                        sx={{ 
                          fontWeight: 800,
                          color: '#000000',
                          mb: 3,
                          fontSize: { xs: '1.25rem', sm: '1.5rem' },
                        }}
                      >
                        🎯 Offres Spéciales
                      </Typography>
                      <Grid container spacing={2}>
                        {/* Regular price option */}
                        <Grid item xs={6} sm={4} md={3}>
                          <Card
                            onClick={() => handleSelectRegular(1)}
                            sx={{
                              p: 2,
                              cursor: 'pointer',
                              border: selectedOffer === null ? '3px solid #000000' : '2px solid #e0e0e0',
                              backgroundColor: selectedOffer === null ? '#f9fafb' : '#ffffff',
                              borderRadius: 2,
                              transition: 'all 0.3s ease',
                              position: 'relative',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              minHeight: { xs: 180, sm: 200 },
                              '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: selectedOffer === null 
                                  ? '0 8px 24px rgba(0, 0, 0, 0.2)' 
                                  : '0 4px 12px rgba(0, 0, 0, 0.1)',
                                borderColor: '#000000',
                              },
                            }}
                          >
                            {selectedOffer === null && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  top: 8,
                                  right: 8,
                                  backgroundColor: '#000000',
                                  color: '#ffffff',
                                  px: 1,
                                  py: 0.5,
                                  borderRadius: 1,
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                }}
                              >
                                ACTIF
                              </Box>
                            )}
                            <Typography 
                              variant="h6" 
                              sx={{ 
                                fontWeight: 800,
                                color: '#000000',
                                mb: 1,
                                fontSize: '1rem',
                              }}
                            >
                              1 Pièce
                            </Typography>
                            <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                              <Typography 
                                variant="h5" 
                                sx={{ 
                                  fontWeight: 900,
                                  color: '#000000',
                                }}
                              >
                                {product.Product_price?.toLocaleString()} DZD
                              </Typography>
                            </Box>
                          </Card>
                        </Grid>
                        
                        {/* Offer options */}
                        {offers.map(offer => {
                          const unitPrice = parseFloat(offer.price) / offer.qty;
                          const regularTotal = parseFloat(product.Product_price || 0) * offer.qty;
                          const savings = regularTotal - parseFloat(offer.price);
                          const discountPercent = regularTotal > 0 ? Math.round((savings / regularTotal) * 100) : 0;
                          const isSelected = selectedOffer === offer.key;
                          
                          return (
                            <Grid item xs={6} sm={4} md={3} key={offer.key}>
                              <Card
                                onClick={() => handleSelectOffer(offer.key)}
                                sx={{
                                  p: 2,
                                  cursor: 'pointer',
                                  border: isSelected ? '3px solid #000000' : '2px solid #e0e0e0',
                                  backgroundColor: isSelected ? '#f9fafb' : '#ffffff',
                                  borderRadius: 2,
                                  transition: 'all 0.3s ease',
                                  position: 'relative',
                                  overflow: 'visible',
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  minHeight: { xs: 180, sm: 200 },
                                  '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: isSelected 
                                      ? '0 8px 24px rgba(0, 0, 0, 0.2)' 
                                      : '0 4px 12px rgba(0, 0, 0, 0.1)',
                                    borderColor: '#000000',
                                  },
                                }}
                              >
                                {/* Discount Badge */}
                                {savings > 0 && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: -10,
                                      right: -10,
                                      backgroundColor: '#ef4444',
                                      color: '#ffffff',
                                      px: 1.5,
                                      py: 0.5,
                                      borderRadius: '50%',
                                      fontSize: '0.75rem',
                                      fontWeight: 800,
                                      minWidth: 50,
                                      textAlign: 'center',
                                      boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)',
                                      zIndex: 1,
                                    }}
                                  >
                                    -{discountPercent}%
                                  </Box>
                                )}
                                
                                {isSelected && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      left: 8,
                                      backgroundColor: '#000000',
                                      color: '#ffffff',
                                      px: 1,
                                      py: 0.5,
                                      borderRadius: 1,
                                      fontSize: '0.7rem',
                                      fontWeight: 700,
                                    }}
                                  >
                                    ACTIF
                                  </Box>
                                )}
                                
                                <Typography 
                                  variant="h6" 
                                  sx={{ 
                                    fontWeight: 800,
                                    color: '#000000',
                                    mb: 1,
                                    fontSize: '1rem',
                                  }}
                                >
                                  {offer.qty} Pièces
                                </Typography>
                                
                                {/* Price Comparison */}
                                <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                  <Box sx={{ mb: 1 }}>
                                    <Typography 
                                      variant="h5" 
                                      sx={{ 
                                        fontWeight: 900,
                                        color: '#000000',
                                        mb: 0.5,
                                      }}
                                    >
                                      {parseFloat(offer.price).toLocaleString()} DZD
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                      <Typography 
                                        variant="body2" 
                                        sx={{ 
                                          color: '#666666',
                                          textDecoration: 'line-through',
                                          fontSize: '0.8rem',
                                        }}
                                      >
                                        {regularTotal.toLocaleString()} DZD
                                      </Typography>
                                      {savings > 0 && (
                                        <Chip
                                          label={`Économisez ${savings.toLocaleString()} DZD`}
                                          size="small"
                                          sx={{
                                            backgroundColor: '#dcfce7',
                                            color: '#166534',
                                            fontWeight: 700,
                                            fontSize: '0.65rem',
                                            height: 20,
                                          }}
                                        />
                                      )}
                                    </Box>
                                  </Box>
                                  
                                  <Box sx={{ 
                                    mt: 'auto',
                                    pt: 1.5,
                                    borderTop: '1px solid #e5e7eb',
                                  }}>
                                    <Typography 
                                      variant="caption" 
                                      sx={{ 
                                        color: '#666666',
                                        fontSize: '0.7rem',
                                        display: 'block',
                                      }}
                                    >
                                      {unitPrice.toLocaleString()} DZD / pièce
                                    </Typography>
                                    <Typography 
                                      variant="caption" 
                                      sx={{ 
                                        color: '#999999',
                                        fontSize: '0.65rem',
                                        textDecoration: 'line-through',
                                        display: 'block',
                                      }}
                                    >
                                      {parseFloat(product.Product_price || 0).toLocaleString()} DZD / pièce
                                    </Typography>
                                  </Box>
                                </Box>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                      
                      {/* Selected Offer Summary */}
                      {selectedOffer && (() => {
                        const bulkPrices = product.bulk_prices || {};
                        const offerPrice = bulkPrices[selectedOffer];
                        if (offerPrice) {
                          const offerQty = selectedOffer === 'qty_2' ? 2 :
                                          selectedOffer === 'qty_3' ? 3 :
                                          selectedOffer === 'qty_4' ? 4 : 5;
                          const totalOfferPrice = parseFloat(offerPrice) * offerMultiplier;
                          const totalQty = getTotalQuantity();
                          const regularTotalPrice = parseFloat(product.Product_price || 0) * totalQty;
                          const totalSavings = regularTotalPrice - totalOfferPrice;
                          const totalDiscountPercent = regularTotalPrice > 0 ? Math.round((totalSavings / regularTotalPrice) * 100) : 0;
                          
                          return (
                            <Box 
                              sx={{ 
                                mt: 3,
                                p: 2.5,
                                backgroundColor: '#f0fdf4',
                                border: '2px solid #22c55e',
                                borderRadius: 2,
                              }}
                            >
                              <Typography 
                                variant="h6" 
                                sx={{ 
                                  fontWeight: 800,
                                  color: '#166534',
                                  mb: 2,
                                }}
                              >
                                ✓ Offre Sélectionnée
                              </Typography>
                              <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                  <Box>
                                    <Typography 
                                      variant="body2" 
                                      sx={{ 
                                        color: '#666666',
                                        mb: 0.5,
                                      }}
                                    >
                                      Quantité totale
                                    </Typography>
                                    <Typography 
                                      variant="h6" 
                                      sx={{ 
                                        fontWeight: 800,
                                        color: '#000000',
                                      }}
                                    >
                                      {totalQty} pièces
                                    </Typography>
                                  </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <Box>
                                    <Typography 
                                      variant="body2" 
                                      sx={{ 
                                        color: '#666666',
                                        mb: 0.5,
                                      }}
                                    >
                                      Prix avec offre
                                    </Typography>
                                    <Typography 
                                      variant="h6" 
                                      sx={{ 
                                        fontWeight: 800,
                                        color: '#000000',
                                      }}
                                    >
                                      {totalOfferPrice.toLocaleString()} DZD
                                    </Typography>
                                  </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <Box>
                                    <Typography 
                                      variant="body2" 
                                      sx={{ 
                                        color: '#666666',
                                        mb: 0.5,
                                      }}
                                    >
                                      Prix sans offre
                                    </Typography>
                                    <Typography 
                                      variant="body1" 
                                      sx={{ 
                                        fontWeight: 600,
                                        color: '#999999',
                                        textDecoration: 'line-through',
                                      }}
                                    >
                                      {regularTotalPrice.toLocaleString()} DZD
                                    </Typography>
                                  </Box>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                  <Box>
                                    <Typography 
                                      variant="body2" 
                                      sx={{ 
                                        color: '#666666',
                                        mb: 0.5,
                                      }}
                                    >
                                      Économie totale
                                    </Typography>
                                    <Typography 
                                      variant="h6" 
                                      sx={{ 
                                        fontWeight: 800,
                                        color: '#22c55e',
                                      }}
                                    >
                                      -{totalSavings.toLocaleString()} DZD ({totalDiscountPercent}%)
                                    </Typography>
                                  </Box>
                                </Grid>
                              </Grid>
                            </Box>
                          );
                        }
                        return null;
                      })()}
                    </Box>
                  );
                }
                return null;
              })()}

              {product.Product_desctiption && (
                <Typography 
                  variant="body1" 
                  sx={{ 
                    color: '#666666',
                    lineHeight: 1.8,
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                  }}
                >
                  {product.Product_desctiption}
                </Typography>
              )}

              <Divider sx={{ borderColor: '#e0e0e0' }} />

              {/* Quantity Selection */}
              <Box>
                {selectedOffer ? (
                  <Box>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      sx={{ 
                        fontWeight: 700,
                        color: '#000000',
                        mb: 2,
                      }}
                    >
                      Quantité (×{(() => {
                        const offerQty = selectedOffer === 'qty_2' ? 2 :
                                        selectedOffer === 'qty_3' ? 3 :
                                        selectedOffer === 'qty_4' ? 4 : 5;
                        return offerQty;
                      })()} pièces):
                    </Typography>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Button
                        variant="outlined"
                        onClick={() => setOfferMultiplier(Math.max(1, offerMultiplier - 1))}
                        disabled={offerMultiplier <= 1}
                        sx={{
                          borderColor: '#e0e0e0',
                          color: '#000000',
                          minWidth: 50,
                          '&:hover': {
                            borderColor: '#000000',
                            backgroundColor: '#f5f5f5',
                          },
                          '&.Mui-disabled': {
                            borderColor: '#e0e0e0',
                            color: '#999999',
                          },
                        }}
                      >
                        -
                      </Button>
                      <Typography 
                        variant="h5" 
                        sx={{ 
                          color: '#000000',
                          fontWeight: 700,
                          minWidth: 50,
                          textAlign: 'center',
                        }}
                      >
                        {offerMultiplier}
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => setOfferMultiplier(offerMultiplier + 1)}
                        sx={{
                          borderColor: '#e0e0e0',
                          color: '#000000',
                          minWidth: 50,
                          '&:hover': {
                            borderColor: '#000000',
                            backgroundColor: '#f5f5f5',
                          },
                        }}
                      >
                        +
                      </Button>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          color: '#666666',
                          ml: 2,
                          fontWeight: 600,
                        }}
                      >
                        Total: {getTotalQuantity()} pièces
                      </Typography>
                    </Stack>
                  </Box>
                ) : (
                  <Box>
                    <Typography 
                      variant="h6" 
                      gutterBottom 
                      sx={{ 
                        fontWeight: 700,
                        color: '#000000',
                        mb: 2,
                      }}
                    >
                      Quantité:
                    </Typography>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Button
                        variant="outlined"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        sx={{
                          borderColor: '#e0e0e0',
                          color: '#000000',
                          minWidth: 50,
                          '&:hover': {
                            borderColor: '#000000',
                            backgroundColor: '#f5f5f5',
                          },
                          '&.Mui-disabled': {
                            borderColor: '#e0e0e0',
                            color: '#999999',
                          },
                        }}
                      >
                        -
                      </Button>
                      <Typography 
                        variant="h5" 
                        sx={{ 
                          color: '#000000',
                          fontWeight: 700,
                          minWidth: 50,
                          textAlign: 'center',
                        }}
                      >
                        {quantity}
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => setQuantity(quantity + 1)}
                        sx={{
                          borderColor: '#e0e0e0',
                          color: '#000000',
                          minWidth: 50,
                          '&:hover': {
                            borderColor: '#000000',
                            backgroundColor: '#f5f5f5',
                          },
                        }}
                      >
                        +
                      </Button>
                    </Stack>
                  </Box>
                )}
              </Box>

              {/* Size and Color Selection for Each Item */}
              {getTotalQuantity() > 1 && (hasSizes || hasColors) && (
                <Box sx={{ mt: 3 }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    sx={{ 
                      fontWeight: 700,
                      color: '#000000',
                      mb: 2,
                      fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                    }}
                  >
                    Sélectionner pour chaque article:
                  </Typography>
                  <Stack spacing={2}>
                    {items.map((item, index) => (
                      <Box 
                        key={index}
                        sx={{ 
                          p: 2, 
                          border: '1px solid #e0e0e0',
                          borderRadius: 0,
                          backgroundColor: '#fafafa',
                        }}
                      >
                        <Typography 
                          variant="subtitle2" 
                          sx={{ 
                            fontWeight: 700,
                            color: '#000000',
                            mb: 1.5,
                            fontSize: '0.9rem',
                          }}
                        >
                          Article {index + 1}:
                        </Typography>
                        
                        {/* Sizes for this item */}
                        {hasSizes && (
                          <Box sx={{ mb: 1.5 }}>
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                fontWeight: 600,
                                color: '#666666',
                                mb: 1,
                                display: 'block',
                                fontSize: '0.8rem',
                              }}
                            >
                              Taille:
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.75}>
                              {product.Product_sizes.map((size) => (
                                <Chip
                                  key={size}
                                  label={size}
                                  onClick={() => updateItem(index, 'size', size)}
                                  size="small"
                                  sx={{
                                    background: item.size === size 
                                      ? '#000000'
                                      : '#f5f5f5',
                                    color: item.size === size ? '#ffffff' : '#000000',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    border: item.size === size 
                                      ? 'none' 
                                      : '1px solid #e0e0e0',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                      background: item.size === size 
                                        ? '#333333'
                                        : '#e0e0e0',
                                      transform: 'translateY(-1px)',
                                    },
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {/* Colors for this item */}
                        {hasColors && (
                          <Box>
                            <Typography 
                              variant="caption" 
                              sx={{ 
                                fontWeight: 600,
                                color: '#666666',
                                mb: 1,
                                display: 'block',
                                fontSize: '0.8rem',
                              }}
                            >
                              Couleur:
                            </Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" gap={0.75}>
                              {product.Product_color.map((color, colorIdx) => (
                                <Box
                                  key={colorIdx}
                                  onClick={() => updateItem(index, 'color', color)}
                                  sx={{
                                    width: 35,
                                    height: 35,
                                    borderRadius: '50%',
                                    backgroundColor: color,
                                    border: item.color === color 
                                      ? '2px solid #000000' 
                                      : '1px solid #e0e0e0',
                                    cursor: 'pointer',
                                    boxShadow: item.color === color 
                                      ? '0 0 8px rgba(0, 0, 0, 0.3)' 
                                      : '0 0 3px rgba(0, 0, 0, 0.1)',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                      transform: 'scale(1.1)',
                                      boxShadow: '0 0 10px rgba(0, 0, 0, 0.2)',
                                    },
                                  }}
                                />
                              ))}
                            </Stack>
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Single Size/Color Selection when quantity = 1 */}
              {quantity === 1 && (
                <>
                  {/* Sizes */}
                  {hasSizes && (
                    <Box sx={{ mt: 3 }}>
                      <Typography 
                        variant="h6" 
                        gutterBottom 
                        sx={{ 
                          fontWeight: 700,
                          color: '#000000',
                          mb: { xs: 1.5, sm: 2 },
                          fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                        }}
                      >
                        Tailles Disponibles:
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                        {product.Product_sizes.map((size) => (
                          <Chip
                            key={size}
                            label={size}
                            onClick={() => updateItem(0, 'size', size)}
                            sx={{
                              background: items[0]?.size === size 
                                ? '#000000'
                                : '#f5f5f5',
                              color: items[0]?.size === size ? '#ffffff' : '#000000',
                              fontWeight: 700,
                              border: items[0]?.size === size 
                                ? 'none' 
                                : '1px solid #e0e0e0',
                              cursor: 'pointer',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                background: items[0]?.size === size 
                                  ? '#333333'
                                  : '#e0e0e0',
                                transform: 'translateY(-2px)',
                              },
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {/* Colors */}
                  {hasColors && (
                    <Box sx={{ mt: 3 }}>
                      <Typography 
                        variant="h6" 
                        gutterBottom 
                        sx={{ 
                          fontWeight: 700,
                          color: '#000000',
                          mb: { xs: 1.5, sm: 2 },
                          fontSize: { xs: '1rem', sm: '1.1rem', md: '1.25rem' },
                        }}
                      >
                        Couleurs Disponibles:
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                        {product.Product_color.map((color, idx) => (
                          <Box
                            key={idx}
                            onClick={() => updateItem(0, 'color', color)}
                            sx={{
                              width: 45,
                              height: 45,
                              borderRadius: '50%',
                              backgroundColor: color,
                              border: items[0]?.color === color 
                                ? '3px solid #000000' 
                                : '2px solid #e0e0e0',
                              cursor: 'pointer',
                              boxShadow: items[0]?.color === color 
                                ? '0 0 10px rgba(0, 0, 0, 0.3)' 
                                : '0 0 5px rgba(0, 0, 0, 0.1)',
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                transform: 'scale(1.1)',
                                boxShadow: '0 0 15px rgba(0, 0, 0, 0.2)',
                              },
                            }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}
                </>
              )}
            </Stack>
          </Grid>
        </Grid>

        {/* Order Form Section */}
        <Card sx={{ 
          mt: 6,
          background: '#ffffff',
          border: '2px solid #000000',
          borderRadius: 0,
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: '0 6px 24px rgba(0, 0, 0, 0.15)',
          },
        }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Typography 
              variant="h5" 
              gutterBottom 
              sx={{ 
                fontWeight: 800,
                mb: { xs: 1.5, md: 2 },
                fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.5rem' },
                color: '#000000',
              }}
            >
              Passer une Commande
            </Typography>
            
            <form onSubmit={handleSubmitOrder}>
              <Grid container spacing={{ xs: 1, sm: 1.5 }}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Nom Complet *"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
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
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Téléphone *"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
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
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Wilaya *"
                    name="wilayaId"
                    value={form.wilayaId}
                    onChange={handleChange}
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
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
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  >
                    {wilayas.map((wilaya) => (
                      <MenuItem 
                        key={wilaya.id} 
                        value={wilaya.id}
                        sx={{
                          backgroundColor: '#ffffff',
                          color: '#000000',
                          '&:hover': {
                            backgroundColor: '#f5f5f5',
                          },
                        }}
                      >
                        {wilaya.name}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Commune/Baladiya"
                    name="baladiya"
                    value={form.baladiya}
                    onChange={handleChange}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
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
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Adresse Complète"
                    name="address"
                    multiline
                    rows={2}
                    value={form.address}
                    onChange={handleChange}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#ffffff',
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
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Typography 
                    variant="subtitle2" 
                    gutterBottom 
                    sx={{ 
                      fontWeight: 700,
                      color: '#000000',
                      mb: 1,
                      fontSize: '0.875rem',
                    }}
                  >
                    Type de Livraison:
                  </Typography>
                  <RadioGroup
                    name="deliveryType"
                    value={deliveryType}
                    onChange={(e) => setDeliveryType(e.target.value)}
                  >
                    <FormControlLabel 
                      value="bureau" 
                      control={
                        <Radio 
                          sx={{
                            color: '#666666',
                            '&.Mui-checked': {
                              color: '#000000',
                            },
                          }}
                        />
                      } 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography sx={{ color: '#000000', fontSize: '0.875rem' }}>Bureau de Poste</Typography>
                          {deliveryPrices.bureau > 0 && (
                            <Chip 
                              label={`${deliveryPrices.bureau.toLocaleString()} DZD`}
                              size="small"
                              sx={{
                                backgroundColor: '#f5f5f5',
                                color: '#000000',
                                fontWeight: 700,
                                border: '1px solid #e0e0e0',
                              }}
                            />
                          )}
                        </Box>
                      }
                      sx={{ mb: 0.5 }}
                    />
                    <FormControlLabel 
                      value="domicile" 
                      control={
                        <Radio 
                          sx={{
                            color: '#666666',
                            '&.Mui-checked': {
                              color: '#000000',
                            },
                          }}
                        />
                      } 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography sx={{ color: '#000000', fontSize: '0.875rem' }}>Domicile</Typography>
                          {deliveryPrices.domicile > 0 && (
                            <Chip 
                              label={`${deliveryPrices.domicile.toLocaleString()} DZD`}
                              size="small"
                              sx={{
                                backgroundColor: '#f5f5f5',
                                color: '#000000',
                                fontWeight: 700,
                                border: '1px solid #e0e0e0',
                                fontSize: '0.75rem',
                                height: '20px',
                              }}
                            />
                          )}
                        </Box>
                      }
                    />
                  </RadioGroup>
                </Grid>
                
                {/* Total Price Section */}
                <Grid item xs={12}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      background: '#f5f5f5',
                      border: '2px solid #e0e0e0',
                      borderRadius: 2,
                      mb: 1.5,
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
                      <Box sx={{ flex: 1, minWidth: { xs: '100%', sm: '200px' } }}>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: '#666666', 
                            mb: 0.5,
                            fontSize: '0.75rem',
                            display: 'block',
                          }}
                        >
                          Sous-total ({getTotalQuantity()} {getTotalQuantity() > 1 ? 'articles' : 'article'})
                        </Typography>
                        {selectedOffer ? (
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                              <Typography 
                                variant="body1" 
                                sx={{ 
                                  color: '#000000',
                                  fontWeight: 700,
                                  fontSize: '1rem',
                                }}
                              >
                                {itemTotal.toLocaleString()} DZD
                              </Typography>
                              {(() => {
                                const regularTotal = parseFloat(product.Product_price || 0) * getTotalQuantity();
                                const savings = regularTotal - itemTotal;
                                const discountPercent = regularTotal > 0 ? Math.round((savings / regularTotal) * 100) : 0;
                                if (savings > 0) {
                                  return (
                                    <Chip
                                      label={`-${discountPercent}%`}
                                      size="small"
                                      sx={{
                                        backgroundColor: '#ef4444',
                                        color: '#ffffff',
                                        fontWeight: 800,
                                        fontSize: '0.7rem',
                                        height: 22,
                                      }}
                                    />
                                  );
                                }
                                return null;
                              })()}
                            </Box>
                            {(() => {
                              const regularTotal = parseFloat(product.Product_price || 0) * getTotalQuantity();
                              const savings = regularTotal - itemTotal;
                              if (savings > 0) {
                                return (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                    <Typography 
                                      variant="caption" 
                                      sx={{ 
                                        color: '#666666',
                                        textDecoration: 'line-through',
                                        fontSize: '0.75rem',
                                      }}
                                    >
                                      {regularTotal.toLocaleString()} DZD
                                    </Typography>
                                    <Typography 
                                      variant="caption" 
                                      sx={{ 
                                        color: '#22c55e',
                                        fontWeight: 700,
                                        fontSize: '0.75rem',
                                      }}
                                    >
                                      ✓ Économie: {savings.toLocaleString()} DZD
                                    </Typography>
                                  </Box>
                                );
                              }
                              return null;
                            })()}
                          </Box>
                        ) : (
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              color: '#000000',
                              fontWeight: 700,
                              fontSize: '1rem',
                            }}
                          >
                            {itemTotal.toLocaleString()} DZD
                          </Typography>
                        )}
                      </Box>
                      {form.wilayaId && (
                        <Box>
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              color: '#666666', 
                              mb: 0.25,
                              fontSize: '0.75rem',
                            }}
                          >
                            Livraison
                          </Typography>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              color: '#000000',
                              fontWeight: 600,
                              fontSize: '0.875rem',
                            }}
                          >
                            {deliveryPrices[deliveryType]?.toLocaleString() || '0'} DZD
                          </Typography>
                        </Box>
                      )}
                      <Divider orientation="vertical" flexItem sx={{ borderColor: '#e0e0e0', display: { xs: 'none', sm: 'block' } }} />
                      <Box>
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            color: '#666666', 
                            mb: 0.25,
                            fontSize: '0.75rem',
                          }}
                        >
                          Total
                        </Typography>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            color: '#000000',
                            backgroundColor: '#fbbf24',
                            display: 'inline-block',
                            px: 1,
                            py: 0.25,
                            borderRadius: 0,
                            fontWeight: 900,
                            fontSize: { xs: '0.875rem', sm: '0.9rem' },
                          }}
                        >
                          {totalPrice.toLocaleString()} DZD
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
                
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="medium"
                    fullWidth
                    disabled={submitting}
                    sx={{
                      py: { xs: 1, sm: 1.25 },
                      background: '#000000',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: { xs: '0.875rem', sm: '0.9rem' },
                      borderRadius: 0,
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                      '&:hover': {
                        background: '#333333',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                        transform: 'translateY(-1px)',
                      },
                      '&.Mui-disabled': {
                        background: '#e0e0e0',
                        color: '#999999',
                      },
                    }}
                  >
                    {submitting ? (
                      <CircularProgress size={20} sx={{ color: '#ffffff' }} />
                    ) : (
                      'Passer la Commande'
                    )}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>

        {/* Success Dialog */}
        <Dialog 
          open={successOpen} 
          onClose={() => setSuccessOpen(false)}
          PaperProps={{
            sx: {
              borderRadius: 0,
              background: '#ffffff',
              border: '1px solid #e0e0e0',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            },
          }}
        >
          <DialogTitle
            sx={{
              background: '#ffffff',
              color: '#000000',
              fontWeight: 800,
              py: 2.5,
              px: 3,
              borderBottom: '2px solid #e0e0e0',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <CheckCircle sx={{ color: '#10b981', fontSize: 40 }} />
              <Typography sx={{ 
                color: '#000000',
                fontWeight: 800,
              }}>
                Commande Enregistrée!
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3, backgroundColor: '#ffffff' }}>
            <Typography sx={{ color: '#666666', fontSize: '1.1rem' }}>
              Votre commande a été enregistrée avec succès. Nous vous contacterons bientôt!
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid #e0e0e0', backgroundColor: '#ffffff' }}>
            <Button 
              onClick={() => { setSuccessOpen(false); navigate('/'); }}
              sx={{
                background: '#000000',
                color: '#ffffff',
                fontWeight: 800,
                px: 3,
                py: 1,
                borderRadius: 0,
                '&:hover': {
                  background: '#333333',
                },
              }}
            >
              OK
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default ProductDetailsPage;
