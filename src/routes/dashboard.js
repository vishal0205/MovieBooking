const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { showDashboard, showProfile } = require('../controllers/dashboardController');

// All dashboard routes require authentication
router.use(protect);

// Dashboard home
router.get('/', showDashboard);

// User profile
router.get('/profile', showProfile);

module.exports = router;
