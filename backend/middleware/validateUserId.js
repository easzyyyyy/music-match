const mongoose = require('mongoose');

/**
 * Middleware to validate that req.user.userId is a valid MongoDB ObjectId.
 * Assumes authMiddleware has already run and set req.user.userId.
 */
const validateUserId = (req, res, next) => {
    const userId = req.user.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }

    next();
};

module.exports = validateUserId;
