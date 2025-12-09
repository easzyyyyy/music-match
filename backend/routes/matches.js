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

// Get all viewed users (users the current user has already swiped on)
// Only includes users where current user has made a decision (status !== 'notAnswered')
async function getViewedUserIds(userId) {
    const matches = await Match.find({
        $or: [
            { user1: userId, user1Status: { $ne: 'notAnswered' } },
            { user2: userId, user2Status: { $ne: 'notAnswered' } },
        ],
    }).select('user1 user2');

    const viewedIds = matches.map((m) => {
        return m.user1.equals(userId) ? m.user2 : m.user1;
    });

    // Return the array of IDs as strings directly (no more duplicates possible)
    return viewedIds.map((id) => id.toString());
}

// Get viewable profiles: all users except self and those already swiped
// Returns fresh unseen profiles each time (frontend handles duplicate filtering)
async function getViewableProfiles(userId) {
    // Get users already viewed
    const viewedUserIds = await getViewedUserIds(userId);

    // Exclude current user and viewed users
    const viewableUsers = await User.find({
        _id: {
            $ne: userId,
            $nin: viewedUserIds,
        },
    });

    return viewableUsers;
}

// Batch fetch matches for multiple users to avoid N+1 queries
async function batchFetchMatches(currentUserId, userIds) {
    // We need to check both possible orders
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

// Get personalized match status for the current user (for display)
function getPersonalizedMatchStatus(user, currentUserId, matchMap) {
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

    return status;
}

// Record a match/refusal decision
async function recordSwipeDecision(userId, targetUserId, status, io) {
    // Validate inputs
    if (!userId || !targetUserId) {
        throw new Error('Invalid user IDs: userId or targetUserId is null');
    }

    // Normalize user order: always put smaller ID first to prevent duplicates
    const [user1Id, user2Id] =
        userId < targetUserId ? [userId, targetUserId] : [targetUserId, userId];
    const isUser1 = user1Id === userId;

    let existingMatch = await Match.findOne({
        user1: user1Id,
        user2: user2Id,
    });

    if (existingMatch) {
        // Update the appropriate status based on normalized order
        if (isUser1) {
            existingMatch.user1Status = status;
        } else {
            existingMatch.user2Status = status;
        }
        await existingMatch.save();
    } else {
        existingMatch = new Match({
            user1: user1Id,
            user2: user2Id,
            user1Status: isUser1 ? status : 'notAnswered',
            user2Status: isUser1 ? 'notAnswered' : status,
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
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const userId = req.user.userId;

        // Validate and sanitize pageSize
        const pageSize = Math.min(
            Math.max(1, parseInt(req.query.pageSize) || 10),
            100
        ); // Max 100

        // Get ALL viewable profiles (no limit for proper sorting)
        const allViewableProfiles = await getViewableProfiles(userId);

        // Batch fetch all matches in one query
        const allProfileIds = allViewableProfiles.map((p) => p._id);
        const matchMap = await batchFetchMatches(userId, allProfileIds);

        // Calculate all compatibility scores in parallel
        const scores = await Promise.all(
            allViewableProfiles.map((profile) =>
                getCompatibilityScore(userId, profile._id)
            )
        );

        // Enrich ALL profiles with status and calculated scores
        const allCandidates = allViewableProfiles.map((profile, index) => {
            return {
                userId: profile._id.toString(),
                username: profile.username,
                avatar: profile.avatar,
                score: scores[index],
                status: getPersonalizedMatchStatus(profile, userId, matchMap),
            };
        });

        // Sort ALL candidates by descending score
        allCandidates.sort((a, b) => b.score - a.score);

        // Return first pageSize results (0 to pageSize)
        const paginatedMatches = allCandidates.slice(0, pageSize);
        const hasMore = allCandidates.length > pageSize;

        const response = {
            matches: paginatedMatches,
            pagination: {
                pageSize,
                hasMore,
            },
        };

        res.json(response);
    } catch (err) {
        next(err); // Pass to global error handler
    }
});

// POST /matches/swipe - Record a swipe decision
router.post('/swipe', authMiddleware, async (req, res, next) => {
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
        if (userId === targetUserId) {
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
        next(err); // Pass to global error handler
    }
});

// GET /matches/chats - Get all confirmed/validated matches
// TODO: Optimize - currently loads all matches in memory. Consider adding pagination or limit if users have many matches
router.get('/chats', authMiddleware, async (req, res, next) => {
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
        next(err); // Pass to global error handler
    }
});

module.exports = router;
