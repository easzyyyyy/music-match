const express = require('express');
const router = express.Router();
const { auth } = require('@/config/firebase');
const authMiddleware = require('@/middleware/auth'); // Your JWT Spotify middleware
const validateUserId = require('@/middleware/validateUserId');

/**
 * POST /api/firebase/custom-token
 * Generates a Firebase Custom Token for the user authenticated via Spotify
 * This token allows the frontend to authenticate on Firebase
 */
router.post(
    '/custom-token',
    authMiddleware,
    validateUserId,
    async (req, res) => {
        try {
            const userId = req.user.userId;

            // Create a Firebase Custom Token with the MongoDB ID as UID
            // You can add custom claims if necessary
            const customToken = await auth.createCustomToken(
                userId.toString(),
                {
                    spotifyId: req.user.spotifyId, // If you store the Spotify ID
                    provider: 'spotify',
                }
            );

            res.json({
                success: true,
                firebaseToken: customToken,
                expiresIn: 3600, // 1 hour
            });
        } catch (error) {
            console.error('Error creating Firebase custom token:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to generate Firebase token',
                error: error.message,
            });
        }
    }
);

module.exports = router;
