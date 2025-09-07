const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { isAdmin } = require('../middleware/adminAuth'); // Add this
const {
    getAdminMovies,
    showAddMovie,
    addMovie,
    showEditMovie,
    updateMovie,
    deleteMovie
} = require('../controllers/movieController');
const { showAdminDashboard } = require('../controllers/adminController');

// All admin routes require authentication AND admin role
router.use(protect);
router.use(isAdmin); // Add this middleware

// Admin dashboard
router.get('/dashboard', showAdminDashboard);

// Movies management
router.get('/movies', getAdminMovies);
router.get('/movies/add', showAddMovie);
router.post('/movies', addMovie);
router.get('/movies/:id/edit', showEditMovie);
router.put('/movies/:id', updateMovie);
router.delete('/movies/:id', deleteMovie);

module.exports = router;
