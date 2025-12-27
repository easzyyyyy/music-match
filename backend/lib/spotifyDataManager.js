const User = require('@/models/User');
const { spotifyRequest } = require('@/lib/spotifyRequest');
const redisClient = require('@/lib/redisClient');
const { env } = require('@/config/env.validation');

/**
 * Fetches and updates the cached Spotify data for a user
 * Stores top 20 artists, top 50 tracks, and top 5 genres in user.spotifyData
 * @param {string} userId - User's MongoDB ID
 * @returns {Object} The updated spotifyData object
 */
async function updateSpotifyData(userId) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error(`User ${userId} not found`);
    }
    if (!user.spotifyAccessToken) {
        throw new Error(`User ${userId} missing Spotify access token`);
    }

    // Fetch top 20 artists and top 50 tracks (long_term period)
    const [topArtistsRes, topTracksRes] = await Promise.all([
        spotifyRequest(user, '/me/top/artists', {
            limit: 20,
            time_range: 'long_term',
            offset: 0,
        }),
        spotifyRequest(user, '/me/top/tracks', {
            limit: 50,
            time_range: 'long_term',
            offset: 0,
        }),
    ]);

    const topArtists = topArtistsRes.items;
    const topTracks = topTracksRes.items;

    // Extract genres with frequency count from top artists
    const genreFrequency = new Map();
    topArtists.forEach((artist) => {
        artist.genres?.forEach((genre) => {
            genreFrequency.set(genre, (genreFrequency.get(genre) || 0) + 1);
        });
    });

    // Get top 5 most frequent genres
    const topGenres = Array.from(genreFrequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([genre]) => genre);

    // Update user's spotifyData
    user.spotifyData = {
        top5Artists: topArtists.slice(0, 5).map((artist) => ({
            id: artist.id,
            name: artist.name,
            // Use the last (smallest) image for performance
            image: artist.images?.at(-1)?.url || '',
        })),
        top5Tracks: topTracks.slice(0, 5).map((track) => ({
            id: track.id,
            name: track.name,
            artists: track.artists?.map((artist) => ({ name: artist.name })),
            // Use the last (smallest) image for performance
            image: track.album?.images?.at(-1)?.url || '',
        })),
        topArtists: topArtists.map((artist) => artist.id),
        topTracks: topTracks.map((track) => track.id),
        topGenres,
        lastUpdated: new Date(),
    };

    await user.save();

    // Cache in Redis with dynamic TTL based on remaining validity
    const cacheDays = parseInt(env.SPOTIFY_DATA_CACHE_DAYS) || 7;
    const lastUpdated = new Date(user.spotifyData.lastUpdated);
    const expiresAt = lastUpdated.getTime() + cacheDays * 24 * 60 * 60 * 1000;
    const ttlSeconds = Math.floor((expiresAt - Date.now()) / 1000);

    if (ttlSeconds > 0) {
        await redisClient.setEx(
            `spotifyData:${userId}`,
            ttlSeconds,
            JSON.stringify(user.spotifyData)
        );
    }

    return user.spotifyData;
}

/**
 * Refreshes Spotify data for all users whose data is older than env.SPOTIFY_DATA_CACHE_DAYS days
 * Includes delays between updates to respect Spotify API rate limits
 * @returns {Object} Summary of the refresh operation
 */
async function refreshOldSpotifyData() {
    const cacheDays = parseInt(env.SPOTIFY_DATA_CACHE_DAYS) || 7;
    const sevenDaysAgo = new Date(Date.now() - cacheDays * 24 * 60 * 60 * 1000);

    // Find users with outdated Spotify data or no data at all
    const usersToUpdate = await User.find({
        spotifyAccessToken: { $exists: true, $ne: null },
        $or: [
            { spotifyData: { $exists: false } },
            { spotifyData: null },
            { 'spotifyData.lastUpdated': { $lt: sevenDaysAgo } },
        ],
    }).select('_id username');

    console.log(
        `Found ${usersToUpdate.length} users with outdated Spotify data`
    );

    const results = {
        total: usersToUpdate.length,
        successful: 0,
        failed: 0,
        errors: [],
    };

    // Process users with delays to respect rate limits
    for (let i = 0; i < usersToUpdate.length; i++) {
        const user = usersToUpdate[i];

        try {
            console.log(
                `Updating Spotify data for ${user.username} (${i + 1}/${
                    usersToUpdate.length
                })`
            );
            await updateSpotifyData(user._id);
            results.successful++;
            console.log(`✅ Updated ${user.username}`);
        } catch (error) {
            console.error(
                `❌ Failed to update ${user.username}:`,
                error.message
            );
            results.failed++;
            results.errors.push({
                userId: user._id,
                username: user.username,
                error: error.message,
            });
        }

        // Add delay between requests (2 seconds to be safe with Spotify rate limits)
        if (i < usersToUpdate.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
    }

    console.log(
        `Refresh complete: ${results.successful} successful, ${results.failed} failed`
    );
    return results;
}

module.exports = { updateSpotifyData, refreshOldSpotifyData };
