const Movie = require('../models/Movie');

// @desc    Get all movies
// @route   GET /movies
// @access  Public
const getAllMovies = async (req, res) => {
    try {
        const { genre, search, status } = req.query;
        let query = { isActive: true };

        // Filter by genre - now works with arrays
        if (genre && genre !== 'all') {
            query.genres = { $in: [genre] }; // Updated for array search
        }

        // Search functionality
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { director: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by status (now showing / coming soon)
        if (status === 'now-showing') {
            query.releaseDate = { $lte: new Date() };
        } else if (status === 'coming-soon') {
            query.releaseDate = { $gt: new Date() };
        }

        const movies = await Movie.find(query)
            .sort({ releaseDate: -1 })
            .select('-__v');

        res.render('movies/list', {
            title: 'Movies',
            user: req.user,
            movies,
            currentGenre: genre || 'all',
            searchQuery: search || '',
            currentStatus: status || 'all'
        });
    } catch (error) {
        console.error('Get movies error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch movies'
        });
    }
};

// @desc    Get single movie
// @route   GET /movies/:id
// @access  Public
const getMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).render('error', {
                title: 'Movie Not Found',
                message: 'The movie you are looking for does not exist.'
            });
        }

        res.render('movies/detail', {
            title: movie.title,
            user: req.user,
            movie
        });
    } catch (error) {
        console.error('Get movie error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch movie details'
        });
    }
};

// @desc    Show add movie form
// @route   GET /admin/movies/add
// @access  Private (Admin only)
const showAddMovie = (req, res) => {
    res.render('admin/add-movie', {
        title: 'Add Movie',
        user: req.user,
        movie: {},
        errors: {}
    });
};

// @desc    Add new movie
// @route   POST /admin/movies
// @access  Private (Admin only)
const addMovie = async (req, res) => {
    try {
        const {
            title, description, genres, director, cast, duration, rating, // Updated to use 'genres'
            releaseDate, language, poster, trailer, price
        } = req.body;

        // Convert cast string to array
        const castArray = cast ? cast.split(',').map(actor => actor.trim()).filter(actor => actor) : [];
        
        // Handle genres array - if single value, convert to array
        let genresArray = [];
        if (genres) {
            if (Array.isArray(genres)) {
                genresArray = genres;
            } else {
                genresArray = [genres];
            }
        }

        const movie = new Movie({
            title,
            description,
            genres: genresArray, // Updated
            director,
            cast: castArray,
            duration: parseInt(duration),
            rating,
            releaseDate: new Date(releaseDate),
            language,
            poster: poster || undefined,
            trailer,
            price: parseFloat(price)
        });

        await movie.save();
        res.redirect('/admin/movies?success=Movie added successfully');
    } catch (error) {
        console.error('Add movie error:', error);
        
        let errors = {};
        if (error.name === 'ValidationError') {
            Object.keys(error.errors).forEach(key => {
                errors[key] = error.errors[key].message;
            });
        }

        res.render('admin/add-movie', {
            title: 'Add Movie',
            user: req.user,
            movie: req.body,
            errors
        });
    }
};

// @desc    Show edit movie form
// @route   GET /admin/movies/:id/edit
// @access  Private (Admin only)
const showEditMovie = async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);

        if (!movie) {
            return res.status(404).render('error', {
                title: 'Movie Not Found',
                message: 'The movie you are looking for does not exist.'
            });
        }

        // Format date for input field
        movie.releaseDate = movie.releaseDate.toISOString().split('T')[0];
        movie.cast = movie.cast.join(', ');

        res.render('admin/edit-movie', {
            title: 'Edit Movie',
            user: req.user,
            movie,
            errors: {}
        });
    } catch (error) {
        console.error('Show edit movie error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch movie details'
        });
    }
};

// @desc    Update movie
// @route   PUT /admin/movies/:id
// @access  Private (Admin only)
const updateMovie = async (req, res) => {
    try {
        const {
            title, description, genres, director, cast, duration, rating, // Updated
            releaseDate, language, poster, trailer, price, isActive
        } = req.body;

        const castArray = cast ? cast.split(',').map(actor => actor.trim()).filter(actor => actor) : [];
        
        // Handle genres array
        let genresArray = [];
        if (genres) {
            if (Array.isArray(genres)) {
                genresArray = genres;
            } else {
                genresArray = [genres];
            }
        }

        const updatedMovie = await Movie.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                genres: genresArray, // Updated
                director,
                cast: castArray,
                duration: parseInt(duration),
                rating,
                releaseDate: new Date(releaseDate),
                language,
                poster: poster || 'https://via.placeholder.com/300x450?text=No+Poster',
                trailer,
                price: parseFloat(price),
                isActive: isActive === 'on'
            },
            { new: true, runValidators: true }
        );

        if (!updatedMovie) {
            return res.status(404).render('error', {
                title: 'Movie Not Found',
                message: 'The movie you are looking for does not exist.'
            });
        }

        res.redirect('/admin/movies?success=Movie updated successfully');
    } catch (error) {
        console.error('Update movie error:', error);
        
        let errors = {};
        if (error.name === 'ValidationError') {
            Object.keys(error.errors).forEach(key => {
                errors[key] = error.errors[key].message;
            });
        }

        const movie = await Movie.findById(req.params.id);
        if (movie) {
            movie.releaseDate = movie.releaseDate.toISOString().split('T')[0];
            movie.cast = movie.cast.join(', ');
        }

        res.render('admin/edit-movie', {
            title: 'Edit Movie',
            user: req.user,
            movie: movie || req.body,
            errors
        });
    }
};

// Other functions remain the same...
const deleteMovie = async (req, res) => {
    try {
        const movie = await Movie.findByIdAndDelete(req.params.id);

        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }

        res.redirect('/admin/movies?success=Movie deleted successfully');
    } catch (error) {
        console.error('Delete movie error:', error);
        res.status(500).redirect('/admin/movies?error=Unable to delete movie');
    }
};

const getAdminMovies = async (req, res) => {
    try {
        const { success, error } = req.query;
        const movies = await Movie.find().sort({ createdAt: -1 });

        res.render('admin/movies', {
            title: 'Manage Movies',
            user: req.user,
            movies,
            success,
            error
        });
    } catch (error) {
        console.error('Get admin movies error:', error);
        res.status(500).render('error', {
            title: 'Error',
            message: 'Unable to fetch movies'
        });
    }
};

module.exports = {
    getAllMovies,
    getMovie,
    showAddMovie,
    addMovie,
    showEditMovie,
    updateMovie,
    deleteMovie,
    getAdminMovies
};
