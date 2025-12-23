const redisClient = require('@/lib/redisClient');
const User = require('@/models/User');
const { env } = require('@/config/env.validation');

/**
 * Ensure Spotify data is cached in Redis for a user
 * If not cached, fetch from DB and cache it with dynamic TTL
 * @param {string} userId - User's MongoDB ID
 * @returns {Object|null} Spotify data object or null if not available
 */
async function ensureSpotifyDataCached(userId) {
    const cacheKey = `spotifyData:${userId}`;

    // Try Redis first
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
        return JSON.parse(cachedData);
    }

    // Fallback to DB
    const user = await User.findById(userId);
    if (!user || !user.spotifyData) {
        return null;
    }

    // Cache in Redis with dynamic TTL based on remaining validity
    const cacheDays = parseInt(env.SPOTIFY_DATA_CACHE_DAYS) || 7;
    const lastUpdated = new Date(user.spotifyData.lastUpdated);
    const expiresAt = lastUpdated.getTime() + cacheDays * 24 * 60 * 60 * 1000;
    const ttlSeconds = Math.floor((expiresAt - Date.now()) / 1000);

    if (ttlSeconds > 0) {
        await redisClient.setEx(
            cacheKey,
            ttlSeconds,
            JSON.stringify(user.spotifyData)
        );
    }

    return user.spotifyData;
}

module.exports = {
    ensureSpotifyDataCached,
};
