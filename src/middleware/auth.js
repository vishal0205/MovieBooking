const jwt = require('jsonwebtoken');
const User = require('../models/User');

// @desc    Protect routes - verify JWT token
const protect = async (req, res, next) => {
    let token;

    // Check for token in cookies first, then headers
    if (req.cookies.token) {
        token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[21];
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).render('auth/login', {
            title: 'Login',
            error: 'Access denied. Please login to continue.',
            email: ''
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from the token (exclude password)
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).render('auth/login', {
                title: 'Login',
                error: 'User no longer exists. Please login again.',
                email: ''
            });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Token verification error:', error);
        
        // Clear invalid token
        res.clearCookie('token');
        
        return res.status(401).render('auth/login', {
            title: 'Login',
            error: 'Invalid token. Please login again.',
            email: ''
        });
    }
};

// @desc    Check if user is logged in (for conditional rendering)
const checkAuth = async (req, res, next) => {
    let token;

    if (req.cookies.token) {
        token = req.cookies.token;
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.userId).select('-password');
            
            if (user) {
                req.user = user;
            }
        } catch (error) {
            // Token is invalid, but continue anyway
            res.clearCookie('token');
        }
    }

    next();
};

module.exports = { protect, checkAuth };
