const express = require('express');
const router = express.Router();
const { signup, login, showSignup, showLogin, logout} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Show signup form
router.get('/signup', showSignup);

// Show login form
router.get('/login', showLogin);

// Process signup
router.post('/signup', signup);

// Process login
router.post('/login', login);

// Process logout and Protected routes
router.post('/logout', protect, logout);




module.exports = router;
