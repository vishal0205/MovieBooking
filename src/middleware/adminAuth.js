// Check if user is admin
const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    
    return res.status(403).render('error', {
        title: 'Access Denied',
        message: 'You do not have admin privileges to access this page.',
        user: req.user || null  // Make sure user is always passed
    });
};

module.exports = { isAdmin };
