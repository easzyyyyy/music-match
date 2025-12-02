const express = require("express");
const router = express.Router();
const authMiddleware = require("@/middleware/auth");
const User = require("@/models/User");
const Match = require("@/models/Match");
const SwipeSession = require("@/models/SwipeSession");
const getCompatibilityScore = require("@/lib/compatibilityScore");
const { notifyMatchAccepted, notifyMatchRefused } = require("@/lib/socketManager");

/**
 * HELPERS
 */

// Compute and cache all scores for a user (background job optimization)
async function computeAndCacheScores(userId) {
    try {
        const otherUsers = await User.find({ _id: { $ne: userId } });

        // Compute scores in parallel for better performance
        const scorePromises = otherUsers.map(async (otherUser) => {
            try {
                const result = await getCompatibilityScore(userId, otherUser._id);
                return {
                    userId: otherUser._id,
                    score: result.score,
                    computedAt: new Date()
                };
            } catch (err) {
                console.error(`Error scoring ${otherUser._id}:`, err.message);
                return null;
            }
        });

        const scores = (await Promise.all(scorePromises)).filter(s => s !== null);

        // Update or create SwipeSession with cached scores
        let session = await SwipeSession.findOne({ userId });
        if (!session) {
            session = new SwipeSession({ userId });
        }
        session.scoreCache = scores;
        session.lastCacheRefresh = new Date();
        session.updatedAt = new Date();
        await session.save();

        return session;
    } catch (err) {
        console.error(`Error computing scores for user ${userId}:`, err);
        return null;
    }
}

// Get or create user's swipe session
async function getOrCreateSession(userId) {
    let session = await SwipeSession.findOne({ userId });
    if (!session) {
        session = new SwipeSession({ userId });
        await session.save();
    }
    return session;
}

// Get viewable profiles: exclude viewed and refused profiles
async function getViewableProfiles(userId, session) {
    let unviewedProfiles = session.getUnviewedProfilesByScore();

    // Get profiles that have refused the current user (both directions)
    const refusedMatches = await Match.find({
        $or: [
            { user1: userId, user2Status: "refused" },
            { user2: userId, user1Status: "refused" }
        ]
    }).select("user1 user2");

    // Extract IDs of users who refused
    const refusedUserIds = refusedMatches.map(m => {
        return m.user1.equals(userId) ? m.user2.toString() : m.user1.toString();
    });

    // Filter out refused profiles
    return unviewedProfiles.filter(
        profile => !refusedUserIds.includes(profile.userId.toString())
    );
}

// Enrich match with status information
async function enrichMatchWithStatus(match, currentUserId) {
    const existingMatch = await Match.findOne({
        $or: [
            { user1: currentUserId, user2: match.userId },
            { user1: match.userId, user2: currentUserId }
        ]
    });

    let status = null;
    if (existingMatch) {
        if (existingMatch.overallStatus === "match" || existingMatch.overallStatus === "refused") {
            status = existingMatch.overallStatus;
        } else {
            status = existingMatch.user1.equals(currentUserId)
                ? existingMatch.user1Status
                : existingMatch.user2Status;
            if (status === "match") status = "pending";
        }
    }

    return { ...match, status };
}

// Record a match/refusal decision
async function recordSwipeDecision(userId, targetUserId, status, io) {
    let existingMatch = await Match.findOne({
        $or: [
            { user1: userId, user2: targetUserId },
            { user1: targetUserId, user2: userId }
        ]
    });

    if (existingMatch) {
        if (existingMatch.user1.equals(userId)) {
            existingMatch.user1Status = status;
        } else {
            existingMatch.user2Status = status;
        }
        await existingMatch.save();
    } else {
        existingMatch = new Match({
            user1: userId,
            user2: targetUserId,
            user1Status: status,
            user2Status: 'notAnswered'
        });
        await existingMatch.save();
    }

    // Notify the other user if there's a match or refusal
    const otherUserId = existingMatch.user1.equals(userId)
        ? existingMatch.user2
        : existingMatch.user1;

    if (existingMatch.overallStatus === "match") {
        const currentUser = await User.findById(userId);
        notifyMatchAccepted(io, otherUserId, {
            userId: userId,
            username: currentUser.username,
            avatar: currentUser.avatar,
            status: "match"
        });
    } else if (existingMatch.overallStatus === "refused") {
        notifyMatchRefused(io, otherUserId, {
            userId: userId,
            status: "refused"
        });
    }

    return existingMatch;
}

/**
 * ROUTES
 */

