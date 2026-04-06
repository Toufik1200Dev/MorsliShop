import { useState } from 'react';
import { 
  Box, 
  Container, 
  Paper, 
  TextField, 
  Button, 
  Typography, 
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Visibility,
  VisibilityOff,
  SportsSoccer as SportsIcon,
  FitnessCenter as FitnessIcon
} from '@mui/icons-material';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        navigate('/admin');
      } else {
        setError(result.error || 'Invalid credentials');
      }
    } catch (err) {
      // Extract a clean error message
      let errorMsg = err.message || 'An error occurred. Please try again.';
      
      // If it's a backend connection error, show a more user-friendly message
      if (errorMsg.includes('Backend API not accessible') || errorMsg.includes('localhost:5000')) {
        errorMsg = 'Cannot connect to the backend server. Please check that the backend is running and the API URL is correctly configured.';
      }
      
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Animated Background Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          opacity: 0.05,
          animation: 'float 6s ease-in-out infinite',
          '@keyframes float': {
            '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
            '50%': { transform: 'translateY(-20px) rotate(5deg)' },
          },
        }}
      >
        <SportsIcon sx={{ fontSize: 120, color: '#000000', opacity: 0.1 }} />
      </Box>
      <Box
        sx={{
          position: 'absolute',
          bottom: '15%',
          right: '15%',
          opacity: 0.05,
          animation: 'float 8s ease-in-out infinite',
          '@keyframes float': {
            '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
            '50%': { transform: 'translateY(-25px) rotate(-5deg)' },
          },
        }}
      >
        <FitnessIcon sx={{ fontSize: 100, color: '#000000', opacity: 0.1 }} />
      </Box>

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            background: '#ffffff',
            border: '1px solid #e0e0e0',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* Logo/Header Section */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 90,
                height: 90,
                borderRadius: '50%',
                background: '#000000',
                mb: 2,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
              }}
            >
              <SportsIcon sx={{ fontSize: 45, color: '#ffffff' }} />
            </Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 700,
                color: '#000000',
                mb: 1,
                letterSpacing: 1,
                fontSize: { xs: '2rem', sm: '2.5rem' },
              }}
            >
              Morsli Sport
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: '#666666',
                fontWeight: 500,
                fontSize: '0.95rem',
                letterSpacing: 1,
              }}
            >
              Admin Panel
            </Typography>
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
                  color: '#ef4444'
                },
                '& .MuiAlert-message': {
                  wordBreak: 'break-word',
                  whiteSpace: 'normal',
                }
              }}
            >
              <Typography variant="body2" sx={{ color: '#ef4444' }}>
                {error}
              </Typography>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              margin="normal"
              sx={{ 
                mb: 2.5,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: '#ffffff',
                  fontSize: '1rem',
                  fontWeight: 500,
                  transition: 'all 0.3s ease',
                  color: '#000000',
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                    borderWidth: 1.5,
                  },
                  '&:hover': {
                    backgroundColor: '#fafafa',
                    '& fieldset': {
                      borderColor: '#000000',
                    },
                  },
                  '&.Mui-focused': {
                    backgroundColor: '#ffffff',
                    boxShadow: '0 0 0 3px rgba(0, 0, 0, 0.1)',
                    '& fieldset': {
                      borderColor: '#000000',
                      borderWidth: 2,
                    },
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#666666',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  '&.Mui-focused': {
                    color: '#000000',
                    fontWeight: 600,
                  },
                },
                '& .MuiInputBase-input': {
                  color: '#000000',
                  fontWeight: 500,
                  padding: '14px 16px',
                  '&::placeholder': {
                    color: '#999999',
                    opacity: 1,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: '#000000', fontSize: 22 }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              margin="normal"
              sx={{ 
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  backgroundColor: '#ffffff',
                  fontSize: '1rem',
                  fontWeight: 500,
                  transition: 'all 0.3s ease',
                  color: '#000000',
                  '& fieldset': {
                    borderColor: '#e0e0e0',
                    borderWidth: 1.5,
                  },
                  '&:hover': {
                    backgroundColor: '#fafafa',
                    '& fieldset': {
                      borderColor: '#000000',
                    },
                  },
                  '&.Mui-focused': {
                    backgroundColor: '#ffffff',
                    boxShadow: '0 0 0 3px rgba(0, 0, 0, 0.1)',
                    '& fieldset': {
                      borderColor: '#000000',
                      borderWidth: 2,
                    },
                  },
                },
                '& .MuiInputLabel-root': {
                  color: '#666666',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  '&.Mui-focused': {
                    color: '#000000',
                    fontWeight: 600,
                  },
                },
                '& .MuiInputBase-input': {
                  color: '#000000',
                  fontWeight: 500,
                  padding: '14px 16px',
                  '&::placeholder': {
                    color: '#999999',
                    opacity: 1,
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: '#000000', fontSize: 22 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ 
                        color: '#666666',
                        '&:hover': {
                          color: '#000000',
                          backgroundColor: '#f5f5f5',
                        },
                      }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                borderRadius: 2,
                background: '#000000',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '1.1rem',
                textTransform: 'none',
                letterSpacing: 0.5,
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                transition: 'all 0.2s ease',
                '&:hover': {
                  background: '#333333',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.3)',
                  transform: 'translateY(-2px)',
                },
                '&:active': {
                  transform: 'translateY(0px)',
                },
                '&.Mui-disabled': {
                  background: '#e0e0e0',
                  color: '#999999',
                  boxShadow: 'none',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: '#ffffff' }} />
              ) : (
                'Se Connecter'
              )}
            </Button>
          </form>

          {/* Footer */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography
              variant="body2"
              sx={{
                color: '#666666',
                fontSize: '0.85rem',
                letterSpacing: 0.5,
              }}
            >
              Accès administrateur sécurisé
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default AdminLogin;

