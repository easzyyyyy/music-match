const express = require("express");
const router = express.Router();
const authMiddleware = require("@/middleware/auth");
const User = require("@/models/User");
const Match = require("@/models/Match");
const getCompatibilityScore = require("@/lib/compatibilityScore");
const { notifyMatchAccepted, notifyMatchRefused } = require("@/lib/socketManager");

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

                // Check if there's already an interaction between these users
                const existingMatch = await Match.findOne({
                    $or: [
                        { user1: req.user.userId, user2: otherUser._id },
                        { user1: otherUser._id, user2: req.user.userId }
                    ]
                });

                // Determine status to display
                let status = null;

                if (existingMatch) {
                    // If overall status is final (match or refused), show it
                    if (existingMatch.overallStatus === "match" || existingMatch.overallStatus === "refused") {
                        status = existingMatch.overallStatus;
                    } else {
                        // Otherwise (pending or notAnswered), show user's own status
                        status = existingMatch.user1.equals(req.user.userId)
                            ? existingMatch.user1Status
                            : existingMatch.user2Status;

                        if (status === "match") {
                            status = "pending";
                        }
                    }
                }

                matches.push({
                    userId: result.userId2,
                    username: result.user2.username,
                    avatar: result.user2.avatar,
                    score: result.score,
                    status: status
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

// POST /matches/decide - record a match or refusal decision (bidirectional)
router.post("/decide", authMiddleware, async (req, res) => {
    try {
        const { targetUserId, status } = req.body;

        // Validate input
        if (!targetUserId || !status) {
            return res.status(400).json({ message: "Missing targetUserId or status" });
        }

        if (!["match", "refused"].includes(status)) {
            return res.status(400).json({ message: "Invalid status. Must be 'match' or 'refused'" });
        }

        // Verify target user exists
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: "Target user not found" });
        }

        // Check if there's already an interaction between these users
        let existingMatch = await Match.findOne({
            $or: [
                { user1: req.user.userId, user2: targetUserId },
                { user1: targetUserId, user2: req.user.userId }
            ]
        });

        if (existingMatch) {
            // Update existing match record
            if (existingMatch.user1.equals(req.user.userId)) {
                existingMatch.user1Status = status;
            } else {
                existingMatch.user2Status = status;
            }
            await existingMatch.save();
        } else {
            // Create new match record with notAnswered for both
            const newMatch = new Match({
                user1: req.user.userId,
                user2: targetUserId,
                user1Status: "notAnswered",
                user2Status: "notAnswered"
            });

            // Set status based on current user
            if (newMatch.user1.equals(req.user.userId)) {
                newMatch.user1Status = status;
            } else {
                newMatch.user2Status = status;
            }
            await newMatch.save();
            existingMatch = newMatch;
        }

        // Get Socket.io instance
        const io = req.app.get('io');

        // Determine who is the other user
        const otherUserId = existingMatch.user1.equals(req.user.userId) ? existingMatch.user2 : existingMatch.user1;

        // Notify the other user based on the overall status
        if (existingMatch.overallStatus === "match") {
            // Both users matched - notify the other user
            notifyMatchAccepted(io, otherUserId, {
                userId: req.user.userId,
                username: (await User.findById(req.user.userId)).username,
                avatar: (await User.findById(req.user.userId)).avatar,
                status: "match"
            });
        } else if (existingMatch.overallStatus === "refused") {
            // Someone refused - notify the other user
            notifyMatchRefused(io, otherUserId, {
                userId: req.user.userId,
                status: "refused"
            });
        }

        res.json({
            message: `Decision recorded successfully`,
            match: existingMatch,
            overallStatus: existingMatch.overallStatus
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

