/**
 * Configuration Controller
 * Returns public configuration values that the frontend needs
 */

/**
 * Get Meta Pixel ID from environment variables
 * @route GET /api/config/meta-pixel-id
 * @access Public
 */
const getMetaPixelId = (req, res) => {
  try {
    const pixelId = process.env.META_PIXEL_ID || '1207218013516113';
    
    res.status(200).json({
      success: true,
      pixelId: pixelId,
    });
  } catch (error) {
    console.error('Error getting Meta Pixel ID:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get Meta Pixel ID',
      pixelId: '1207218013516113', // Fallback
    });
  }
};

module.exports = {
  getMetaPixelId,
};
