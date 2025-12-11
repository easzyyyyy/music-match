/**
 * Match Factory - Creates test matches between users
 */

/**
 * Create a match between two users (both confirmed)
 * @param {Object} user1 - First user (MongoDB object)
 * @param {Object} user2 - Second user (MongoDB object)
 * @returns {Object} Match data
 */
function createConfirmedMatch(user1, user2) {
    return {
        user1: user1._id,
        user2: user2._id,
        user1Status: 'match',
        user2Status: 'match',
        overallStatus: 'match',
        createdAt: new Date(
            Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
        ), // Random date in last 30 days
    };
}

/**
 * Create a pending match (one user accepted, other hasn't answered)
 * @param {Object} user1 - User who accepted
 * @param {Object} user2 - User who hasn't answered
 * @returns {Object} Match data
 */
function createPendingMatch(user1, user2) {
    return {
        user1: user1._id,
        user2: user2._id,
        user1Status: 'match',
        user2Status: 'notAnswered',
        overallStatus: 'pending',
        createdAt: new Date(
            Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
        ), // Random date in last 7 days
    };
}

/**
 * Create a refused match
 * @param {Object} user1 - First user
 * @param {Object} user2 - User who refused
 * @returns {Object} Match data
 */
function createRefusedMatch(user1, user2) {
    return {
        user1: user1._id,
        user2: user2._id,
        user1Status: 'match',
        user2Status: 'refused',
        overallStatus: 'refused',
        createdAt: new Date(
            Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000,
        ),
    };
}

module.exports = {
    createConfirmedMatch,
    createPendingMatch,
    createRefusedMatch,
};
