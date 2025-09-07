const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { 
        expiresIn: '24h' 
    });
};

// @desc    Register user
// @route   POST /auth/signup
// @access  Public
const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).render('auth/signup', {
                title: 'Sign Up',
                error: 'User with this email already exists',
                name,
                email
            });
        }

        // Create new user
        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        // Generate token
        const token = generateToken(user._id);

        // Set token in cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        res.redirect('/dashboard');

    } catch (error) {
        console.error('Signup error:', error);
        
        let errorMessage = 'An error occurred during registration';
        if (error.name === 'ValidationError') {
            errorMessage = Object.values(error.errors).message;
        }

        res.status(400).render('auth/signup', {
            title: 'Sign Up',
            error: errorMessage,
            name: req.body.name || '',
            email: req.body.email || ''
        });
    }
};

// @desc    Login user
// @route   POST /auth/login
// @access  Public
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password',
                email
            });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(400).render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password',
                email
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Set token in cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000 // 24 hours
        });

        res.redirect('/dashboard');

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).render('auth/login', {
            title: 'Login',
            error: 'An error occurred during login',
            email: req.body.email || ''
        });
    }
};

// @desc    Show signup form
// @route   GET /auth/signup
// @access  Public
const showSignup = (req, res) => {
    res.render('auth/signup', {
        title: 'Sign Up',
        error: null,
        name: '',
        email: ''
    });
};

// @desc    Show login form
// @route   GET /auth/login
// @access  Public
const showLogin = (req, res) => {
    res.render('auth/login', {
        title: 'Login',
        error: null,
        email: ''
    });
};


// @desc    Logout user
// @route   POST /auth/logout
// @access  Private
const logout = (req, res) => {
    try {
        // Clear the token cookie
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });

        res.redirect('/?message=You have been logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).redirect('/dashboard?error=Logout failed');
    }
};

// Update your exports to include logout
module.exports = {
    signup,
    login,
    showSignup,
    showLogin,
    logout  // Add this
};

