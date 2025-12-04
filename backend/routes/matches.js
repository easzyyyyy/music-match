const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const authMiddleware = require('@/middleware/auth');
const User = require('@/models/User');
const Match = require('@/models/Match');
const getCompatibilityScore = require('@/lib/compatibilityScore');
const {
    notifyMatchAccepted,
    notifyMatchRefused,
} = require('@/lib/socketManager');

/**
 * HELPERS
 */

// Get all viewed users (users the current user has already swiped on)
async function getViewedUserIds(userId) {
    const matches = await Match.find({
        $or: [{ user1: userId }, { user2: userId }],
    }).select('user1 user2');

    const viewedIds = matches.map((m) => {
        return m.user1.equals(userId) ? m.user2 : m.user1;
    });

    const viewedSet = new Set(viewedIds.map((id) => id.toString()));

    return viewedSet;
}

// Get viewable profiles: all users except self and those already swiped
// Returns fresh unseen profiles each time (frontend handles duplicate filtering)
async function getViewableProfiles(userId, limit = null) {
    // Get users already viewed
    const viewedUserIds = await getViewedUserIds(userId);

    // Build query: exclude current user and viewed users
    const query = {
        _id: {
            $ne: userId,
            $nin: Array.from(viewedUserIds),
        },
    };

    // Fetch limit + 1 to determine if there are more profiles
    let viewableUsersQuery = User.find(query);

    if (limit) {
        viewableUsersQuery = viewableUsersQuery.limit(limit + 1); // +1 to check hasMore
    }

    const viewableUsers = await viewableUsersQuery;

    return viewableUsers;
}

// Batch fetch matches for multiple users to avoid N+1 queries
async function batchFetchMatches(currentUserId, userIds) {
    const matches = await Match.find({
        $or: [
            { user1: currentUserId, user2: { $in: userIds } },
            { user2: currentUserId, user1: { $in: userIds } },
        ],
    });

    // Create a map for O(1) lookup
    const matchMap = new Map();
    matches.forEach((match) => {
        const otherUserId = match.user1.equals(currentUserId)
            ? match.user2.toString()
            : match.user1.toString();
        matchMap.set(otherUserId, match);
    });

    return matchMap;
}

// Calculate compatibility score with fallback
async function calculateScore(currentUserId, targetUserId, targetUsername) {
    try {
        const score = await getCompatibilityScore(currentUserId, targetUserId);
        return score;
    } catch (err) {
        console.error(
            `Failed to calculate score for ${targetUsername}:`,
            err.message
        );
        return 0.5; // Default fallback
    }
}

// Enrich match with status information (no DB query, uses matchMap)
function enrichMatchWithStatus(user, currentUserId, matchMap, score) {
    const existingMatch = matchMap.get(user._id.toString());

    let status = null;
    if (existingMatch) {
        if (
            existingMatch.overallStatus === 'match' ||
            existingMatch.overallStatus === 'refused'
        ) {
            status = existingMatch.overallStatus;
        } else {
            status = existingMatch.user1.equals(currentUserId)
                ? existingMatch.user1Status
                : existingMatch.user2Status;
            if (status === 'match') status = 'pending';
        }
    }

    return {
        userId: user._id.toString(),
        username: user.username,
        avatar: user.avatar,
        score,
        status,
    };
}

// Record a match/refusal decision
async function recordSwipeDecision(userId, targetUserId, status, io) {
    let existingMatch = await Match.findOne({
        $or: [
            { user1: userId, user2: targetUserId },
            { user1: targetUserId, user2: userId },
        ],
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
            user2Status: 'notAnswered',
        });
        await existingMatch.save();
    }

    // Notify the other user if there's a match or refusal
    const otherUserId = existingMatch.user1.equals(userId)
        ? existingMatch.user2
        : existingMatch.user1;

    if (existingMatch.overallStatus === 'match') {
        const currentUser = await User.findById(userId);
        notifyMatchAccepted(io, otherUserId, {
            userId: userId,
            username: currentUser.username,
            avatar: currentUser.avatar,
            status: 'match',
        });
    } else if (existingMatch.overallStatus === 'refused') {
        notifyMatchRefused(io, otherUserId, {
            userId: userId,
            status: 'refused',
        });
    }

    return existingMatch;
}

/**
 * ROUTES
 */

