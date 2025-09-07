const User = require('../models/User');
const Movie = require('../models/Movie');
const Booking = require('../models/Booking'); // This import was missing!

// @desc    Show dashboard
// @route   GET /dashboard
// @access  Private
const showDashboard = async (req, res) => {
    try {
        // Get user stats (we'll expand this later with bookings)
        const totalUsers = await User.countDocuments();
        const totalMovies = await Movie.countDocuments({ isActive: true });
        const userBookings = await Booking.countDocuments({ user: req.user._id });
        
        res.render('dashboard/index', {
            title: 'Dashboard',
            user: req.user,
            stats: {
                totalUsers: req.user.role === 'admin' ? totalUsers : null,
                totalMovies,
                totalBookings: userBookings
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load dashboard',
            user: req.user || null
        });
    }
};

// @desc    Show user profile
// @route   GET /profile
// @access  Private
const showProfile = async (req, res) => {
    try {
        res.render('dashboard/profile', {
            title: 'My Profile',
            user: req.user
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load profile',
            user: req.user || null
        });
    }
};

module.exports = {
    showDashboard,
    showProfile
};
