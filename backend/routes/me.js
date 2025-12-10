const express = require('express');
const router = express.Router();
const authMiddleware = require('@/middleware/auth');
const User = require('@/models/User');

// GET /me - user profile
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({
            username: user.username,
            avatar: user.avatar,
        });
    } catch (err) {
        next(err);
    }
});

// GET /me/top-tracks - user's top tracks from cached Spotify data
router.get('/top-tracks', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!user.spotifyData || !user.spotifyData.top5Tracks) {
            return res.status(404).json({ message: 'Spotify data not available' });
        }

        res.json({ items: user.spotifyData.top5Tracks });
    } catch (err) {
        next(err);
    }
});

// GET /me/top-artists - user's top artists from cached Spotify data
router.get('/top-artists', authMiddleware, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (!user.spotifyData || !user.spotifyData.top5Artists) {
            return res.status(404).json({ message: 'Spotify data not available' });
        }

        res.json({ items: user.spotifyData.top5Artists });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
