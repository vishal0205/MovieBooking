const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User is required']
    },
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: [true, 'Movie is required']
    },
    showtime: {
        date: {
            type: Date,
            required: [true, 'Show date is required']
        },
        time: {
            type: String,
            required: [true, 'Show time is required']
        }
    },
    seats: [{
        row: {
            type: String,
            required: true
        },
        number: {
            type: Number,
            required: true
        },
        seatId: {
            type: String,
            required: true
        }
    }],
    totalSeats: {
        type: Number,
        required: true
    },
    ticketPrice: {
        type: Number,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    bookingStatus: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    paymentId: {
        type: String
    },
    bookingDate: {
        type: Date,
        default: Date.now
    },
    bookingId: {
        type: String,
        unique: true
    }
}, {
    timestamps: true
});

// Generate booking ID before saving
bookingSchema.pre('save', function(next) {
    if (!this.bookingId) {
        const timestamp = Date.now().toString();
        const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        this.bookingId = `BK${timestamp}${randomNum}`;
    }
    next();
});

// Virtual for formatted booking date
bookingSchema.virtual('formattedBookingDate').get(function() {
    return this.bookingDate.toLocaleDateString();
});

// Virtual for formatted showtime
bookingSchema.virtual('formattedShowtime').get(function() {
    return `${this.showtime.date.toLocaleDateString()} at ${this.showtime.time}`;
});

// Index for better performance
bookingSchema.index({ user: 1, bookingDate: -1 });
bookingSchema.index({ movie: 1, 'showtime.date': 1, 'showtime.time': 1 });
bookingSchema.index({ bookingId: 1 });

// Ensure virtual fields are serialized
bookingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema);
