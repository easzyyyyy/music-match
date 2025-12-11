const mongoose = require('mongoose');
const User = require('@/models/User');

/**
 * Middleware to validate that req.user.userId is a valid MongoDB ObjectId and that the user exists.
 * Assumes authMiddleware has already run and set req.user.userId.
 * Returns 401 if user doesn't exist (treat as invalid auth).
 */
const validateUserId = async (req, res, next) => {
    const userId = req.user.userId;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
    }

    // Check if user actually exists
    const user = await User.findById(userId);
    if (!user) {
        return res.status(401).json({ message: 'User not found' });
    }

    next();
};

module.exports = validateUserId;
