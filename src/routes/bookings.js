const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    showBookingForm,
    showSeatSelection,
    createBooking,
    getUserBookings,
    getBookingDetails,
    cancelBooking
} = require('../controllers/bookingController');

// All booking routes require authentication
router.use(protect);

// Booking routes
router.get('/', getUserBookings);
router.get('/new/:movieId', showBookingForm);
router.get('/seats/:movieId', showSeatSelection);
router.post('/', createBooking);
router.get('/:id', getBookingDetails);
router.put('/:id/cancel', cancelBooking);

module.exports = router;
