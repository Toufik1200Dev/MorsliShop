import {
  Box,
  Container,
  Typography,
  Stack,
  IconButton,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import {
  Instagram,
  Phone,
  LocationOn,
  Email,
  Facebook,
  WhatsApp,
} from "@mui/icons-material";

export default function Contact() {
  return (
    <Box sx={{ 
      background: '#ffffff', 
      minHeight: '100vh', 
      color: '#000000',
      pt: { xs: 10, sm: 12 },
      pb: 8
    }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography 
            variant="h2" 
            sx={{ 
              fontWeight: 900, 
              mb: 2,
              fontSize: { xs: '2rem', sm: '3rem', md: '4rem' },
              color: '#000000',
            }}
          >
            Contactez-nous
          </Typography>
          <Typography 
            variant="h6" 
            sx={{ 
              color: '#666666',
              maxWidth: '600px',
              mx: 'auto',
              fontSize: { xs: '1rem', sm: '1.1rem' }
            }}
          >
            Nous sommes là pour répondre à toutes vos questions
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Contact Cards */}
          <Grid item xs={12} md={6}>
            <Card sx={{ 
              background: '#ffffff',
              border: '1px solid #e0e0e0',
              borderRadius: 3,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              height: '100%',
            }}>
              <CardContent sx={{ p: 4 }}>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 800,
                    mb: 4,
                    color: '#000000',
                    textAlign: 'center'
                  }}
                >
                  Informations de Contact
                </Typography>
                
                <Stack spacing={3}>
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    background: '#f5f5f5',
                    border: '1px solid #e0e0e0',
                  }}>
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      background: '#000000',
                      border: '1px solid #000000',
                    }}>
                      <Phone sx={{ color: '#ffffff', fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666666', mb: 0.5 }}>
                        Téléphone
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                        +213 672 108 091
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    background: '#f5f5f5',
                    border: '1px solid #e0e0e0',
                  }}>
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      background: '#000000',
                      border: '1px solid #000000',
                    }}>
                      <Phone sx={{ color: '#ffffff', fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666666', mb: 0.5 }}>
                        Téléphone
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                        +213 792 390 974
                      </Typography>
                    </Box>
                  </Box>

                  <Box 
                    component="a"
                    href="https://wa.me/213557862386"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 2,
                      p: 2,
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: '#e8f5e9',
                        borderColor: '#25D366',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(37, 211, 102, 0.2)',
                      },
                    }}
                  >
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      background: '#25D366',
                      border: '1px solid #25D366',
                    }}>
                      <WhatsApp sx={{ color: '#ffffff', fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666666', mb: 0.5 }}>
                        WhatsApp
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                        +213 557 862 386
                      </Typography>
                    </Box>
                  </Box>

                  <Box 
                    component="a"
                    href="mailto:morslisport97@gmail.com"
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 2,
                      p: 2,
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                      textDecoration: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: '#e3f2fd',
                        borderColor: '#1976d2',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(25, 118, 210, 0.2)',
                      },
                    }}
                  >
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      background: '#1976d2',
                      border: '1px solid #1976d2',
                    }}>
                      <Email sx={{ color: '#ffffff', fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666666', mb: 0.5 }}>
                        Email
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600 }}>
                        morslisport97@gmail.com
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    p: 2,
                    borderRadius: 2,
                    background: '#f5f5f5',
                    border: '1px solid #e0e0e0',
                  }}>
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      background: '#000000',
                      border: '1px solid #000000',
                    }}>
                      <LocationOn sx={{ color: '#ffffff', fontSize: 24 }} />
                    </Box>
                    <Box>
                      <Typography variant="body2" sx={{ color: '#666666', mb: 0.5 }}>
                        Localisation
                      </Typography>
                      <Typography variant="h6" sx={{ color: '#000000', fontWeight: 600, lineHeight: 1.4 }}>
                        Lhamiz, Alger
                        <br />
                        <span style={{ fontSize: '0.9em', fontWeight: 500 }}>Algeria</span>
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Social Media & Hours */}
          <Grid item xs={12} md={6}>
            <Stack spacing={4}>
              {/* Social Media */}
              <Card sx={{ 
                background: '#ffffff',
                border: '1px solid #e0e0e0',
                borderRadius: 3,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontWeight: 800,
                      mb: 3,
                      color: '#000000',
                      textAlign: 'center'
                    }}
                  >
                    Suivez-nous
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <IconButton
                      component="a"
                      href="https://www.facebook.com/morslisportshop/"
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        background: "#1877F2",
                        color: "white",
                        width: 60,
                        height: 60,
                        boxShadow: '0 4px 20px rgba(24, 119, 242, 0.4)',
                        "&:hover": {
                          transform: 'scale(1.1)',
                          boxShadow: '0 6px 30px rgba(24, 119, 242, 0.6)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <Facebook sx={{ fontSize: 32 }} />
                    </IconButton>
                    <IconButton
                      component="a"
                      href="https://www.instagram.com/morsli_sport.shop?igsh=MXg5bzIxMjFvOGluMA=="
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        background: "linear-gradient(45deg, #f09433 0%,#e6683c 25%,#dc2743 50%,#cc2366 75%,#bc1888 100%)",
                        color: "white",
                        width: 60,
                        height: 60,
                        boxShadow: '0 4px 20px rgba(220, 38, 67, 0.4)',
                        "&:hover": {
                          transform: 'scale(1.1)',
                          boxShadow: '0 6px 30px rgba(220, 38, 67, 0.6)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <Instagram sx={{ fontSize: 32 }} />
                    </IconButton>
                    <IconButton
                      component="a"
                      href="https://wa.me/213557862386"
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        background: "#25D366",
                        color: "white",
                        width: 60,
                        height: 60,
                        boxShadow: '0 4px 20px rgba(37, 211, 102, 0.4)',
                        "&:hover": {
                          transform: 'scale(1.1)',
                          boxShadow: '0 6px 30px rgba(37, 211, 102, 0.6)',
                        },
                        transition: 'all 0.3s ease',
                      }}
                    >
                      <WhatsApp sx={{ fontSize: 32 }} />
                    </IconButton>
                    <IconButton
                      sx={{
                        background: "#000000",
                        color: "white",
                        width: 60,
                        height: 60,
                        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                        "&:hover": {
                          transform: 'scale(1.1)',
                          boxShadow: '0 6px 30px rgba(0, 0, 0, 0.6)',
                        },
                        transition: 'all 0.3s ease',
                        cursor: 'default',
                      }}
                      disabled
                    >
                      <svg
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                      </svg>
                    </IconButton>
                  </Box>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      textAlign: 'center', 
                      color: '#666666',
                      fontWeight: 600,
                      mb: 1
                    }}
                  >
                    @morsli_sport.shop
                  </Typography>
                </CardContent>
              </Card>

              {/* Business Hours */}
              <Card sx={{ 
                background: '#ffffff',
                border: '1px solid #e0e0e0',
                borderRadius: 3,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography 
                    variant="h5" 
                    sx={{ 
                      fontWeight: 800,
                      mb: 3,
                      color: '#000000',
                      textAlign: 'center'
                    }}
                  >
                    Heures d'ouverture
                  </Typography>
                  <Stack spacing={2}>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Lundi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Mardi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Mercredi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Jeudi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Vendredi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        Fermé
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Samedi
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      p: 2, 
                      borderRadius: 2,
                      background: '#f5f5f5',
                      border: '1px solid #e0e0e0',
                    }}>
                      <Typography variant="body1" sx={{ color: '#000000', fontWeight: 600 }}>
                        Dimanche
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#666666' }}>
                        8:00 - 18:00
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
