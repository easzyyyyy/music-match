const express = require('express');
const router = express.Router();
const authMiddleware = require('@/middleware/auth');
const validateUserId = require('@/middleware/validateUserId');

const User = require('@/models/User');
const { ensureSpotifyDataCached } = require('@/lib/spotifyDataCache');

// GET /me - user profile
router.get('/', authMiddleware, validateUserId, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const spotifyData = await ensureSpotifyDataCached(req.user.userId);

        res.json({
            username: user.username,
            avatar: user.avatar,
            description: user.description || '',
            topTracks: spotifyData?.top5Tracks || [],
            topArtists: spotifyData?.top5Artists || [],
        });
    } catch (err) {
        next(err);
    }
});

// PUT /me/description - update user's description
router.put(
    '/description',
    authMiddleware,
    validateUserId,
    async (req, res, next) => {
        try {
            const { description } = req.body;

            if (typeof description !== 'string' || description.length > 200) {
                return res.status(400).json({ message: 'Invalid description' });
            }

            const user = await User.findByIdAndUpdate(
                req.user.userId,
                { description },
                { new: true }
            );

            if (!user)
                return res.status(404).json({ message: 'User not found' });

            res.json({ description: user.description });
        } catch (err) {
            next(err);
        }
    }
);

module.exports = router;
