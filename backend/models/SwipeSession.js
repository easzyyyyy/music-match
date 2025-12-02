const mongoose = require("mongoose");

const SwipeSessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    // List of profiles the user has already seen and swiped
    viewedProfiles: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    // Current ranking page (for pagination without cursor complexity)
    currentPage: {
        type: Number,
        default: 0
    },
    // Cache of computed scores for all users (precomputed for performance)
    scoreCache: [{
        userId: mongoose.Schema.Types.ObjectId,
        score: Number,
        computedAt: Date
    }],
    // Track when the cache was last refreshed
    lastCacheRefresh: {
        type: Date,
        default: () => new Date()
    },
    // Cache validity duration in minutes
    cacheValidityMinutes: {
        type: Number,
        default: 30
    },
    createdAt: {
        type: Date,
        default: () => new Date()
    },
    updatedAt: {
        type: Date,
        default: () => new Date()
    }
});

// Index for faster queries
SwipeSessionSchema.index({ userId: 1, updatedAt: -1 });

// Check if cache is still valid
SwipeSessionSchema.methods.isCacheValid = function() {
    const now = new Date();
    const minutesElapsed = (now - this.lastCacheRefresh) / (1000 * 60);
    return minutesElapsed < this.cacheValidityMinutes;
};

// Get unviewed profiles sorted by cached score
SwipeSessionSchema.methods.getUnviewedProfilesByScore = function() {
    return this.scoreCache
        .filter(item => !this.viewedProfiles.some(id => id.equals(item.userId)))
        .sort((a, b) => b.score - a.score)
        .map(item => ({ userId: item.userId, score: item.score }));
};

module.exports = mongoose.model("SwipeSession", SwipeSessionSchema);
