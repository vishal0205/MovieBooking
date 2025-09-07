const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const User = require('../models/User');

// @desc    Show admin dashboard with analytics
// @route   GET /admin/dashboard
// @access  Private (Admin only)
const showAdminDashboard = async (req, res) => {
    try {
        // Basic stats
        const totalBookings = await Booking.countDocuments();
        const totalMovies = await Movie.countDocuments();
        const totalUsers = await User.countDocuments();
        const confirmedBookings = await Booking.countDocuments({ bookingStatus: 'confirmed' });
        const cancelledBookings = await Booking.countDocuments({ bookingStatus: 'cancelled' });

        // Revenue calculation
        const revenueResult = await Booking.aggregate([
            { $match: { bookingStatus: 'confirmed', paymentStatus: 'completed' } },
            { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult.totalRevenue : 0;

        // Daily bookings for last 7 days
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const dailyBookings = await Booking.aggregate([
            { $match: { createdAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    count: { $sum: 1 },
                    revenue: { $sum: '$totalAmount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);

        // Top movies by bookings
        const topMovies = await Booking.aggregate([
            { $match: { bookingStatus: 'confirmed' } },
            { $group: { _id: '$movie', bookings: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
            { $lookup: { from: 'movies', localField: '_id', foreignField: '_id', as: 'movieDetails' } },
            { $unwind: '$movieDetails' },
            { $sort: { bookings: -1 } },
            { $limit: 5 }
        ]);

        // Recent bookings
        const recentBookings = await Booking.find()
            .populate(['user', 'movie'])
            .sort({ createdAt: -1 })
            .limit(10);

        // User growth (new users per day for last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const userGrowth = await User.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' },
                        day: { $dayOfMonth: '$createdAt' }
                    },
                    newUsers: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
        ]);

        res.render('admin/dashboard', {
            title: 'Admin Dashboard',
            user: req.user,
            stats: {
                totalBookings,
                totalMovies,
                totalUsers,
                confirmedBookings,
                cancelledBookings,
                totalRevenue
            },
            dailyBookings,
            topMovies,
            recentBookings,
            userGrowth: JSON.stringify(userGrowth),
            dailyBookingsChart: JSON.stringify(dailyBookings)
        });
    } catch (error) {
        console.error('Admin dashboard error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load admin dashboard',
            user: req.user
        });
    }
};

module.exports = {
    showAdminDashboard
};
