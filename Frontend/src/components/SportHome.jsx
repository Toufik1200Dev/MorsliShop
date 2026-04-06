import { useState, useMemo, useEffect } from 'react';
import { Box, Typography, Button, Grid, Card, CardContent, CardMedia, Container, CircularProgress, Chip, Paper, Slider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { useLanguage } from '../LanguageContext';
import { useGetProductsQuery } from '../Redux/product';
import { trackProductClick } from '../api/products';
// Import hero images directly from src/images
import cardiopicImg from '../images/cardiopic.jpg';
import gymImg from '../images/gym.jpg';
import crossfitImg from '../images/crossfit.jpg';
import judoImg from '../images/judo.jpg';
import kickboxImg from '../images/kickboxe.jpg';

// Helper function for image URLs
function buildImgUrl(rawUrl) {
  if (!rawUrl) return '/default-image.png';
  if (rawUrl.startsWith('http')) return rawUrl;
  return rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl;
}

export default function SportHome() {
  const navigate = useNavigate();
  const { currentLanguage, t } = useLanguage();
  
  // Category filter state
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  
  // Price filter state - single max price value (fixed max at 1000000 DZD)
  const [maxPrice, setMaxPrice] = useState(1000000);
  
  // Track selected image index for each product
  const [selectedImageIndices, setSelectedImageIndices] = useState({});
  
  // Get products from API - optimized for instant updates
  const { data: productsData, error, isLoading, refetch } = useGetProductsQuery(undefined, {
    pollingInterval: 30000, // 30 seconds polling for fresh data
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true, // Enable refetch on focus to get fresh data
    refetchOnReconnect: true,
  });
  
  // Transform products data with useMemo to avoid unnecessary recalculations
  const allProducts = useMemo(() => {
    if (!productsData || !Array.isArray(productsData)) return [];
    return productsData.map(product => {
      if (product.attributes) {
        return {
          id: product.id,
          Product_name: product.attributes.Product_name,
          Product_price: product.attributes.Product_price,
          Product_img: product.attributes.Product_img || [],
          Product_category: product.attributes.Product_category,
        };
      }
      return {
        id: product.id,
        Product_name: product.Product_name,
        Product_price: product.Product_price,
        Product_img: product.Product_img || [],
        Product_category: product.Product_category,
      };
    });
  }, [productsData]);
  
  // Get unique categories and subcategories with useMemo
  const categoryStructure = useMemo(() => {
    const structure = {};
    const allSubcategories = new Set();
    
    allProducts.forEach(product => {
      if (!product.Product_category) return;
      const parts = product.Product_category.split(' > ');
      const category = parts[0];
      const subcategory = parts[1] || null;
      
      if (!structure[category]) {
        structure[category] = new Set();
      }
      if (subcategory) {
        structure[category].add(subcategory);
        allSubcategories.add(subcategory);
      }
    });
    
    // Convert Sets to Arrays
    const result = {};
    Object.keys(structure).forEach(cat => {
      result[cat] = Array.from(structure[cat]);
    });
    return { structure: result, allSubcategories: Array.from(allSubcategories) };
  }, [allProducts]);

  const categories = useMemo(() => 
    ['all', ...Object.keys(categoryStructure.structure)],
    [categoryStructure]
  );

  // Get subcategories based on selected category
  const visibleSubcategories = useMemo(() => {
    if (selectedCategory === 'all') {
      // Show all subcategories when "all" is selected
      return categoryStructure.allSubcategories;
    }
    // Show only subcategories of the selected category
    return categoryStructure.structure[selectedCategory] || [];
  }, [selectedCategory, categoryStructure]);

  // Fixed price range - always 0 to 1000000 DZD
  const minProductPrice = 0;
  const maxProductPrice = 1000000;
  
  // Don't auto-update maxPrice - keep it at 1000000 (user can reduce it manually)
  
  // Filter and group products with useMemo (includes price filter)
  const productsByCategory = useMemo(() => {
    // First filter by category and subcategory
    let filtered = allProducts;
    
    if (selectedSubcategory) {
      // Filter by subcategory (can be selected independently)
      filtered = allProducts.filter(product => {
        const fullCategory = product.Product_category || '';
        return fullCategory.toLowerCase().endsWith(`> ${selectedSubcategory.toLowerCase()}`);
      });
      
      // If a category is also selected, further filter by category
      if (selectedCategory !== 'all') {
        filtered = filtered.filter(product => {
          const fullCategory = product.Product_category || '';
          return fullCategory.toLowerCase().startsWith(selectedCategory.toLowerCase() + ' >');
        });
      }
    } else if (selectedCategory !== 'all') {
      // Filter by category only (show all subcategories)
      filtered = allProducts.filter(product => {
        const fullCategory = product.Product_category || '';
        return fullCategory.toLowerCase().startsWith(selectedCategory.toLowerCase() + ' >') || 
               fullCategory.toLowerCase() === selectedCategory.toLowerCase();
      });
    }
    
    // Then filter by max price (products from 0 to selected max)
    filtered = filtered.filter(product => {
      const price = product.Product_price || 0;
      return price >= 0 && price <= maxPrice;
    });
    
    if (selectedCategory !== 'all') {
      // Group by subcategory if category is selected
      const grouped = {};
      filtered.forEach(product => {
        const fullCategory = product.Product_category || '';
        const parts = fullCategory.split(' > ');
        const subcat = parts[1] || 'Autres';
        if (!grouped[subcat]) {
          grouped[subcat] = [];
        }
        grouped[subcat].push(product);
      });
      return grouped;
    }
    
    // Group by category when "all" is selected
    const grouped = {};
    filtered.forEach(product => {
      const fullCategory = product.Product_category || 'Autres';
      const category = fullCategory.split(' > ')[0];
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(product);
    });
    return grouped;
  }, [allProducts, selectedCategory, selectedSubcategory, maxPrice]);
  
  // Check if we have actual connection error vs just no products
  // Error exists and we haven't loaded any data yet = connection error
  const hasConnectionError = error && !isLoading && (productsData === undefined || productsData === null);
  // No error, data loaded (even if empty array) and no products = empty database
  // Also check if we successfully got data but it's an empty array
  const hasNoProducts = !isLoading && !error && (
    (productsData !== undefined && Array.isArray(productsData) && productsData.length === 0) ||
    (productsData !== undefined && allProducts.length === 0)
  );
  
  const handleDetailsClick = async (product) => {
    // Track click before navigating
    if (product.id) {
      await trackProductClick(product.id);
    }
    navigate(`/product/${product.id}`);
  };

  const getImageUrl = (product) => {
    if (!product.Product_img || product.Product_img.length === 0) {
      return '/default-image.png';
    }
    
    const firstImage = product.Product_img[0];
    if (typeof firstImage === 'string') {
      return firstImage;
    } else if (firstImage?.formats?.medium?.url) {
      return buildImgUrl(firstImage.formats.medium.url);
    } else if (firstImage?.url) {
      return buildImgUrl(firstImage.url);
    }
    return '/default-image.png';
  };

  const getAllImageUrls = (product) => {
    if (!product.Product_img || product.Product_img.length === 0) {
      return ['/default-image.png'];
    }
    
    return product.Product_img.map(img => {
      if (typeof img === 'string') {
        return img;
      } else if (img?.formats?.medium?.url) {
        return buildImgUrl(img.formats.medium.url);
      } else if (img?.url) {
        return buildImgUrl(img.url);
      }
      return '/default-image.png';
    });
  };

  // Hero slides - using imported images for proper Vite handling
  const heroSlides = [
    {
      image: cardiopicImg,
      title: 'Équipements Cardio',
      subtitle: 'Tapis de course, vélos, rameurs et plus',
    },
    {
      image: gymImg,
      title: 'Matériel de Musculation',
      subtitle: 'Haltères, bancs, machines et accessoires',
    },
    {
      image: crossfitImg,
      title: 'Crossfit & Street Workout',
      subtitle: 'Équipements pour tous les niveaux',
    },
    {
      image: judoImg,
      title: 'Arts Martiaux',
      subtitle: 'Judo, Aïkido, Karaté, Taekwondo',
    },
    {
      image: kickboxImg,
      title: 'Kick-Boxing & Boxe Thaï',
      subtitle: 'Équipements professionnels',
    },
  ];

  return (
        <Box sx={{
      background: '#f5f5f5', 
      minHeight: '100vh', 
            color: '#000000', 
      pb: 0
    }}>
      {/* Bienvenue Section - Top - Modern Design */}
      <Container maxWidth="xl" sx={{ pt: { xs: 12, md: 14 }, mt: '-30px' }}>
        <Box sx={{ 
          mb: { xs: 4, md: 6 },
          textAlign: 'center',
          position: 'relative',
        }}>
          <Typography
            variant="h1"
            sx={{
              fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
              fontWeight: 800,
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem', lg: '3rem' },
              lineHeight: 1.1,
              letterSpacing: { xs: '-0.5px', md: '-1px' },
              mb: { xs: 1, md: 1.5 },
              position: 'relative',
              zIndex: 1,
              animation: 'fadeInUp 0.8s ease-out',
              color: '#000000',
              '@keyframes fadeInUp': {
                '0%': {
                  opacity: 0,
                  transform: 'translateY(20px)',
                },
                '100%': {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
            }}
          >
            Bienvenue Chez Morsli Sport Officiel
          </Typography>
          <Typography
            variant="h2"
            sx={{
              color: '#666666',
              fontWeight: 400,
              fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem', lg: '1.75rem' },
              fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
              position: 'relative',
              zIndex: 1,
              animation: 'fadeInUp 0.8s ease-out 0.2s both',
              '@keyframes fadeInUp': {
                '0%': {
                  opacity: 0,
                  transform: 'translateY(20px)',
                },
                '100%': {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
            }}
          >
            — Votre destination pour tous vos équipements sportifs
          </Typography>
          
          {/* Modern accent line */}
          <Box sx={{
            width: { xs: '60px', md: '100px' },
            height: '3px',
            background: '#000000',
            mx: 'auto',
            mt: { xs: 2, md: 3 },
            borderRadius: '2px',
            position: 'relative',
            zIndex: 1,
            animation: 'expand 1s ease-out 0.3s both',
            '@keyframes expand': {
              '0%': { width: 0, opacity: 0 },
              '100%': { width: '100px', opacity: 1 },
            },
          }} />
        </Box>

        {/* Slider Section - Modern */}
        <Box sx={{ mb: { xs: 4, md: 6 }, display: 'flex', justifyContent: 'center' }}>
          <Box sx={{
            position: 'relative',
            borderRadius: 0,
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
            border: '3px solid #000000',
            background: '#ffffff',
            width: '90vw',
          }}>
            <Box sx={{ 
              '& .swiper': {
                height: '600px',
                borderRadius: 0,
              },
                '& .swiper-pagination': {
                  bottom: '20px !important',
                },
                '& .swiper-pagination-bullet': {
                  background: '#ffffff',
                  opacity: 0.6,
                  width: '12px',
                  height: '12px',
                  border: '2px solid #000000',
                  '&.swiper-pagination-bullet-active': {
                    opacity: 1,
                    background: '#000000',
                    border: '2px solid #000000',
                    transform: 'scale(1.2)',
                  },
                },
                '& .swiper-button-next, & .swiper-button-prev': {
                  color: '#ffffff',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  border: '2px solid #ffffff',
                  '&:after': {
                    fontSize: '20px',
                    fontWeight: 'bold',
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    transform: 'scale(1.1)',
                  },
                },
                '& .swiper-button-next': {
                  right: '20px',
                },
                '& .swiper-button-prev': {
                  left: '20px',
                },
          }}>
            <Swiper
              loop={true}
              pagination={{ clickable: true }}
              navigation={true}
              modules={[Pagination, Navigation, Autoplay]}
              autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            >
              {heroSlides.map((slide, index) => (
                <SwiperSlide key={index}>
                    <Box sx={{ 
                      position: 'relative', 
                      width: '100%', 
                      height: '600px',
                      overflow: 'hidden',
                      backgroundColor: '#000',
                    }}>
                      <Box
                        component="img"
                        src={slide.image}
                        alt={slide.text}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center center',
                          display: 'block',
                        }}
                        loading={index === 0 ? 'eager' : 'lazy'}
                      />
                    <Box sx={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: 'linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.6) 40%, transparent 100%)',
                      p: { xs: 4, md: 6 },
                      textAlign: 'center',
                    }}>
                      <Typography
                        variant="h3"
                        sx={{
                          color: '#ffffff',
                          fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                          fontWeight: 900,
                          fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem', lg: '3.5rem' },
                          letterSpacing: { xs: '0.5px', md: '1px' },
                          textShadow: '0 4px 12px rgba(0, 0, 0, 0.9), 0 2px 4px rgba(0, 0, 0, 0.8)',
                          textTransform: 'uppercase',
                          mb: { xs: 1, md: 1.5 },
                          lineHeight: 1.1,
                        }}
                      >
                        {slide.title}
                      </Typography>
                      <Typography
                        variant="h6"
                        sx={{
                          color: '#f5f5f5',
                          fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                          fontWeight: 400,
                          fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' },
                          textShadow: '0 2px 8px rgba(0, 0, 0, 0.8)',
                          letterSpacing: '0.5px',
                          opacity: 0.95,
                        }}
                      >
                        {slide.subtitle}
                      </Typography>
                    </Box>
                  </Box>
                </SwiperSlide>
              ))}
            </Swiper>
          </Box>
          </Box>
        </Box>

        {/* Delivery/Quality Cards Section */}
        <Grid container spacing={2} sx={{ mb: { xs: 3, md: 4 } }}>
          {/* Feature 1 - Livraison Rapide */}
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              p: { xs: 1.5, md: 2 },
              borderRadius: 0,
              background: '#ffffff',
              border: '1px solid #e0e0e0',
              boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                borderColor: '#000000',
              },
            }}>
              <Box sx={{
                width: { xs: '40px', md: '45px' },
                height: { xs: '40px', md: '45px' },
                borderRadius: '50%',
                background: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #e0e0e0',
                mb: 1.5,
                mx: 'auto',
                transition: 'all 0.3s',
                '&:hover': {
                  background: '#000000',
                  borderColor: '#000000',
                  transform: 'scale(1.1)',
                },
              }}>
                <Typography sx={{ fontSize: { xs: '20px', md: '22px' } }}>🚚</Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  mb: 0.75,
                  fontSize: { xs: '0.9rem', md: '1rem' },
                  letterSpacing: '-0.3px',
                }}
              >
                Livraison Rapide
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#666666',
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  fontSize: { xs: '0.75rem', md: '0.8rem' },
                  lineHeight: 1.5,
                }}
              >
                Expédition dans toute l'Algérie
              </Typography>
            </Box>
          </Grid>

          {/* Feature 2 - Qualité Premium */}
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              p: { xs: 1.5, md: 2 },
              borderRadius: 0,
              background: '#ffffff',
              border: '1px solid #e0e0e0',
              boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                borderColor: '#000000',
              },
            }}>
              <Box sx={{
                width: { xs: '40px', md: '45px' },
                height: { xs: '40px', md: '45px' },
                borderRadius: '50%',
                background: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #e0e0e0',
                mb: 1.5,
                mx: 'auto',
                transition: 'all 0.3s',
                '&:hover': {
                  background: '#000000',
                  borderColor: '#000000',
                  transform: 'scale(1.1)',
                },
              }}>
                <Typography sx={{ fontSize: { xs: '20px', md: '22px' } }}>⭐</Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  mb: 0.75,
                  fontSize: { xs: '0.9rem', md: '1rem' },
                  letterSpacing: '-0.3px',
                }}
              >
                Qualité Premium
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#666666',
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  fontSize: { xs: '0.75rem', md: '0.8rem' },
                  lineHeight: 1.5,
                }}
              >
                Produits de haute qualité garantis
              </Typography>
            </Box>
          </Grid>

          {/* Feature 3 - Large Sélection */}
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              p: { xs: 1.5, md: 2 },
              borderRadius: 0,
              background: '#ffffff',
              border: '1px solid #e0e0e0',
              boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              height: '100%',
              position: 'relative',
              overflow: 'hidden',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                borderColor: '#000000',
              },
            }}>
              <Box sx={{
                width: { xs: '40px', md: '45px' },
                height: { xs: '40px', md: '45px' },
                borderRadius: '50%',
                background: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #e0e0e0',
                mb: 1.5,
                mx: 'auto',
                transition: 'all 0.3s',
                '&:hover': {
                  background: '#000000',
                  borderColor: '#000000',
                  transform: 'scale(1.1)',
                },
              }}>
                <Typography sx={{ fontSize: { xs: '20px', md: '22px' } }}>🎯</Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{
                  color: '#000000',
                  fontWeight: 600,
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  mb: 0.75,
                  fontSize: { xs: '0.9rem', md: '1rem' },
                  letterSpacing: '-0.3px',
                }}
              >
                Large Sélection
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: '#666666',
                  fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
                  fontSize: { xs: '0.75rem', md: '0.8rem' },
                  lineHeight: 1.5,
                }}
              >
                Des milliers de produits disponibles
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Products Section */}
      <Container maxWidth="xl" id="products-section">
        <Box sx={{ 
          mt: { xs: 4, md: 8 }, 
          px: { xs: 2, sm: 3, md: 4 },
          mb: { xs: 4, md: 8 }
        }}>
          <Typography 
            variant="h3" 
            sx={{ 
              fontFamily: '"Inter", "Roboto", "Arial", sans-serif',
              fontWeight: 800, 
              mb: 4, 
              fontSize: { xs: '2rem', md: '3rem' },
              textAlign: 'center',
              letterSpacing: { xs: '-0.5px', md: '-1px' },
              color: '#000000',
            }}
          >
            Nos Produits
          </Typography>

          {/* Filters Section - Modern */}
          <Paper sx={{ 
            p: { xs: 1.5, sm: 2 }, 
            mb: { xs: 3, sm: 4 }, 
            background: '#ffffff',
            border: 'none',
            borderRadius: 0,
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.05)',
          }}>
            {/* Category Filter */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ 
                color: '#000000', 
                mb: 1, 
                fontFamily: '"Roboto", "Arial", sans-serif',
                fontWeight: 600,
                fontSize: '0.875rem',
              }}>
                Catégories
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexWrap: 'wrap',
                gap: 0.75,
                mb: 1.5,
              }}>
                {categories.map(category => (
                  <Chip
                    key={category}
                    label={category === 'all' ? 'Tous' : category}
                    onClick={() => {
                      setSelectedCategory(category);
                      setSelectedSubcategory(null);
                    }}
                    size="small"
                    sx={{
                      background: selectedCategory === category 
                        ? '#000000'
                        : '#f5f5f5',
                      color: selectedCategory === category ? '#ffffff' : '#000000',
                      fontWeight: 600,
                      fontSize: '0.8125rem',
                      px: 1.5,
                      py: 0.5,
                      height: '28px',
                      border: selectedCategory === category 
                        ? 'none' 
                        : '1px solid #e0e0e0',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: selectedCategory === category 
                          ? '#333333'
                          : '#e0e0e0',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                      },
                    }}
                  />
                ))}
              </Box>
              {/* Subcategories - Show only for selected category */}
              {visibleSubcategories.length > 0 && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ 
                    color: '#000000', 
                    mb: 1, 
                    fontFamily: '"Roboto", "Arial", sans-serif',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                  }}>
                    Sous-catégories{selectedCategory !== 'all' ? ` (${selectedCategory})` : ''}
                  </Typography>
                  <Box sx={{ 
                    display: 'flex', 
                    flexWrap: 'wrap',
                    gap: 0.75, 
                  }}>
                    <Chip
                      label="Toutes"
                      onClick={() => {
                        setSelectedSubcategory(null);
                      }}
                      size="small"
                      sx={{
                        background: selectedSubcategory === null 
                          ? '#000000'
                          : '#f5f5f5',
                        color: selectedSubcategory === null ? '#ffffff' : '#000000',
                        fontWeight: 600,
                        fontSize: '0.8125rem',
                        px: 1.5,
                        py: 0.5,
                        height: '28px',
                        border: selectedSubcategory === null 
                          ? 'none' 
                          : '1px solid #e0e0e0',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          background: selectedSubcategory === null 
                            ? '#333333'
                            : '#e0e0e0',
                          transform: 'translateY(-1px)',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        },
                      }}
                    />
                    {visibleSubcategories.map(subcategory => (
                      <Chip
                        key={subcategory}
                        label={subcategory}
                        onClick={() => {
                          setSelectedSubcategory(subcategory);
                          // If "all" is selected, auto-select the parent category
                          if (selectedCategory === 'all') {
                            const parentCategory = Object.keys(categoryStructure.structure).find(
                              cat => categoryStructure.structure[cat].includes(subcategory)
                            );
                            if (parentCategory) {
                              setSelectedCategory(parentCategory);
                            }
                          }
                        }}
                        size="small"
                        sx={{
                          background: selectedSubcategory === subcategory 
                            ? '#000000'
                            : '#f5f5f5',
                          color: selectedSubcategory === subcategory ? '#ffffff' : '#000000',
                          fontWeight: 600,
                          fontSize: '0.8125rem',
                          px: 1.5,
                          py: 0.5,
                          height: '28px',
                          border: selectedSubcategory === subcategory 
                            ? 'none' 
                            : '1px solid #e0e0e0',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            background: selectedSubcategory === subcategory 
                              ? '#333333'
                              : '#e0e0e0',
                            transform: 'translateY(-1px)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                          },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Price Filter */}
            <Box>
              <Typography variant="subtitle2" sx={{ 
                color: '#000000', 
                mb: 0.75, 
                fontFamily: '"Roboto", "Arial", sans-serif',
                fontWeight: 600,
                fontSize: '0.875rem',
              }}>
                Filtrer par Prix (DZD)
              </Typography>
              
              {/* Price Filter Slider - Single handle from left to right */}
              <Box sx={{ mb: 0, py: 0, mt: 0 }}>
                <Slider
                  value={maxPrice}
                  onChange={(e, newValue) => {
                    setMaxPrice(Array.isArray(newValue) ? newValue[0] : newValue);
                  }}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(value) => `Jusqu'à ${value.toLocaleString()} DZD`}
                  min={0}
                  max={1000000}
                  step={10000}
                  sx={{
                    color: '#000000',
                    padding: '0 !important',
                    margin: '0 !important',
                    height: '24px',
                    '& .MuiSlider-root': {
                      padding: '0 !important',
                      margin: '0 !important',
                    },
                    '& .MuiSlider-thumb': {
                      backgroundColor: '#000000',
                      border: '2px solid #ffffff',
                      width: 20,
                      height: 20,
                      '&:hover': {
                        boxShadow: '0 0 0 8px rgba(0, 0, 0, 0.16)',
                      },
                      '&.Mui-focusVisible': {
                        boxShadow: '0 0 0 8px rgba(0, 0, 0, 0.16)',
                      },
                    },
                    '& .MuiSlider-track': {
                      backgroundColor: '#000000',
                      border: 'none',
                      height: 2,
                    },
                    '& .MuiSlider-rail': {
                      backgroundColor: '#e0e0e0',
                      height: 2,
                    },
                    '& .MuiSlider-valueLabel': {
                      backgroundColor: '#000000',
                      color: '#ffffff',
                      fontFamily: '"Roboto", "Arial", sans-serif',
                      fontWeight: 600,
                    },
                  }}
                />
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  mt: 0.25,
                  mb: 0,
                  pt: 0,
                  pb: 0,
                  color: '#666666',
                  fontSize: '0.75rem',
                  fontFamily: '"Roboto", "Arial", sans-serif',
                }}>
                  <span>0 DZD</span>
                  <span>{maxPrice.toLocaleString()} DZD</span>
                </Box>
              </Box>

            </Box>
          </Paper>

          {/* Loading State */}
          {isLoading && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CircularProgress sx={{ color: '#000000' }} size={60} />
              <Typography variant="h6" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#666666', mt: 3 }}>
                Chargement des produits...
              </Typography>
            </Box>
          )}

          {/* Connection Error State - Only show if there's an actual connection error */}
          {hasConnectionError && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#ef4444', mb: 2 }}>
                Erreur lors du chargement des produits. Veuillez réessayer plus tard.
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#666666' }}>
                Vérifiez votre connexion internet ou contactez le support.
              </Typography>
            </Box>
          )}

          {/* No Products State - Show when there are no products in database */}
          {hasNoProducts && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#666666', mb: 2 }}>
                Aucun produit disponible pour le moment.
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#999999' }}>
                Revenez bientôt pour découvrir nos produits!
              </Typography>
          </Box>
          )}

          {/* No Products After Filtering */}
          {!isLoading && !hasConnectionError && !hasNoProducts && Object.keys(productsByCategory).length === 0 && (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" sx={{ fontFamily: '"Roboto", "Arial", sans-serif', color: '#666666', mb: 2 }}>
                Aucun produit trouvé avec les filtres sélectionnés.
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  setSelectedCategory('all');
                  setMaxPrice(1000000); // Reset to fixed max
                }}
                sx={{ 
                  background: '#000000',
                  color: '#ffffff',
                  '&:hover': {
                    background: '#333333',
                  },
                }}
              >
                Réinitialiser les filtres
              </Button>
            </Box>
          )}

          {!isLoading && !error && (selectedCategory === 'all' ? (
            // When "all" is selected, show all products in one grid
            <Grid 
              container 
              spacing={1.25}
              justifyContent="flex-start"
            >
              {Object.values(productsByCategory).flat().map(product => {
                const allImages = getAllImageUrls(product);
                const selectedImgIndex = selectedImageIndices[product.id] || 0;
                return (
                <Grid item xs={12} sm={6} md={3} key={product.id}>
                    <Card 
                      sx={{ 
                        background: '#ffffff',
                        color: '#000000', 
                        borderRadius: 0,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                        border: '1px solid #e0e0e0',
                        transition: 'all 0.3s ease',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        position: 'relative',
                        '&:hover': { 
                          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
                          transform: 'translateY(-4px)',
                        } 
                      }}
                    >
                      <Box sx={{ 
                        position: 'relative',
                        overflow: 'hidden',
                        height: { xs: 250, sm: 280, md: 300 },
                        width: '100%',
                        backgroundColor: '#f5f5f5',
                      }}>
                        <CardMedia 
                          component="img" 
                          image={allImages[selectedImgIndex]} 
                          alt={product.Product_name || 'Product'} 
                          sx={{ 
                            objectFit: 'cover',
                            height: '100%',
                            width: '100%',
                            transition: 'transform 0.3s ease',
                          }}
                          loading="lazy"
                          decoding="async"
                        />
                      </Box>
                      
                      {/* Thumbnail images */}
                      {allImages.length > 1 && (
                        <Box sx={{ 
                          display: 'flex', 
                          gap: 1, 
                          p: 1.5, 
                          justifyContent: 'center', 
                          borderTop: '1px solid #e0e0e0',
                          backgroundColor: '#fafafa',
                        }}>
                          {allImages.map((img, idx) => (
                            <Box
                              key={idx}
                              component="img"
                              src={img}
                              alt={`${product.Product_name} ${idx + 1}`}
                              onMouseEnter={(e) => {
                                e.stopPropagation();
                                setSelectedImageIndices(prev => ({
                                  ...prev,
                                  [product.id]: idx
                                }));
                              }}
                              sx={{
                                width: 50,
                                height: 50,
                                objectFit: 'cover',
                                cursor: 'pointer',
                                border: selectedImgIndex === idx ? '2px solid #000000' : '2px solid #e0e0e0',
                                opacity: selectedImgIndex === idx ? 1 : 0.7,
                                transition: 'all 0.2s ease',
                                '&:hover': { 
                                  opacity: 1,
                                  borderColor: '#000000',
                                }
                              }}
                            />
                          ))}
                        </Box>
                      )}
                      
                      <CardContent sx={{ 
                        p: { xs: 2, sm: 2.5 },
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                      }}>
                        <Box>
                          {/* Product name */}
                          <Typography 
                            variant="h6" 
                            sx={{ 
                              fontFamily: '"Roboto", "Arial", sans-serif',
                              fontWeight: 900, 
                              fontSize: { xs: '1.1rem', md: '1.25rem' },
                              mb: 1.5,
                              lineHeight: 1.4,
                              color: '#000000',
                            }}
                          >
                            {product.Product_name ? product.Product_name.charAt(0).toUpperCase() + product.Product_name.slice(1) : 'Product Name'}
                          </Typography>
                          
                          {/* Price with yellow background */}
                          <Box sx={{
                            backgroundColor: '#fbbf24',
                            color: '#000000',
                            display: 'inline-block',
                            px: 2,
                            py: 1,
                            mb: 2,
                            borderRadius: 0,
                          }}>
                            <Typography 
                              variant="body1" 
                              sx={{ 
                                fontFamily: '"Roboto", "Arial", sans-serif',
                                color: '#000000', 
                                fontWeight: 900,
                                fontSize: { xs: '0.95rem', md: '1rem' },
                                lineHeight: 1,
                              }}
                            >
                              {product.Product_price?.toLocaleString() || 0} DZD
                            </Typography>
                          </Box>
                          
                          {/* Description */}
                          {product.Product_desctiption && (
                            <Typography 
                              variant="body2" 
                              sx={{ 
                                fontFamily: '"Roboto", "Arial", sans-serif',
                                color: '#666666',
                                fontSize: { xs: '0.85rem', md: '0.9rem' },
                                mb: 2,
                                lineHeight: 1.5,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {product.Product_desctiption}
                            </Typography>
                          )}
                        </Box>
                        
                        {/* Details button */}
                        <Button 
                          variant="outlined" 
                          size="medium" 
                          fullWidth
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDetailsClick(product);
                          }}
                          sx={{ 
                            borderColor: '#000000',
                            color: '#000000',
                            fontFamily: '"Roboto", "Arial", sans-serif',
                            fontWeight: 600, 
                            mt: 2,
                            py: 1.25,
                            fontSize: '0.9rem',
                            borderRadius: 0,
                            textTransform: 'none',
                            borderWidth: 2,
                            '&:hover': { 
                              backgroundColor: '#000000',
                              color: '#ffffff',
                              borderColor: '#000000',
                            } 
                          }}
                        >
                          Détails
                        </Button>
                      </CardContent>
                </Card>
              </Grid>
            )})}
          </Grid>
          ) : (
            // When a specific category is selected, show grouped by subcategory
            Object.entries(productsByCategory).map(([subcategory, products]) => (
              <Box key={subcategory} sx={{ mb: { xs: 6, md: 10 } }}>
                {/* Category/Subcategory Header */}
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  mb: 4,
                  justifyContent: 'center',
                  flexDirection: 'column',
                  gap: 1,
                }}>
                  <Typography 
                    variant="h4" 
                    sx={{ 
                      fontFamily: '"Roboto", "Arial", sans-serif',
                      fontWeight: 600,
                      fontSize: { xs: '1.5rem', md: '2rem' },
                      color: '#000000',
                      textTransform: 'capitalize',
                      textAlign: 'center',
                    }}
                  >
                    {selectedCategory}
                  </Typography>
                  {selectedSubcategory ? (
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontFamily: '"Roboto", "Arial", sans-serif',
                        fontWeight: 500,
                        fontSize: { xs: '1.1rem', md: '1.5rem' },
                        color: '#666666',
                        textTransform: 'capitalize',
                        textAlign: 'center',
                      }}
                    >
                      {subcategory}
                    </Typography>
                  ) : (
                    <Typography 
                      variant="h6" 
                      sx={{ 
                        fontFamily: '"Roboto", "Arial", sans-serif',
                        fontWeight: 500,
                        fontSize: { xs: '1.1rem', md: '1.5rem' },
                        color: '#666666',
                        textTransform: 'capitalize',
                        textAlign: 'center',
                      }}
                    >
                      {subcategory}
                    </Typography>
                  )}
                  <Box sx={{ 
                    width: '100%',
                    height: '2px', 
                    background: '#e0e0e0',
                    mt: 1,
                  }} />
                </Box>

                {/* Products Grid */}
                <Grid 
                  container 
                  spacing={1.25}
                  justifyContent="flex-start"
                >
                  {products.map(product => {
                    const allImages = getAllImageUrls(product);
                    const selectedImgIndex = selectedImageIndices[product.id] || 0;
                    return (
                    <Grid item xs={12} sm={6} md={3} key={product.id}>
                      <Card 
                        sx={{ 
                          background: '#ffffff',
                          color: '#000000', 
                          borderRadius: 0,
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
                          border: '1px solid #e0e0e0',
                          transition: 'all 0.3s ease',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          overflow: 'hidden',
                          position: 'relative',
                          '&:hover': { 
                            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
                            transform: 'translateY(-4px)',
                          } 
                        }}
                      >
                        <Box sx={{ 
                          position: 'relative',
                          overflow: 'hidden',
                          height: { xs: 250, sm: 280, md: 300 },
                          width: '100%',
                          backgroundColor: '#f5f5f5',
                        }}>
                          <CardMedia 
                            component="img" 
                            image={allImages[selectedImgIndex]} 
                            alt={product.Product_name || 'Product'} 
                            sx={{ 
                              objectFit: 'cover',
                              height: '100%',
                              width: '100%',
                              transition: 'transform 0.3s ease',
                            }}
                            loading="lazy"
                            decoding="async"
                          />
                        </Box>
                        
                        {/* Thumbnail images */}
                        {allImages.length > 1 && (
                          <Box sx={{ 
                            display: 'flex', 
                            gap: 1, 
                            p: 1.5, 
                            justifyContent: 'center', 
                            borderTop: '1px solid #e0e0e0',
                            backgroundColor: '#fafafa',
                          }}>
                            {allImages.map((img, idx) => (
                              <Box
                                key={idx}
                                component="img"
                                src={img}
                                alt={`${product.Product_name} ${idx + 1}`}
                                onMouseEnter={(e) => {
                                  e.stopPropagation();
                                  setSelectedImageIndices(prev => ({
                                    ...prev,
                                    [product.id]: idx
                                  }));
                                }}
                                sx={{
                                  width: 50,
                                  height: 50,
                                  objectFit: 'cover',
                                  cursor: 'pointer',
                                  border: selectedImgIndex === idx ? '2px solid #000000' : '2px solid #e0e0e0',
                                  opacity: selectedImgIndex === idx ? 1 : 0.7,
                                  transition: 'all 0.2s ease',
                                  '&:hover': { 
                                    opacity: 1,
                                    borderColor: '#000000',
                                  }
                                }}
                              />
                            ))}
                          </Box>
                        )}
                        
                        <CardContent sx={{ 
                          p: { xs: 2, sm: 2.5 },
                          flexGrow: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                        }}>
                          <Box>
                            {/* Price with red background */}
                            <Box sx={{
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              display: 'inline-block',
                              px: 2,
                              py: 1,
                              mb: 2,
                              borderRadius: 0,
                            }}>
                              <Typography 
                                variant="h5" 
                                sx={{ 
                                  fontFamily: '"Roboto", "Arial", sans-serif',
                                  color: '#ffffff', 
                                  fontWeight: 800,
                                  fontSize: { xs: '1.5rem', md: '1.75rem' },
                                  lineHeight: 1,
                                }}
                              >
                                {product.Product_price?.toLocaleString() || 0} DZD
                              </Typography>
                            </Box>
                            
                            {/* Product name */}
                            <Typography 
                              variant="h6" 
                              sx={{ 
                                fontFamily: '"Roboto", "Arial", sans-serif',
                                fontWeight: 700, 
                                fontSize: { xs: '1rem', md: '1.1rem' },
                                mb: 1.5,
                                lineHeight: 1.4,
                                color: '#000000',
                              }}
                            >
                              {product.Product_name || 'Product Name'}
                            </Typography>
                            
                            {/* Description */}
                            {product.Product_desctiption && (
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontFamily: '"Roboto", "Arial", sans-serif',
                                  color: '#666666',
                                  fontSize: { xs: '0.85rem', md: '0.9rem' },
                                  mb: 2,
                                  lineHeight: 1.5,
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                }}
                              >
                                {product.Product_desctiption}
                              </Typography>
                            )}
                          </Box>
                          
                          {/* Details button */}
                          <Button 
                            variant="outlined" 
                            size="medium" 
                            fullWidth
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDetailsClick(product);
                            }}
                            sx={{ 
                              borderColor: '#000000',
                              color: '#000000',
                              fontFamily: '"Roboto", "Arial", sans-serif',
                              fontWeight: 600, 
                              mt: 2,
                              py: 1.25,
                              fontSize: '0.9rem',
                              borderRadius: 0,
                              textTransform: 'none',
                              borderWidth: 2,
                              '&:hover': { 
                                backgroundColor: '#000000',
                                color: '#ffffff',
                                borderColor: '#000000',
                              } 
                            }}
                          >
                            Détails
                          </Button>
                        </CardContent>
                      </Card>
                    </Grid>
                  )})}
                </Grid>
              </Box>
            ))
          ))}
        </Box>
      </Container>
    </Box>
  );
} 
