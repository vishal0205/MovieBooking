require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const { checkAuth } = require('./src/middleware/auth');

// Import Movie model
const Movie = require('./src/models/Movie');

const app = express();
const PORT = process.env.PORT || 3000;
// MongoDB Connection
const mongoString = process.env.DATABASE_URL || 'mongodb://localhost:27017/moviebooking';

mongoose.connect(mongoString)
    .then(() => {
        console.log('✅ Database Connected Successfully');
    })
    .catch((error) => {
        console.log('❌ Database Connection Error:', error);
    });

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(methodOverride('_method'));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Check authentication for all routes
app.use(checkAuth);

// Routes
app.use('/auth', require('./src/routes/auth'));
app.use('/dashboard', require('./src/routes/dashboard'));
app.use('/movies', require('./src/routes/movies'));
app.use('/admin', require('./src/routes/admin'));
app.use('/bookings', require('./src/routes/bookings'));

// Home route
app.get('/', async (req, res) => {
    try {
        const message = req.query.message;
        const error = req.query.error;
        
        // Fetch active movies for carousel
        const movies = await Movie.find({ 
            isActive: true,
            releaseDate: { $lte: new Date() }
        })
        .sort({ createdAt: -1 })
        .limit(5);
        
        res.render('index', { 
            title: 'Movie Booking System',
            user: req.user || null,
            message,
            error,
            movies
        });
    } catch (error) {
        console.error('Home page error:', error);
        res.render('index', { 
            title: 'Movie Booking System',
            user: req.user || null,
            message: null,
            error: 'Unable to load movies',
            movies: []
        });
    }
});

// 404 Handler - FIXED (no more * wildcard)
app.use((req, res, next) => {
    res.status(404).render('error', {
        title: 'Page Not Found',
        message: `The page "${req.originalUrl}" you are looking for does not exist.`,
        user: req.user || null
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Global error:', err);
    res.status(err.status || 500).render('error', {
        title: 'Something went wrong',
        message: process.env.NODE_ENV === 'production' 
            ? 'An unexpected error occurred. Please try again later.'
            : err.message,
        user: req.user || null
    });
});



// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
