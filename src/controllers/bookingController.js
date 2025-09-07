const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const User = require('../models/User');
const { sendBookingConfirmation, sendBookingCancellation } = require('../utils/email');

// @desc    Show booking form for a movie
// @route   GET /bookings/new/:movieId
// @access  Private
const showBookingForm = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.movieId);
        
        if (!movie) {
            return res.status(404).render('error', {
                title: 'Movie Not Found',
                message: 'The movie you are trying to book does not exist.',
                user: req.user
            });
        }

        // Generate available showtimes (next 7 days)
        const showtimes = generateShowtimes();
        
        res.render('bookings/new', {
            title: `Book Tickets - ${movie.title}`,
            user: req.user,
            movie,
            showtimes
        });
    } catch (error) {
        console.error('Show booking form error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load booking page',
            user: req.user
        });
    }
};

// @desc    Show seat selection
// @route   GET /bookings/seats/:movieId
// @access  Private
const showSeatSelection = async (req, res) => {
    try {
        const { movieId } = req.params;
        const { date, time } = req.query;
        
        console.log('Received date:', date, 'time:', time); // Debug log
        
        if (!date || !time) {
            return res.status(400).render('error', {
                title: 'Invalid Request',
                message: 'Date and time are required',
                user: req.user
            });
        }
        
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).render('error', {
                title: 'Movie Not Found',
                message: 'Movie not found',
                user: req.user
            });
        }

        // Validate and parse date
        const showDate = new Date(date);
        if (isNaN(showDate.getTime())) {
            return res.status(400).render('error', {
                title: 'Invalid Date',
                message: 'Invalid date format provided',
                user: req.user
            });
        }

        // Get already booked seats for this showtime
        const bookedSeats = await getBookedSeats(movieId, date, time);
        
        res.render('bookings/seats', {
            title: `Select Seats - ${movie.title}`,
            user: req.user,
            movie,
            showtime: { date, time },
            bookedSeats: JSON.stringify(bookedSeats)
        });
    } catch (error) {
        console.error('Show seat selection error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to load seat selection',
            user: req.user
        });
    }
};

// Updated helper function with better date handling
async function getBookedSeats(movieId, dateString, time) {
    try {
        console.log('Getting booked seats for:', { movieId, dateString, time }); // Debug log
        
        // Parse the date string properly
        const showDate = new Date(dateString);
        
        // Set time to start and end of day to catch all bookings for that date
        const startOfDay = new Date(showDate);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(showDate);
        endOfDay.setHours(23, 59, 59, 999);
        
        console.log('Searching between:', startOfDay, 'and', endOfDay); // Debug log
        
        const bookings = await Booking.find({
            movie: movieId,
            'showtime.date': {
                $gte: startOfDay,
                $lte: endOfDay
            },
            'showtime.time': time,
            bookingStatus: { $in: ['confirmed', 'pending'] }
        });

        console.log('Found bookings:', bookings.length); // Debug log

        const bookedSeats = [];
        bookings.forEach(booking => {
            bookedSeats.push(...booking.seats);
        });

        console.log('Booked seats:', bookedSeats); // Debug log
        return bookedSeats;
    } catch (error) {
        console.error('Error getting booked seats:', error);
        return []; // Return empty array on error
    }
}

