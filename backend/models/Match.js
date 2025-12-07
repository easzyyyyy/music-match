const mongoose = require('mongoose');

// TODO: PERFORMANCE - Missing database indexes for queries
//       Current queries use $or with user1/user2 which causes full table scan
//       Add compound indexes:
//       1. { user1: 1, overallStatus: 1 } for confirmed matches query
//       2. { user2: 1, overallStatus: 1 } for confirmed matches query
//       3. { user1: 1, user2: 1 } for swipe decision lookup
//       Impact: Critical with 10k+ matches, queries will be very slow
//       Priority: High - implement before production launch
//       Implementation: Add matchSchema.index() calls below schema definition
const matchSchema = new mongoose.Schema({
    user1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    user2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    user1Status: {
        type: String,
        enum: ['notAnswered', 'pending', 'match', 'refused'],
        default: 'notAnswered',
    },
    user2Status: {
        type: String,
        enum: ['notAnswered', 'pending', 'match', 'refused'],
        default: 'notAnswered',
    },
    overallStatus: {
        type: String,
        enum: ['pending', 'match', 'refused'],
        default: 'pending',
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Update overall status before saving
// TODO: COMPLEXITY - Business logic hidden in pre-save hook
//       The overallStatus calculation is done automatically in a Mongoose hook
//       Pros: DRY - logic in one place, automatically updated
//       Cons: Hard to test, not obvious when reading route code
//       Consider alternatives:
//       1. Create explicit method: match.calculateOverallStatus()
//       2. Use virtual field: matchSchema.virtual('overallStatus').get(...)
//       3. Keep hook but add comprehensive unit tests
//       Priority: Low - works correctly, just needs better testing
// TODO: BUG - Missing 'notAnswered' in overallStatus enum
//       The enum allows ["pending", "match", "refused"] but this hook sets "notAnswered"
//       This will cause validation error if manually assigned
//       Fix: Add "notAnswered" to enum or change default logic
matchSchema.pre('save', async function () {
    // If either user refuses, overall is refused
    if (this.user1Status === 'refused' || this.user2Status === 'refused') {
        this.overallStatus = 'refused';
    }
    // If both match, overall is match
    else if (this.user1Status === 'match' && this.user2Status === 'match') {
        this.overallStatus = 'match';
    }
    // If at least one has answered but not both matched, overall is pending
    else if (
        this.user1Status !== 'notAnswered' ||
        this.user2Status !== 'notAnswered'
    ) {
        this.overallStatus = 'pending';
    }
    // Otherwise not answered
    else {
        this.overallStatus = 'notAnswered';
    }

    this.updatedAt = new Date();
});

module.exports = mongoose.model('Match', matchSchema);
