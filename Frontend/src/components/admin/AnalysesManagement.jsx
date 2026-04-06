import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Button,
  Chip,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  ShoppingCart as OrdersIcon,
  Visibility as ViewsIcon,
  Mouse as ClicksIcon,
  AttachMoney as RevenueIcon,
  ArrowBack as ArrowBackIcon,
  Inventory as ProductIcon,
  Analytics as AnalyticsIcon,
} from '@mui/icons-material';
import { getOrders } from '../../api/orders';
import { getProducts, getProductAnalytics } from '../../api/products';

const AnalysesManagement = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProductAnalytics, setSelectedProductAnalytics] = useState(null);
  const [loadingProductAnalytics, setLoadingProductAnalytics] = useState(false);
  
  // Overall analytics (totals from all products)
  const [overallAnalytics, setOverallAnalytics] = useState({
    totalOrders: 0,
    confirmedOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    totalViews: 0,
    totalClicks: 0,
    totalProducts: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch orders and products
      const [ordersData, productsData] = await Promise.all([
        getOrders(null, true),
        getProducts(true),
      ]);

      const orders = Array.isArray(ordersData) ? ordersData : [];
      const productsList = Array.isArray(productsData) ? productsData : [];

      // Calculate overall metrics from orders
      const totalOrders = orders.length;
      const confirmedOrders = orders.filter(o => o.status === 'confirmed').length;
      
      const totalRevenue = orders
        .filter(o => o.status === 'confirmed')
        .reduce((sum, order) => sum + (order.total || order.price || 0), 0);
      
      const averageOrderValue = confirmedOrders > 0 ? totalRevenue / confirmedOrders : 0;

      // Calculate totals from all products' analytics
      let totalViews = 0;
      let totalClicks = 0;
      
      // Load analytics for each product to get real data
      const productsWithAnalytics = await Promise.all(
        productsList.map(async (product) => {
          try {
            const analytics = await getProductAnalytics(product.id || product._id);
            if (analytics) {
              totalViews += analytics.views || 0;
              totalClicks += analytics.clicks || 0;
              return {
                ...product,
                analytics: {
                  views: analytics.views || 0,
                  clicks: analytics.clicks || 0,
                  orders: analytics.orders || 0,
                  revenue: analytics.revenue || 0,
                  conversionRate: analytics.conversionRate || 0,
                  clickThroughRate: analytics.clickThroughRate || 0,
                },
              };
            }
          } catch (err) {
            console.error(`Error loading analytics for product ${product.id}:`, err);
          }
          return {
            ...product,
            analytics: {
              views: 0,
              clicks: 0,
              orders: 0,
              revenue: 0,
              conversionRate: 0,
              clickThroughRate: 0,
            },
          };
        })
      );

      setProducts(productsWithAnalytics);
      setOverallAnalytics({
        totalOrders,
        confirmedOrders,
        totalRevenue,
        averageOrderValue,
        totalViews,
        totalClicks,
        totalProducts: productsList.length,
      });
    } catch (err) {
      console.error('Failed to load analytics:', err);
      setError('Échec du chargement des analyses: ' + (err.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = async (product) => {
    setSelectedProduct(product);
    setLoadingProductAnalytics(true);
    try {
      const analytics = await getProductAnalytics(product.id || product._id);
      setSelectedProductAnalytics(analytics);
    } catch (err) {
      console.error('Failed to load product analytics:', err);
      setSelectedProductAnalytics(null);
    } finally {
      setLoadingProductAnalytics(false);
    }
  };

  const handleBackToList = () => {
    setSelectedProduct(null);
    setSelectedProductAnalytics(null);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress sx={{ color: '#3b82f6' }} />
      </Box>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color = '#3b82f6', subtitle, gradient }) => {
    const gradientColors = gradient || [color, color];
    return (
      <Card
        sx={{
          height: '100%',
          borderRadius: 3,
          background: `linear-gradient(135deg, ${gradientColors[0]}15 0%, ${gradientColors[1]}08 100%)`,
          border: `1px solid ${color}20`,
          boxShadow: `0 4px 20px ${color}15, 0 1px 3px rgba(0,0,0,0.1)`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: `linear-gradient(90deg, ${gradientColors[0]}, ${gradientColors[1]})`,
          },
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: `0 8px 30px ${color}25, 0 4px 8px rgba(0,0,0,0.15)`,
            borderColor: `${color}40`,
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: 2.5,
                background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${color}30`,
              }}
            >
              <Icon sx={{ fontSize: 32, color: '#ffffff' }} />
            </Box>
          </Box>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 900,
              color: '#000000',
              mb: 0.5,
              fontSize: { xs: '1.75rem', sm: '2.25rem' },
              lineHeight: 1.2,
            }}
          >
            {typeof value === 'number' && value % 1 !== 0 ? value.toFixed(2) : value.toLocaleString()}
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: '#4b5563',
              fontWeight: 600,
              fontSize: '0.95rem',
              mb: subtitle ? 0.5 : 0,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              sx={{
                color: '#6b7280',
                fontSize: '0.8rem',
                fontWeight: 500,
                display: 'block',
                mt: 0.5,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </CardContent>
      </Card>
    );
  };

  // Calculate overall rates
  const overallClickThroughRate = overallAnalytics.totalViews > 0
    ? ((overallAnalytics.totalClicks / overallAnalytics.totalViews) * 100).toFixed(2)
    : 0;
  const overallConversionRate = overallAnalytics.totalClicks > 0
    ? ((overallAnalytics.confirmedOrders / overallAnalytics.totalClicks) * 100).toFixed(2)
    : 0;

  // If a product is selected, show its detailed analytics
  if (selectedProduct) {
    return (
      <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={handleBackToList}
          sx={{
            mb: 3,
            color: '#000000',
            fontWeight: 600,
            px: 2,
            py: 1,
            borderRadius: 2,
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#f3f4f6',
            },
          }}
        >
          Retour à la liste
        </Button>

        <Paper
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)',
            color: '#ffffff',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            {selectedProduct.Product_img && selectedProduct.Product_img.length > 0 && (
              <Avatar
                src={selectedProduct.Product_img[0]}
                alt={selectedProduct.Product_name}
                sx={{ 
                  width: 100, 
                  height: 100, 
                  borderRadius: 3,
                  border: '3px solid rgba(255,255,255,0.3)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                }}
              />
            )}
            <Box sx={{ flex: 1 }}>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  color: '#ffffff',
                  mb: 1,
                  fontSize: { xs: '1.5rem', sm: '2rem' },
                }}
              >
                {selectedProduct.Product_name}
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)', mb: 2, fontWeight: 500 }}>
                {selectedProduct.Product_category}
              </Typography>
              <Chip
                label={`${selectedProduct.Product_price?.toLocaleString()} DZD`}
                sx={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  height: 32,
                  backdropFilter: 'blur(10px)',
                }}
              />
            </Box>
          </Box>
        </Paper>

        {loadingProductAnalytics ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress sx={{ color: '#3b82f6' }} />
          </Box>
        ) : selectedProductAnalytics ? (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Vues Total"
                value={selectedProductAnalytics.views || 0}
                icon={ViewsIcon}
                color="#3b82f6"
                gradient={['#3b82f6', '#2563eb']}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Clics Total"
                value={selectedProductAnalytics.clicks || 0}
                icon={ClicksIcon}
                color="#f59e0b"
                gradient={['#f59e0b', '#d97706']}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Commandes"
                value={selectedProductAnalytics.orders || 0}
                icon={OrdersIcon}
                color="#10b981"
                gradient={['#10b981', '#059669']}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Revenu"
                value={`${(selectedProductAnalytics.revenue || 0).toLocaleString()} DZD`}
                icon={RevenueIcon}
                color="#10b981"
                gradient={['#10b981', '#059669']}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Taux de Conversion"
                value={`${(selectedProductAnalytics.conversionRate || 0).toFixed(2)}%`}
                icon={TrendingUpIcon}
                color="#8b5cf6"
                gradient={['#8b5cf6', '#7c3aed']}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Taux de Clic"
                value={`${(selectedProductAnalytics.clickThroughRate || 0).toFixed(2)}%`}
                icon={ClicksIcon}
                color="#f59e0b"
                gradient={['#f59e0b', '#d97706']}
              />
            </Grid>
          </Grid>
        ) : (
          <Alert severity="warning" sx={{ borderRadius: 2 }}>
            Impossible de charger les analyses pour ce produit.
          </Alert>
        )}
      </Box>
    );
  }

  // Main view: Overall analytics + Product list
  return (
    <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
            }}
          >
            <AnalyticsIcon sx={{ fontSize: 32, color: '#ffffff' }} />
          </Box>
          <Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 900,
                color: '#000000',
                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.5rem' },
                mb: 0.5,
              }}
            >
              Analyses & Statistiques
            </Typography>
            <Typography variant="body1" sx={{ color: '#6b7280', fontWeight: 500 }}>
              Vue d'ensemble et analyses détaillées par produit
            </Typography>
          </Box>
        </Box>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: 2,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            '& .MuiAlert-icon': {
              color: '#ef4444',
            },
          }}
          onClose={() => setError('')}
        >
          {error}
        </Alert>
      )}

      {/* Overall Statistics Section */}
      <Paper
        elevation={0}
        sx={{
          p: 4,
          mb: 4,
          borderRadius: 3,
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnalyticsIcon sx={{ fontSize: 24, color: '#ffffff' }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: '#000000',
                fontSize: '1.5rem',
              }}
            >
              Statistiques Globales
            </Typography>
            <Typography variant="body2" sx={{ color: '#6b7280', mt: 0.5 }}>
              Vue d'ensemble de toutes les métriques
            </Typography>
          </Box>
        </Box>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Produits"
              value={overallAnalytics.totalProducts}
              icon={ProductIcon}
              color="#3b82f6"
              gradient={['#3b82f6', '#2563eb']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Commandes Total"
              value={overallAnalytics.totalOrders}
              icon={OrdersIcon}
              color="#3b82f6"
              gradient={['#3b82f6', '#2563eb']}
              subtitle={`${overallAnalytics.confirmedOrders} confirmées`}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Revenu Total"
              value={`${overallAnalytics.totalRevenue.toLocaleString()} DZD`}
              icon={RevenueIcon}
              color="#10b981"
              gradient={['#10b981', '#059669']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Valeur Moyenne"
              value={`${overallAnalytics.averageOrderValue.toLocaleString()} DZD`}
              icon={RevenueIcon}
              color="#06b6d4"
              gradient={['#06b6d4', '#0891b2']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Vues"
              value={overallAnalytics.totalViews.toLocaleString()}
              icon={ViewsIcon}
              color="#14b8a6"
              gradient={['#14b8a6', '#0d9488']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Clics"
              value={overallAnalytics.totalClicks.toLocaleString()}
              icon={ClicksIcon}
              color="#f59e0b"
              gradient={['#f59e0b', '#d97706']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Taux de Clic Global"
              value={`${overallClickThroughRate}%`}
              icon={ClicksIcon}
              color="#f59e0b"
              gradient={['#f59e0b', '#d97706']}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Taux de Conversion Global"
              value={`${overallConversionRate}%`}
              icon={TrendingUpIcon}
              color="#8b5cf6"
              gradient={['#8b5cf6', '#7c3aed']}
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Products List Section */}
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 3,
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ProductIcon sx={{ fontSize: 24, color: '#ffffff' }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: '#000000',
                fontSize: '1.5rem',
              }}
            >
              Liste des Produits
            </Typography>
            <Typography variant="body2" sx={{ color: '#6b7280', mt: 0.5 }}>
              {products.length} produit{products.length !== 1 ? 's' : ''} • Cliquez pour voir les détails
            </Typography>
          </Box>
        </Box>

        {products.length === 0 ? (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Aucun produit trouvé.
          </Alert>
        ) : (
          <List sx={{ width: '100%' }}>
            {products.map((product, index) => {
              const productId = product.id || product._id;
              const analytics = product.analytics || {};
              return (
                <Box key={productId || index}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={() => handleProductClick(product)}
                      sx={{
                        borderRadius: 2.5,
                        mb: 1.5,
                        py: 2.5,
                        px: 3,
                        border: '1px solid #e5e7eb',
                        background: '#ffffff',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          backgroundColor: '#f9fafb',
                          borderColor: '#3b82f6',
                          transform: 'translateX(8px)',
                          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar
                          src={product.Product_img && product.Product_img[0]}
                          alt={product.Product_name}
                          sx={{ 
                            width: 70, 
                            height: 70, 
                            borderRadius: 2.5,
                            border: '2px solid #e5e7eb',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                          }}
                        >
                          <ProductIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 700,
                              color: '#000000',
                              fontSize: '1.1rem',
                              mb: 0.5,
                            }}
                          >
                            {product.Product_name}
                          </Typography>
                        }
                        secondary={
                          <Box sx={{ mt: 1.5 }}>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                              <Chip
                                icon={<ViewsIcon sx={{ fontSize: 16 }} />}
                                label={`${analytics.views || 0} vues`}
                                size="small"
                                sx={{ 
                                  backgroundColor: '#dbeafe', 
                                  color: '#1e40af',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              />
                              <Chip
                                icon={<ClicksIcon sx={{ fontSize: 16 }} />}
                                label={`${analytics.clicks || 0} clics`}
                                size="small"
                                sx={{ 
                                  backgroundColor: '#fef3c7', 
                                  color: '#92400e',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              />
                              <Chip
                                icon={<OrdersIcon sx={{ fontSize: 16 }} />}
                                label={`${analytics.orders || 0} commandes`}
                                size="small"
                                sx={{ 
                                  backgroundColor: '#d1fae5', 
                                  color: '#065f46',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              />
                              <Chip
                                icon={<RevenueIcon sx={{ fontSize: 16 }} />}
                                label={`${(analytics.revenue || 0).toLocaleString()} DZD`}
                                size="small"
                                sx={{ 
                                  backgroundColor: '#dcfce7', 
                                  color: '#166534',
                                  fontWeight: 600,
                                  fontSize: '0.8rem',
                                }}
                              />
                            </Box>
                            <Typography variant="body2" sx={{ color: '#6b7280', fontWeight: 500 }}>
                              {product.Product_category} • {product.Product_price?.toLocaleString()} DZD
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                  {index < products.length - 1 && <Divider sx={{ my: 1.5, borderColor: '#e5e7eb' }} />}
                </Box>
              );
            })}
          </List>
        )}
      </Paper>
    </Box>
  );
};

export default AnalysesManagement;