// @desc    Create booking
// @route   POST /bookings
// @access  Private
const createBooking = async (req, res) => {
    try {
        const {
            movieId,
            showDate,
            showTime,
            selectedSeats,
            totalAmount
        } = req.body;

        console.log('Creating booking with:', { movieId, showDate, showTime, selectedSeats, totalAmount });

        // Validate movie exists
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        // Parse selected seats
        const seats = JSON.parse(selectedSeats);
        
        // Validate and parse show date
        const parsedShowDate = new Date(showDate);
        if (isNaN(parsedShowDate.getTime())) {
            return res.status(400).json({ message: 'Invalid show date' });
        }
        
        // Check if seats are still available
        const bookedSeats = await getBookedSeats(movieId, showDate, showTime);
        const conflictingSeats = seats.filter(seat => 
            bookedSeats.some(booked => booked.seatId === seat.seatId)
        );

        if (conflictingSeats.length > 0) {
            return res.status(400).json({ 
                message: 'Some selected seats are no longer available',
                conflictingSeats 
            });
        }

        // Create booking with properly formatted date
        const booking = new Booking({
            user: req.user._id,
            movie: movieId,
            showtime: {
                date: parsedShowDate,
                time: showTime
            },
            seats: seats,
            totalSeats: seats.length,
            ticketPrice: movie.price,
            totalAmount: parseFloat(totalAmount),
            bookingStatus: 'confirmed',
            paymentStatus: 'completed'
        });

        await booking.save();
        console.log('Booking created:', booking._id);

        // Populate the booking for response
        await booking.populate(['user', 'movie']);

        // Send confirmation email - ADD THIS
        try {
            await sendBookingConfirmation(
                req.user.email, 
                req.user.name, 
                booking, 
                movie
            );
        } catch (emailError) {
            console.error('Email sending failed:', emailError);
            // Don't fail the booking if email fails
        }

        res.status(201).json({
            message: 'Booking created successfully! Confirmation email sent.',
            booking,
            redirectUrl: `/bookings/${booking._id}`
        });

    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({ message: 'Unable to create booking', error: error.message });
    }
};

// @desc    Get user bookings
// @route   GET /bookings
// @access  Private
const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('movie')
            .sort({ createdAt: -1 });

        res.render('bookings/list', {
            title: 'My Bookings',
            user: req.user,
            bookings
        });
    } catch (error) {
        console.error('Get user bookings error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch bookings',
            user: req.user
        });
    }
};

// @desc    Get booking details
// @route   GET /bookings/:id
// @access  Private
const getBookingDetails = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate('user')
            .populate('movie');

        if (!booking) {
            return res.status(404).render('error', {
                title: 'Booking Not Found',
                message: 'The booking you are looking for does not exist.',
                user: req.user
            });
        }

        // Check if user owns this booking
        if (booking.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).render('error', {
                title: 'Access Denied',
                message: 'You do not have permission to view this booking.',
                user: req.user
            });
        }

        res.render('bookings/detail', {
            title: `Booking Details - ${booking.bookingId}`,
            user: req.user,
            booking
        });
    } catch (error) {
        console.error('Get booking details error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch booking details',
            user: req.user
        });
    }
};

// @desc    Cancel booking
// @route   PUT /bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate(['movie', 'user']);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Check if user owns this booking
        if (booking.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Check if booking can be cancelled (e.g., at least 2 hours before show)
        const showDateTime = new Date(booking.showtime.date);
        const now = new Date();
        const timeDiff = showDateTime - now;
        const hoursDiff = timeDiff / (1000 * 60 * 60);

        if (hoursDiff < 2) {
            return res.status(400).json({ 
                message: 'Booking cannot be cancelled less than 2 hours before the show' 
            });
        }

        booking.bookingStatus = 'cancelled';
        await booking.save();

        // Send cancellation email - ADD THIS
        try {
            await sendBookingCancellation(
                booking.user.email,
                booking.user.name,
                booking,
                booking.movie
            );
        } catch (emailError) {
            console.error('Cancellation email sending failed:', emailError);
            // Don't fail the cancellation if email fails
        }

        res.json({ message: 'Booking cancelled successfully! Confirmation email sent.' });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ message: 'Unable to cancel booking' });
    }
};

// Helper function to generate showtimes
function generateShowtimes() {
    const showtimes = [];
    const times = ['10:00 AM', '1:00 PM', '4:00 PM', '7:00 PM', '10:00 PM'];
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        
        showtimes.push({
            date: date.toISOString().split('T'),
            displayDate: date.toLocaleDateString(),
            times: times
        });
    }
    
    return showtimes;
}

// Helper function to get booked seats
async function getBookedSeats(movieId, date, time) {
    const bookings = await Booking.find({
        movie: movieId,
        'showtime.date': new Date(date),
        'showtime.time': time,
        bookingStatus: { $in: ['confirmed', 'pending'] }
    });

    const bookedSeats = [];
    bookings.forEach(booking => {
        bookedSeats.push(...booking.seats);
    });

    return bookedSeats;
}

module.exports = {
    showBookingForm,
    showSeatSelection,
    createBooking,
    getUserBookings,
    getBookingDetails,
    cancelBooking
};