// GET /matches - Get paginated matches with cached scores
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 0;
        const pageSize = parseInt(req.query.pageSize) || 10;
        const forceRefresh = req.query.refresh === 'true';

        // Get or create session and refresh cache if needed
        let session = await getOrCreateSession(userId);
        if (forceRefresh || !session.isCacheValid()) {
            await computeAndCacheScores(userId);
            session = await getOrCreateSession(userId);
        }

        // Get viewable profiles (excluding viewed and refused)
        const viewableProfiles = await getViewableProfiles(userId, session);

        // Paginate results
        const start = page * pageSize;
        const paginatedProfiles = viewableProfiles.slice(start, start + pageSize);

        // Fetch full user details and enrich with status
        const matches = [];
        for (const profile of paginatedProfiles) {
            try {
                const userDetails = await User.findById(profile.userId);
                if (!userDetails) continue;

                const match = {
                    userId: profile.userId.toString(),
                    username: userDetails.username,
                    avatar: userDetails.avatar,
                    score: profile.score,
                    status: null
                };

                const enriched = await enrichMatchWithStatus(match, userId);
                matches.push(enriched);
            } catch (err) {
                console.error(`Error enriching match:`, err.message);
            }
        }

        // Calculate pagination metadata
        const totalProfiles = viewableProfiles.length;
        const totalPages = Math.ceil(totalProfiles / pageSize);
        const hasMore = page < totalPages - 1;

        res.json({
            matches,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalProfiles,
                totalPages,
                hasMore,
                nextPage: hasMore ? page + 1 : null
            }
        });
    } catch (err) {
        if (err.response?.status === 401) {
            return res.status(401).json({ message: "Invalid or expired Spotify token" });
        }
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// POST /matches/swipe - Record a swipe decision and update viewed list
router.post("/swipe", authMiddleware, async (req, res) => {
    try {
        const { targetUserId, direction } = req.body;

        // Validate input
        if (!targetUserId || !direction) {
            return res.status(400).json({ message: "Missing targetUserId or direction" });
        }
        if (!["left", "right"].includes(direction)) {
            return res.status(400).json({ message: "Invalid direction. Must be 'left' or 'right'" });
        }

        // Update viewed profiles in session
        const session = await SwipeSession.findOne({ userId: req.user.userId });
        if (session && !session.viewedProfiles.includes(targetUserId)) {
            session.viewedProfiles.push(targetUserId);
            session.updatedAt = new Date();
            await session.save();
        }

        // Verify target user exists
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: "Target user not found" });
        }

        // Map swipe direction to match decision and record
        const status = direction === 'right' ? 'match' : 'refused';
        const io = req.app.get('io');
        const match = await recordSwipeDecision(req.user.userId, targetUserId, status, io);

        res.json({
            message: "Swipe recorded successfully",
            overallStatus: match.overallStatus
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// POST /matches/prefetch - Precompute and cache all scores for smoother swiping
router.post("/prefetch", authMiddleware, async (req, res) => {
    try {
        const session = await computeAndCacheScores(req.user.userId);
        if (!session) {
            return res.status(500).json({ message: "Failed to prefetch scores" });
        }

        res.json({
            message: "Scores prefetched successfully",
            cachedProfiles: session.scoreCache.length,
            lastRefresh: session.lastCacheRefresh
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /matches/confirmed - Get all confirmed/validated matches
router.get("/confirmed", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 0;
        const pageSize = parseInt(req.query.pageSize) || 10;

        // Find all matches where both users have matched
        const confirmedMatches = await Match.find({
            $or: [
                { user1: userId, overallStatus: "match" },
                { user2: userId, overallStatus: "match" }
            ]
        }).populate("user1", "username avatar").populate("user2", "username avatar");

        // Extract matched users and their details
        const matchedUsers = confirmedMatches.map(match => {
            const matchedUser = match.user1._id.equals(userId) ? match.user2 : match.user1;
            return {
                userId: matchedUser._id.toString(),
                username: matchedUser.username,
                avatar: matchedUser.avatar,
                matchedAt: match.updatedAt
            };
        });

        // Sort by most recent matches first
        matchedUsers.sort((a, b) => new Date(b.matchedAt) - new Date(a.matchedAt));

        // Paginate results
        const start = page * pageSize;
        const paginatedMatches = matchedUsers.slice(start, start + pageSize);

        // Calculate pagination metadata
        const totalMatches = matchedUsers.length;
        const totalPages = Math.ceil(totalMatches / pageSize);
        const hasMore = page < totalPages - 1;

        res.json({
            matches: paginatedMatches,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalMatches,
                totalPages,
                hasMore,
                nextPage: hasMore ? page + 1 : null
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

