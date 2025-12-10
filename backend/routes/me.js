const express = require('express');
const router = express.Router();
const authMiddleware = require('@/middleware/auth');
const validateUserId = require('@/middleware/validateUserId');

const User = require('@/models/User');
const { ensureSpotifyDataCached } = require('@/lib/spotifyDataCache');

// GET /me - user profile
router.get('/', authMiddleware, validateUserId, async (req, res, next) => {
    try {
        const userId = req.user.userId;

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
router.get(
    '/top-tracks',
    authMiddleware,
    validateUserId,
    async (req, res, next) => {
        try {
            const userId = req.user.userId;

            const spotifyData = await ensureSpotifyDataCached(req.user.userId);
            if (!spotifyData || !spotifyData.top5Tracks) {
                return res.json({ items: [] });
            }

            res.json({ items: spotifyData.top5Tracks });
        } catch (err) {
            next(err);
        }
    }
);

// GET /me/top-artists - user's top artists from cached Spotify data
router.get(
    '/top-artists',
    authMiddleware,
    validateUserId,
    async (req, res, next) => {
        try {
            const userId = req.user.userId;

            const spotifyData = await ensureSpotifyDataCached(req.user.userId);
            if (!spotifyData || !spotifyData.top5Artists) {
                return res.json({ items: [] });
            }

            res.json({ items: spotifyData.top5Artists });
        } catch (err) {
            next(err);
        }
    }
);

module.exports = router;
