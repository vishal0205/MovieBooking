const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Movie title is required'],
        trim: true,
        minlength: [1, 'Title must be at least 1 character']
    },
    description: {
        type: String,
        required: [true, 'Movie description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters']
    },
    genres: [{ // Changed from 'genre' to 'genres' array
        type: String,
        enum: ['Action', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller', 'Animation', 'Documentary', 'Adventure', 'Fantasy', 'Crime', 'Mystery']
    }],
    director: {
        type: String,
        required: [true, 'Director name is required'],
        trim: true
    },
    cast: [{
        type: String,
        trim: true
    }],
    duration: {
        type: Number,
        required: [true, 'Movie duration is required'],
        min: [1, 'Duration must be at least 1 minute']
    },
    rating: {
        type: String,
        enum: ['U', 'U/A', 'A', 'R'],
        required: [true, 'Movie rating is required']
    },
    releaseDate: {
        type: Date,
        required: [true, 'Release date is required']
    },
    language: {
        type: String,
        required: [true, 'Language is required'],
        trim: true
    },
    poster: {
        type: String,
        default: 'https://via.placeholder.com/300x450?text=No+Poster'
    },
    trailer: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: [true, 'Ticket price is required'],
        min: [0, 'Price cannot be negative']
    },
    isActive: {
        type: Boolean,
        default: true
    },
        carouselTitle: {
        type: String,
        trim: true,
    },
    carouselDescription: {
        type: String,
        trim: true,
        maxlength: [200, 'Carousel description cannot exceed 200 characters']
    }, 
    showInCarousel: {
        type: Boolean,
         default: true
    },
    showtimes: [{
        date: {
            type: Date,
            required: true
        },
        times: [{
            time: {
                type: String,
                required: true
            },
            availableSeats: {
                type: Number,
                default: 100
            },
            totalSeats: {
                type: Number,
                default: 100
            }
        }]
    }]
}, {
    timestamps: true
});

// Index for better search performance
movieSchema.index({ title: 'text', description: 'text' });
movieSchema.index({ genres: 1 }); // Updated index
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ isActive: 1 });

// Virtual for formatted duration
movieSchema.virtual('formattedDuration').get(function() {
    const hours = Math.floor(this.duration / 60);
    const minutes = this.duration % 60;
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
});

// Virtual for status based on release date
movieSchema.virtual('status').get(function() {
    const today = new Date();
    const releaseDate = new Date(this.releaseDate);
    
    if (releaseDate > today) {
        return 'Coming Soon';
    } else {
        return 'Now Showing';
    }
});

// Virtual for formatted genres
movieSchema.virtual('formattedGenres').get(function() {
    return this.genres ? this.genres.join(', ') : '';
});

// Ensure virtual fields are serialized
movieSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Movie', movieSchema);
