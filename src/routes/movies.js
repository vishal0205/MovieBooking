const express = require('express');
const router = express.Router();
const {
    getAllMovies,
    getMovie,
    showAddMovie,
    addMovie,
    showEditMovie,
    updateMovie,
    deleteMovie,
    getAdminMovies
} = require('../controllers/movieController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/', getAllMovies);
router.get('/:id', getMovie);

// Admin routes (we'll add admin middleware later)
router.get('/admin/movies', protect, getAdminMovies);
router.get('/admin/movies/add', protect, showAddMovie);
router.post('/admin/movies', protect, addMovie);
router.get('/admin/movies/:id/edit', protect, showEditMovie);
router.put('/admin/movies/:id', protect, updateMovie);
router.delete('/admin/movies/:id', protect, deleteMovie);

module.exports = router;
