const express = require('express');
const { getMetaPixelId } = require('../controllers/configController');

const router = express.Router();

// Public route - no authentication needed
router.get('/meta-pixel-id', getMetaPixelId);

module.exports = router;
