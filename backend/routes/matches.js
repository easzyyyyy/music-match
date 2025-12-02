const express = require("express");
const router = express.Router();
const authMiddleware = require("@/middleware/auth");
const User = require("@/models/User");
const { getCompatibilityScore } = require("@/lib/compatibilityScore");

// GET /matches - get x users with similar musical taste
router.get("/", authMiddleware, async (req, res) => {
    try {
        // Get current user
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // Query other users from database
        const limit = parseInt(req.query.limit) || 10;
        const otherUsers = await User.find({
            _id: { $ne: req.user.userId }
        }).limit(limit);

        // Score and rank other users based on musical similarity
        const matches = [];
        for (const otherUser of otherUsers) {
            try {
                const result = await getCompatibilityScore(req.user.userId, otherUser._id);
                matches.push({
                    userId: result.userId2,
                    username: result.user2.username,
                    avatar: result.user2.avatar,
                    score: result.score
                });
            } catch (err) {
                console.error(`Error scoring match for user ${otherUser._id}:`, err);
            }
        }

        // Sort by score (highest first) and return top matches
        const topMatches = matches
            .sort((a, b) => b.score - a.score)
            .slice(0, parseInt(req.query.count) || 5);

        res.json(topMatches);
    } catch (err) {
        if (err.response?.status === 401) {
            return res.status(401).json({ message: "Invalid or expired Spotify token" });
        }
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
