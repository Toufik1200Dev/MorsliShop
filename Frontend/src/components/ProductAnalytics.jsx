import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
} from '@mui/material';
import {
  Visibility as ViewsIcon,
  Mouse as ClicksIcon,
  ShoppingCart as OrdersIcon,
  AttachMoney as RevenueIcon,
  TrendingUp as ConversionIcon,
} from '@mui/icons-material';
import { getProductAnalytics } from '../api/products';

const ProductAnalytics = ({ productId, compact = false }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      if (!productId) return;
      try {
        setLoading(true);
        const data = await getProductAnalytics(productId);
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to load analytics:', error);
        setAnalytics({
          views: 0,
          clicks: 0,
          orders: 0,
          revenue: 0,
          conversionRate: 0,
          clickThroughRate: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [productId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (!analytics) return null;

  const StatItem = ({ icon: Icon, label, value, color = '#3b82f6' }) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: compact ? 1 : 1.5,
        borderRadius: 1,
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
      }}
    >
      <Box
        sx={{
          width: compact ? 32 : 40,
          height: compact ? 32 : 40,
          borderRadius: 1,
          backgroundColor: `${color}15`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon sx={{ fontSize: compact ? 18 : 20, color: color }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant={compact ? 'caption' : 'body2'}
          sx={{
            color: '#666666',
            fontSize: compact ? '0.7rem' : '0.75rem',
            mb: 0.25,
          }}
        >
          {label}
        </Typography>
        <Typography
          variant={compact ? 'body2' : 'body1'}
          sx={{
            fontWeight: 700,
            color: '#000000',
            fontSize: compact ? '0.85rem' : '0.95rem',
          }}
        >
          {typeof value === 'number' && value % 1 !== 0
            ? value.toFixed(2)
            : value.toLocaleString()}
        </Typography>
      </Box>
    </Box>
  );

  if (compact) {
    return (
      <Card
        sx={{
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          border: '1px solid #e5e7eb',
        }}
      >
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              color: '#000000',
              mb: 1.5,
              fontSize: '0.9rem',
            }}
          >
            Statistiques
          </Typography>
          <Grid container spacing={1}>
            <Grid item xs={6}>
              <StatItem
                icon={ViewsIcon}
                label="Vues"
                value={analytics.views}
                color="#3b82f6"
              />
            </Grid>
            <Grid item xs={6}>
              <StatItem
                icon={ClicksIcon}
                label="Clics"
                value={analytics.clicks}
                color="#f59e0b"
              />
            </Grid>
            <Grid item xs={6}>
              <StatItem
                icon={OrdersIcon}
                label="Commandes"
                value={analytics.orders}
                color="#10b981"
              />
            </Grid>
            <Grid item xs={6}>
              <StatItem
                icon={ConversionIcon}
                label="Conversion"
                value={`${analytics.conversionRate}%`}
                color="#8b5cf6"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        border: '1px solid #e5e7eb',
        background: '#ffffff',
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: '#000000',
            mb: 2,
            fontSize: '1.25rem',
          }}
        >
          Statistiques du Produit
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={ViewsIcon}
              label="Total Vues"
              value={analytics.views}
              color="#3b82f6"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={ClicksIcon}
              label="Total Clics"
              value={analytics.clicks}
              color="#f59e0b"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={OrdersIcon}
              label="Commandes"
              value={analytics.orders}
              color="#10b981"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={RevenueIcon}
              label="Revenu"
              value={`${analytics.revenue.toLocaleString()} DZD`}
              color="#10b981"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={ConversionIcon}
              label="Taux de Conversion"
              value={`${analytics.conversionRate}%`}
              color="#8b5cf6"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <StatItem
              icon={ClicksIcon}
              label="Taux de Clic"
              value={`${analytics.clickThroughRate}%`}
              color="#f59e0b"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ProductAnalytics;

