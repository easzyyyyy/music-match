const express = require('express');
const router = express.Router();
const authMiddleware = require('@/middleware/auth');

const User = require('@/models/User');
const { ensureSpotifyDataCached } = require('@/lib/spotifyDataCache');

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
        const spotifyData = await ensureSpotifyDataCached(req.user.userId);
        if (!spotifyData || !spotifyData.top5Tracks || spotifyData.top5Tracks.length === 0) {
            return res.status(404).json({ message: 'Spotify data not available' });
        }

        res.json({ items: spotifyData.top5Tracks });
    } catch (err) {
        next(err);
    }
});

// GET /me/top-artists - user's top artists from cached Spotify data
router.get('/top-artists', authMiddleware, async (req, res, next) => {
    try {
        const spotifyData = await ensureSpotifyDataCached(req.user.userId);
        if (!spotifyData || !spotifyData.top5Artists || spotifyData.top5Artists.length === 0) {
            return res.status(404).json({ message: 'Spotify data not available' });
        }

        res.json({ items: spotifyData.top5Artists });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
