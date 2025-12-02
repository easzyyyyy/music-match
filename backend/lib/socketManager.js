/**
 * Socket.io event handlers and utilities
 */

/**
 * Notify a user when they receive a match
 * @param {Server} io - Socket.io server instance
 * @param {string} userId - The ID of the user to notify
 * @param {object} matchData - The match data to send
 */
function notifyMatchAccepted(io, userId, matchData) {
    io.to(`user_${userId}`).emit('matchAccepted', matchData);
}

/**
 * Notify a user when someone refuses them
 * @param {Server} io - Socket.io server instance
 * @param {string} userId - The ID of the user to notify
 * @param {object} matchData - The match data to send
 */
function notifyMatchRefused(io, userId, matchData) {
    io.to(`user_${userId}`).emit('matchRefused', matchData);
}

module.exports = {
    notifyMatchAccepted,
    notifyMatchRefused
};