// GET /matches - Get next batch of matches
// TODO: Implement SwipeSession caching system for performance optimization
//       The SwipeSession model is already implemented with:
//       - scoreCache: stores pre-computed compatibility scores
//       - isCacheValid(): checks if cache is still valid (30 min default)
//       - getUnviewedProfilesByScore(): returns sorted unviewed profiles
//       Implementation steps:
//       1. Check if user has a valid SwipeSession with isCacheValid()
//       2. If valid: use cached scores from scoreCache
//       3. If invalid/missing: calculate scores and store in new/updated SwipeSession
//       4. This will reduce /matches response time from ~1200ms to ~50ms after first load
//       5. Consider invalidating cache when user's Spotify data updates
router.get('/', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Validate and sanitize pageSize and page
        const pageSize = Math.min(
            Math.max(1, parseInt(req.query.pageSize) || 10),
            100
        ); // Max 100
        const page = Math.max(0, parseInt(req.query.page) || 0);

        // Get ALL viewable profiles (no limit for proper sorting)
        const allViewableProfiles = await getViewableProfiles(userId);

        // Batch fetch all matches in one query
        const allProfileIds = allViewableProfiles.map((p) => p._id);
        const matchMap = await batchFetchMatches(userId, allProfileIds);

        // Calculate all compatibility scores in parallel
        const scores = await Promise.all(
            allViewableProfiles.map((profile) =>
                calculateScore(userId, profile._id, profile.username)
            )
        );

        // Enrich ALL profiles with status and calculated scores
        const allMatches = allViewableProfiles.map((profile, index) => {
            return enrichMatchWithStatus(
                profile,
                userId,
                matchMap,
                scores[index]
            );
        });

        // Sort ALL matches by descending score
        allMatches.sort((a, b) => b.score - a.score);

        // Paginate after sorting
        const startIndex = page * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedMatches = allMatches.slice(startIndex, endIndex);
        const hasMore = endIndex < allMatches.length;

        const response = {
            matches: paginatedMatches,
            pagination: {
                page,
                pageSize,
                totalProfiles: allMatches.length,
                hasMore,
            },
        };

        res.json(response);
    } catch (err) {
        console.error('❌ Error in GET /matches:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /matches/swipe - Record a swipe decision
router.post('/swipe', authMiddleware, async (req, res) => {
    try {
        const { targetUserId, direction } = req.body;
        const userId = req.user.userId;

        // Validate input
        if (!targetUserId || !direction) {
            return res
                .status(400)
                .json({ message: 'Missing targetUserId or direction' });
        }

        // Validate ObjectId format
        if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
            return res.status(400).json({ message: 'Invalid user ID format' });
        }

        if (!['left', 'right'].includes(direction)) {
            return res.status(400).json({
                message: "Invalid direction. Must be 'left' or 'right'",
            });
        }

        // Prevent self-swipe
        // TODO: BUG - Inconsistent ObjectId comparison
        //       Using string comparison (===) instead of ObjectId.equals()
        //       May cause false negatives if userId is ObjectId and targetUserId is string
        //       Fix: Use userId.equals(mongoose.Types.ObjectId(targetUserId))
        //       or ensure both are strings: userId.toString() === targetUserId
        //       Priority: Low - works in current setup but risky if code changes
        if (targetUserId === userId.toString()) {
            return res
                .status(400)
                .json({ message: 'Cannot swipe on yourself' });
        }

        // Verify target user exists
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) {
            return res.status(404).json({ message: 'Target user not found' });
        }

        // Map swipe direction to match decision and record
        const status = direction === 'right' ? 'match' : 'refused';

        const io = req.app.get('io');
        const match = await recordSwipeDecision(
            userId,
            targetUserId,
            status,
            io
        );

        res.json({
            message: 'Swipe recorded successfully',
            overallStatus: match.overallStatus,
        });
    } catch (err) {
        console.error('Error in POST /matches/swipe:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /matches/confirmed - Get all confirmed/validated matches
// TODO: Optimize - currently loads all matches in memory. Consider adding pagination or limit if users have many matches
router.get('/confirmed', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.userId;

        // Find all matches where both users have matched
        const confirmedMatches = await Match.find({
            $or: [
                { user1: userId, overallStatus: 'match' },
                { user2: userId, overallStatus: 'match' },
            ],
        })
            .populate('user1', 'username avatar')
            .populate('user2', 'username avatar')
            .sort({ updatedAt: -1 }); // Sort by most recent matches first at DB level

        // Extract matched users and their details
        const matchedUsers = confirmedMatches.map((match) => {
            const matchedUser = match.user1._id.equals(userId)
                ? match.user2
                : match.user1;
            return {
                userId: matchedUser._id.toString(),
                username: matchedUser.username,
                avatar: matchedUser.avatar,
                matchedAt: match.updatedAt,
            };
        });

        res.json({
            matches: matchedUsers,
            totalMatches: matchedUsers.length,
        });
    } catch (err) {
        console.error('❌ Error in GET /matches/confirmed:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
