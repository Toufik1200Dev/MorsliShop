import { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  IconButton,
} from '@mui/material';
import {
  Check as CheckIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import {
  getOrders,
  updateOrderStatus,
  deleteOrder,
  deleteOldOrders,
} from '../../api/orders';

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTab, setCurrentTab] = useState(0);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);
  const [confirmingOrder, setConfirmingOrder] = useState(null);

  const tabs = [
    { label: 'Orders', status: null },
    { label: 'Confirmed', status: 'confirmed' },
    { label: 'Deleted', status: 'deleted' },
  ];

  useEffect(() => {
    loadOrders();
    
    // Auto-delete old orders in background (non-blocking)
    // Delay cleanup to not block initial load
    const cleanupTimeout = setTimeout(() => {
      cleanupOldOrders();
    }, 2000); // Run after 2 seconds
    
    // Set up interval to cleanup old orders every hour
    const cleanupInterval = setInterval(() => {
      cleanupOldOrders();
    }, 60 * 60 * 1000); // 1 hour

    return () => {
      clearTimeout(cleanupTimeout);
      clearInterval(cleanupInterval);
    };
  }, []);

  useEffect(() => {
    filterOrdersByTab();
  }, [currentTab, orders]);

  const loadOrders = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError('');
      console.log('[TIMER] [Load Orders] Starting to load orders...', forceRefresh ? '(force refresh)' : '');
      const loadStartTime = performance.now();
      
      // Get all orders (no status filter) - force refresh with cache-busting
      const data = await getOrders(null, forceRefresh);
      
      const loadEndTime = performance.now();
      console.log(`[TIMER] [Load Orders] Orders loaded in ${(loadEndTime - loadStartTime).toFixed(2)}ms`);
      
      // Normalize orders to ensure they have id fields and handle MongoDB _id
      const normalizedOrders = (Array.isArray(data) ? data : []).map(order => ({
        ...order,
        id: String(order.id || order._id || ''),
      }));
      
      console.log(`[TIMER] [Load Orders] Normalized ${normalizedOrders.length} orders`);
      
      // Clear and set orders to force UI update
      setOrders([]);
      // Use setTimeout to ensure state update happens
      await new Promise(resolve => setTimeout(resolve, 50));
      setOrders(normalizedOrders);
      
    } catch (err) {
      console.error('[ERROR] [Load Orders] Failed to load orders:', err);
      setError('Échec du chargement des commandes: ' + (err.message || 'Erreur inconnue'));
      setOrders([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const filterOrdersByTab = () => {
    const status = tabs[currentTab].status;
    if (status === null) {
      setFilteredOrders(orders.filter(order => order.status === 'pending'));
    } else {
      setFilteredOrders(orders.filter(order => order.status === status));
    }
  };

  const cleanupOldOrders = async () => {
    try {
      await deleteOldOrders();
      // Only reload if we're on the page (not blocking initial load)
      if (!loading) {
        loadOrders();
      }
    } catch (err) {
      // Silent fail for cleanup
    }
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const handleConfirmOrder = async (orderId) => {
    try {
      console.log('[TIMER] [Confirm Order] Starting confirmation for order:', orderId);
      const startTime = performance.now();
      
      await updateOrderStatus(orderId, 'confirmed');
      
      const endTime = performance.now();
      console.log(`[TIMER] [Confirm Order] Order confirmed in ${(endTime - startTime).toFixed(2)}ms`);
      
      setSuccess('Order confirmed successfully!');
      setConfirmingOrder(null);
      
      // Clear orders first to force UI update
      setOrders([]);
      
      // Reload orders after a delay to ensure backend processing completes
      await new Promise(resolve => setTimeout(resolve, 500));
      await loadOrders(true); // Force refresh with cache-busting
      
      // Switch to confirmed tab
      setCurrentTab(1);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('[ERROR] [Confirm Order] Failed to confirm order:', err);
      setError('Failed to confirm order: ' + (err.message || 'Unknown error'));
      setConfirmingOrder(null);
      // Reload orders even on error to ensure UI is in sync
      await loadOrders(true);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!orderId) {
      setError('Order ID is missing');
      setDeletingOrder(null);
      return;
    }
    
    try {
      console.log('[TIMER] [Delete Order] Starting deletion for order:', orderId);
      const startTime = performance.now();
      
      await updateOrderStatus(String(orderId), 'deleted');
      
      const endTime = performance.now();
      console.log(`[TIMER] [Delete Order] Order marked as deleted in ${(endTime - startTime).toFixed(2)}ms`);
      
      setSuccess('Order deleted successfully!');
      setDeletingOrder(null);
      
      // Clear orders first to force UI update
      setOrders([]);
      
      // Reload orders after a delay to ensure backend processing completes
      await new Promise(resolve => setTimeout(resolve, 500));
      await loadOrders(true); // Force refresh with cache-busting
      
      // Switch to deleted tab
      setCurrentTab(2);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('[ERROR] [Delete Order] Failed to delete order:', err);
      setError('Failed to delete order: ' + (err.message || 'Unknown error'));
      setDeletingOrder(null);
      // Reload orders even on error to ensure UI is in sync
      await loadOrders(true);
    }
  };

  const handlePermanentDelete = async (orderId) => {
    if (!orderId) {
      setError('Order ID is missing');
      return;
    }
    
    try {
      console.log('[TIMER] [Permanent Delete] Starting permanent deletion for order:', orderId);
      const startTime = performance.now();
      
      await deleteOrder(String(orderId));
      
      const endTime = performance.now();
      console.log(`[TIMER] [Permanent Delete] Order permanently deleted in ${(endTime - startTime).toFixed(2)}ms`);
      
      setSuccess('Order permanently deleted!');
      
      // Clear orders first to force UI update
      setOrders([]);
      
      // Reload orders after a delay to ensure backend processing completes
      await new Promise(resolve => setTimeout(resolve, 500));
      await loadOrders(true); // Force refresh with cache-busting
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('[ERROR] [Permanent Delete] Failed to permanently delete order:', err);
      setError('Failed to delete order: ' + (err.message || 'Unknown error'));
      // Reload orders even on error to ensure UI is in sync
      await loadOrders(true);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'success';
      case 'deleted':
        return 'error';
      default:
        return 'warning';
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      // Handle MongoDB date format or standard Date
      const dateObj = date?.toDate ? date.toDate() : (date instanceof Date ? date : new Date(date));
      if (isNaN(dateObj.getTime())) return 'N/A';
      return dateObj.toLocaleString('fr-FR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (err) {
      return 'N/A';
    }
  };

  const handlePrintOrder = (order) => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Commande #${order.id || order._id}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #000;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .section {
              margin-bottom: 30px;
            }
            .section-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 15px;
              border-bottom: 1px solid #ccc;
              padding-bottom: 5px;
            }
            .info-row {
              margin-bottom: 10px;
            }
            .info-label {
              font-weight: bold;
              display: inline-block;
              width: 150px;
            }
            .product-item {
              border: 1px solid #ccc;
              padding: 15px;
              margin-bottom: 15px;
              border-radius: 5px;
            }
            .total-box {
              background: #f5f5f5;
              padding: 20px;
              border: 2px solid #000;
              text-align: center;
              font-size: 24px;
              font-weight: bold;
              margin-top: 30px;
            }
            @media print {
              body { margin: 0; padding: 15px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Détails de la Commande</h1>
            <p>Commande #${order.id || order._id}</p>
            <p>Date: ${formatDate(order.createdAt)}</p>
          </div>
          
          <div class="section">
            <div class="section-title">Informations Client</div>
            <div class="info-row">
              <span class="info-label">Nom:</span>
              <span>${order.clientName || order.name || 'N/A'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Email:</span>
              <span>${order.email || 'N/A'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Téléphone:</span>
              <span>${order.phone || order.telephone || 'N/A'}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Adresse:</span>
              <span>${order.address || order.adresse || 'N/A'}</span>
            </div>
            ${order.city ? `<div class="info-row"><span class="info-label">Ville:</span><span>${order.city}</span></div>` : ''}
            ${order.wilaya ? `<div class="info-row"><span class="info-label">Wilaya:</span><span>${order.wilaya}</span></div>` : ''}
          </div>
          
          <div class="section">
            <div class="section-title">Produits (${(order.items || order.products || []).length} article(s))</div>
            ${(order.items || order.products || []).map((item, idx) => `
              <div class="product-item">
                <div style="font-size: 16px; margin-bottom: 10px;"><strong>Article ${idx + 1}: ${item.productName || item.name || item.Product_name || 'Produit'}</strong></div>
                <div>Quantité: <strong>${item.quantity || 1}</strong></div>
                <div>Prix unitaire: <strong>${(item.price || item.Product_price || 0).toLocaleString()} DZD</strong></div>
                <div>Sous-total: <strong>${((item.price || item.Product_price || 0) * (item.quantity || 1)).toLocaleString()} DZD</strong></div>
                ${item.size ? `<div>Taille: <strong>${item.size}</strong></div>` : ''}
                ${item.color ? `<div>Couleur: <strong>${item.color}</strong></div>` : ''}
              </div>
            `).join('')}
          </div>
          
          <div class="total-box">
            Total: ${(order.total || order.price || 0).toLocaleString()} DZD
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  if (loading && orders.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress sx={{ color: '#3b82f6' }} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Box sx={{ mb: 2 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            sx={{ 
              fontWeight: 900,
              color: '#000000',
              mb: 0.5,
              fontSize: { xs: '1.5rem', sm: '1.8rem', md: '2.2rem' },
            }}
          >
            Commandes
          </Typography>
          <Typography variant="body2" sx={{ color: '#666666', letterSpacing: 0.5 }}>
            Gérez les commandes de vos clients
          </Typography>
        </Box>
        <Paper
          elevation={0}
          sx={{
            borderRadius: 0,
            border: '2px solid #000000',
            overflow: 'hidden',
            background: '#ffffff',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Tabs
            value={currentTab}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{
              '& .MuiTab-root': {
                fontWeight: 600,
                textTransform: 'none',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                color: '#666666',
                '&.Mui-selected': {
                  color: '#000000',
                  fontWeight: 700,
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#000000',
                height: 3,
              },
            }}
          >
            {tabs.map((tab, index) => {
              const count = Array.isArray(orders) ? orders.filter(o => {
                if (tab.status === null) {
                  return o.status === 'pending';
                }
                return o.status === tab.status;
              }).length : 0;
              return (
                <Tab
                  key={index}
                  label={`${String(tab.label || '')} (${count})`}
                />
              );
            })}
          </Tabs>
        </Paper>
      </Box>

      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 2,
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

      {success && (
        <Alert 
          severity="success" 
          sx={{ 
            mb: 2,
            borderRadius: 2,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#10b981',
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
          borderRadius: 0,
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
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                py: 2.5,
                minWidth: { xs: 100, sm: 120 },
              }}>Date</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 120, sm: 150 },
              }}>Client</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 110, sm: 130 },
              }}>Téléphone</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', lg: 'table-cell' },
                minWidth: 200,
              }}>Adresse</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                display: { xs: 'none', sm: 'table-cell' },
                minWidth: 100,
              }}>Produits</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 100, sm: 120 },
              }}>Total</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 90, sm: 100 },
              }}>Statut</TableCell>
              <TableCell sx={{ 
                fontWeight: 800,
                color: '#000000',
                fontSize: { xs: '0.8rem', sm: '0.95rem' },
                minWidth: { xs: 100, sm: 120 },
              }} align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1" sx={{ color: '#666666' }}>
                    Aucune commande trouvée
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order, index) => (
                <TableRow 
                  key={String(order.id || order._id || `order-${index}`)} 
                  hover
                  sx={{
                    borderBottom: '1px solid #e0e0e0',
                    backgroundColor: '#ffffff',
                    '&:hover': {
                      backgroundColor: '#f5f5f5',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <TableCell sx={{ 
                    color: '#000000', 
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  }}>
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell sx={{ 
                    fontWeight: 600, 
                    color: '#000000',
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                  }}>
                    {order.clientName || order.name || 'N/A'}
                  </TableCell>
                  <TableCell sx={{ 
                    color: '#666666', 
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                  }}>
                    {order.phone || order.telephone || 'N/A'}
                  </TableCell>
                  <TableCell sx={{ 
                    color: '#666666', 
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    display: { xs: 'none', lg: 'table-cell' },
                    maxWidth: 200,
                  }}>
                    {order.address || order.adresse || 'N/A'}
                    {order.city && `, ${order.city}`}
                    {order.wilaya && `, ${order.wilaya}`}
                  </TableCell>
                  <TableCell sx={{ 
                    color: '#666666', 
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    display: { xs: 'none', sm: 'table-cell' },
                  }}>
                    {(() => {
                      const items = order.items || order.products || [];
                      const totalItems = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
                      return `${items.length} produit(s) - ${totalItems} article(s)`;
                    })()}
                  </TableCell>
                  <TableCell sx={{ 
                    fontWeight: 700, 
                    color: '#000000',
                    fontSize: { xs: '0.85rem', sm: '0.95rem' },
                  }}>
                    {order.total?.toLocaleString() || order.price?.toLocaleString() || '0'} DZD
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={order.status || 'pending'}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        ...(order.status === 'confirmed' && {
                          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.15) 100%)',
                          color: '#10b981',
                          border: '1px solid rgba(16, 185, 129, 0.4)',
                          boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)',
                        }),
                        ...(order.status === 'deleted' && {
                          background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.15) 100%)',
                          color: '#ef4444',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          boxShadow: '0 0 15px rgba(239, 68, 68, 0.3)',
                        }),
                        ...(order.status === 'pending' && {
                          background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.2) 0%, rgba(202, 138, 4, 0.15) 100%)',
                          color: '#eab308',
                          border: '1px solid rgba(234, 179, 8, 0.4)',
                          boxShadow: '0 0 15px rgba(234, 179, 8, 0.3)',
                        }),
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      onClick={() => setViewingOrder(order)}
                      size="small"
                      title="Voir les détails"
                      sx={{
                        color: '#000000',
                        '&:hover': {
                          backgroundColor: '#f5f5f5',
                          transform: 'scale(1.15)',
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                        },
                        transition: 'all 0.3s ease',
                        mr: 0.5,
                      }}
                    >
                      <ViewIcon />
                    </IconButton>
                    {order.status === 'pending' && (
                      <>
                        <IconButton
                          onClick={() => setConfirmingOrder(order)}
                          size="small"
                          title="Confirmer"
                          sx={{
                            color: '#10b981',
                            '&:hover': {
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              transform: 'scale(1.15)',
                              boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)',
                            },
                            transition: 'all 0.3s ease',
                            mr: 0.5,
                          }}
                        >
                          <CheckIcon />
                        </IconButton>
                        <IconButton
                          onClick={() => setDeletingOrder(order)}
                          size="small"
                          title="Supprimer"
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
                      </>
                    )}
                    {order.status === 'deleted' && (
                      <IconButton
                        onClick={async () => {
                          if (window.confirm('Êtes-vous sûr de vouloir supprimer définitivement cette commande ? Cette action est irréversible.')) {
                            if (order.id) {
                              await handlePermanentDelete(order.id);
                            } else {
                              setError('Order ID is missing');
                            }
                          }
                        }}
                        size="small"
                        title="Supprimer définitivement"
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
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* View Order Details Dialog */}
      <Dialog
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            m: { xs: 1, sm: 2 },
            maxHeight: { xs: '95vh', sm: '90vh' },
            overflow: 'auto',
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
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
            borderBottom: '2px solid #000000',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
          }}
        >
          <Typography sx={{ 
            color: '#000000',
            fontWeight: 800,
          }}>
            Détails de la Commande
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#ffffff', borderColor: '#e0e0e0' }}>
          {viewingOrder && (
            <Box>
              <Box sx={{ 
                mb: 3, 
                p: 2, 
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                border: '2px solid #000000',
              }}>
                <Typography 
                  variant="subtitle1" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 800,
                    color: '#000000',
                    fontSize: '1.1rem',
                    mb: 2,
                    pb: 1,
                    borderBottom: '2px solid #000000',
                  }}
                >
                  Informations Client
                </Typography>
                <Box>
                  <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                    <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Nom:</strong> 
                    <span style={{ color: '#666666' }}>{viewingOrder.clientName || viewingOrder.name}</span>
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                    <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Email:</strong> 
                    <span style={{ color: '#666666' }}>{viewingOrder.email || 'N/A'}</span>
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                    <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Téléphone:</strong> 
                    <span style={{ color: '#666666' }}>{viewingOrder.phone || viewingOrder.telephone || 'N/A'}</span>
                  </Typography>
                  <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                    <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Adresse:</strong> 
                    <span style={{ color: '#666666' }}>{viewingOrder.address || viewingOrder.adresse || 'N/A'}</span>
                  </Typography>
                  {viewingOrder.city && (
                    <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                      <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Ville:</strong> 
                      <span style={{ color: '#666666' }}>{viewingOrder.city}</span>
                    </Typography>
                  )}
                  {viewingOrder.wilaya && (
                    <Typography sx={{ mb: 1.5, color: '#000000', fontSize: '0.95rem' }}>
                      <strong style={{ color: '#000000', display: 'inline-block', minWidth: '120px' }}>Wilaya:</strong> 
                      <span style={{ color: '#666666' }}>{viewingOrder.wilaya}</span>
                    </Typography>
                  )}
                </Box>
              </Box>
              
              <Box sx={{ 
                mb: 3,
                p: 2,
                backgroundColor: '#f5f5f5',
                borderRadius: 0,
                border: '2px solid #000000',
              }}>
                <Typography 
                  variant="subtitle1" 
                  gutterBottom 
                  sx={{ 
                    fontWeight: 800,
                    color: '#000000',
                    fontSize: '1.1rem',
                    mb: 2,
                    pb: 1,
                    borderBottom: '2px solid #000000',
                  }}
                >
                  Produits
                </Typography>
                <Box>
                  {(viewingOrder.items || viewingOrder.products || []).map((item, idx) => (
                    <Box 
                      key={idx} 
                      sx={{ 
                        mb: 2, 
                        p: 2, 
                        border: '2px solid #000000',
                        borderRadius: 0,
                        backgroundColor: '#ffffff',
                      }}
                    >
                      <Typography sx={{ fontWeight: 700, color: '#000000', mb: 1, fontSize: '1rem' }}>
                        Article {idx + 1}: {item.productName || item.name || item.Product_name || 'Produit'}
                      </Typography>
                      <Typography sx={{ color: '#666666', mb: 0.5, fontSize: '0.9rem' }}>
                        Quantité: <strong style={{ color: '#000000' }}>{item.quantity || 1}</strong>
                      </Typography>
                      <Typography sx={{ color: '#666666', mb: 0.5, fontSize: '0.9rem' }}>
                        Prix unitaire: <strong style={{ color: '#000000' }}>{item.price?.toLocaleString() || item.Product_price?.toLocaleString() || '0'} DZD</strong>
                      </Typography>
                      <Typography sx={{ color: '#666666', mb: 0.5, fontSize: '0.9rem' }}>
                        Sous-total: <strong style={{ color: '#000000' }}>{((item.price || item.Product_price || 0) * (item.quantity || 1)).toLocaleString()} DZD</strong>
                      </Typography>
                      {item.size && (
                        <Typography sx={{ color: '#666666', mb: 0.5, fontSize: '0.9rem' }}>
                          Taille: <strong style={{ color: '#000000' }}>{item.size}</strong>
                        </Typography>
                      )}
                      {item.color && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Typography sx={{ color: '#666666', fontSize: '0.9rem' }}>
                            Couleur: 
                          </Typography>
                          <Box
                            sx={{
                              width: 30,
                              height: 30,
                              borderRadius: '50%',
                              backgroundColor: item.color,
                              border: '2px solid #000000',
                              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                            }}
                            title={item.color}
                          />
                          <Typography sx={{ color: '#000000', fontSize: '0.9rem', fontWeight: 600 }}>
                            {item.color}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>
              
              <Box sx={{ 
                p: 2.5,
                background: '#fbbf24',
                borderRadius: 0,
                border: '2px solid #000000',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontWeight: 900,
                    color: '#000000',
                    textAlign: 'center',
                    fontSize: '1.5rem',
                  }}
                >
                  Total: {viewingOrder.total?.toLocaleString() || viewingOrder.price?.toLocaleString() || '0'} DZD
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '2px solid #000000', backgroundColor: '#ffffff', display: 'flex', gap: 2 }}>
          <Button 
            startIcon={<PrintIcon />}
            onClick={() => {
              if (viewingOrder) {
                handlePrintOrder(viewingOrder);
              }
            }}
            sx={{
              background: '#000000',
              color: '#ffffff',
              fontWeight: 800,
              px: 3,
              py: 1,
              borderRadius: 0,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
              '&:hover': {
                background: '#333333',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Imprimer
          </Button>
          <Button 
            onClick={() => setViewingOrder(null)}
            sx={{
              background: '#000000',
              color: '#ffffff',
              fontWeight: 800,
              px: 3,
              py: 1,
              borderRadius: 0,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
              '&:hover': {
                background: '#333333',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirm Order Dialog */}
      <Dialog 
        open={Boolean(confirmingOrder)} 
        onClose={() => setConfirmingOrder(null)}
        PaperProps={{
          sx: {
            m: { xs: 1, sm: 2 },
            maxHeight: { xs: '95vh', sm: '90vh' },
            overflow: 'auto',
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          },
        }}
      >
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #000000 0%, #111111 50%, #000000 100%)',
            color: '#fff',
            fontWeight: 800,
            py: 2.5,
            px: 3,
            borderBottom: '2px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 4px 20px rgba(16, 185, 129, 0.2), inset 0 0 30px rgba(16, 185, 129, 0.05)',
          }}
        >
          <Typography sx={{ 
            background: 'linear-gradient(135deg, #10b981 0%, #ffffff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: 800,
          }}>
            Confirmer la Commande
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#0a0a0a', borderColor: 'rgba(16, 185, 129, 0.1)' }}>
          <Typography sx={{ color: '#e2e8f0', fontSize: '1rem', mb: 2 }}>
            Êtes-vous sûr de vouloir confirmer cette commande?
          </Typography>
          <Typography sx={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>
            Note: Cette commande sera automatiquement supprimée après 3 jours.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(16, 185, 129, 0.1)', backgroundColor: '#0a0a0a' }}>
          <Button 
            onClick={() => setConfirmingOrder(null)}
            sx={{
              color: '#6b7280',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: 'rgba(100, 116, 139, 0.15)',
                color: '#e2e8f0',
              },
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={() => handleConfirmOrder(confirmingOrder.id)}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#fff',
              fontWeight: 800,
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: '0 4px 20px rgba(16, 185, 129, 0.5), 0 0 30px rgba(16, 185, 129, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                boxShadow: '0 6px 30px rgba(16, 185, 129, 0.7), 0 0 40px rgba(16, 185, 129, 0.4)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Confirmer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Order Dialog */}
      <Dialog 
        open={Boolean(deletingOrder)} 
        onClose={() => setDeletingOrder(null)}
        PaperProps={{
          sx: {
            m: { xs: 1, sm: 2 },
            maxHeight: { xs: '95vh', sm: '90vh' },
            overflow: 'auto',
            borderRadius: 3,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          },
        }}
      >
        <DialogTitle
          sx={{
            background: 'linear-gradient(135deg, #000000 0%, #111111 50%, #000000 100%)',
            color: '#fff',
            fontWeight: 800,
            py: 2.5,
            px: 3,
            borderBottom: '2px solid rgba(239, 68, 68, 0.3)',
            boxShadow: '0 4px 20px rgba(239, 68, 68, 0.2), inset 0 0 30px rgba(239, 68, 68, 0.05)',
          }}
        >
          <Typography sx={{ 
            background: 'linear-gradient(135deg, #ef4444 0%, #ffffff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: 800,
          }}>
            Supprimer la Commande
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3, backgroundColor: '#0a0a0a', borderColor: 'rgba(239, 68, 68, 0.1)' }}>
          <Typography sx={{ color: '#e2e8f0', fontSize: '1rem', mb: 2 }}>
            Êtes-vous sûr de vouloir supprimer cette commande?
          </Typography>
          <Typography sx={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>
            Note: Cette commande sera automatiquement supprimée après 1 jour.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(239, 68, 68, 0.1)', backgroundColor: '#0a0a0a' }}>
          <Button 
            onClick={() => setDeletingOrder(null)}
            sx={{
              color: '#6b7280',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: 'rgba(100, 116, 139, 0.15)',
                color: '#e2e8f0',
              },
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={async () => {
              if (deletingOrder && deletingOrder.id) {
                await handleDeleteOrder(deletingOrder.id);
              } else {
                setError('Order ID is missing');
                setDeletingOrder(null);
              }
            }}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: '#fff',
              fontWeight: 800,
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: '0 4px 20px rgba(239, 68, 68, 0.5), 0 0 30px rgba(239, 68, 68, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                boxShadow: '0 6px 30px rgba(239, 68, 68, 0.7), 0 0 40px rgba(239, 68, 68, 0.4)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrdersManagement;

