const User = require('@/models/User');
const { spotifyRequest } = require('@/lib/spotifyRequest');

/**
 * Fetches and updates the cached Spotify data for a user
 * Stores top 20 artists, top 50 tracks, and top 5 genres in user.spotifyData
 * @param {string} userId - User's MongoDB ID
 * @returns {Object} The updated spotifyData object
 */
async function updateSpotifyData(userId) {
    const user = await User.findById(userId);
    if (!user) throw new Error(`User ${userId} not found`);
    if (!user.spotifyAccessToken)
        throw new Error(`User ${userId} missing Spotify access token`);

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

    // Filter topArtists to keep only fields used in frontend and compatibility
    const filteredTopArtists = topArtists.map((artist) => ({
        id: artist.id,
        name: artist.name,
        images: artist.images,
        genres: artist.genres,
    }));

    // Filter topTracks to keep only fields used in frontend
    const filteredTopTracks = topTracks.map((track) => ({
        id: track.id,
        name: track.name,
        album: { images: track.album?.images },
        artists: track.artists?.map((artist) => ({ name: artist.name })),
    }));

    // Update user's spotifyData
    user.spotifyData = {
        topArtists: filteredTopArtists,
        topTracks: filteredTopTracks,
        topGenres,
        lastUpdated: new Date(),
    };

    await user.save();

    return user.spotifyData;
}

/**
 * Refreshes Spotify data for all users whose data is older than 7 days
 * Includes delays between updates to respect Spotify API rate limits
 * @returns {Object} Summary of the refresh operation
 */
async function refreshOldSpotifyData() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    // Find users with outdated Spotify data or no data at all
    const usersToUpdate = await User.find({
        spotifyAccessToken: { $exists: true, $ne: null },
        $or: [
            { spotifyData: { $exists: false } },
            { spotifyData: null },
            { 'spotifyData.lastUpdated': { $lt: sevenDaysAgo } }
        ]
    }).select('_id username');

    console.log(`Found ${usersToUpdate.length} users with outdated Spotify data`);

    const results = {
        total: usersToUpdate.length,
        successful: 0,
        failed: 0,
        errors: []
    };

    // Process users with delays to respect rate limits
    for (let i = 0; i < usersToUpdate.length; i++) {
        const user = usersToUpdate[i];

        try {
            console.log(`Updating Spotify data for ${user.username} (${i + 1}/${usersToUpdate.length})`);
            await updateSpotifyData(user._id);
            results.successful++;
            console.log(`✅ Updated ${user.username}`);
        } catch (error) {
            console.error(`❌ Failed to update ${user.username}:`, error.message);
            results.failed++;
            results.errors.push({
                userId: user._id,
                username: user.username,
                error: error.message
            });
        }

        // Add delay between requests (2 seconds to be safe with Spotify rate limits)
        if (i < usersToUpdate.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }

    console.log(`Refresh complete: ${results.successful} successful, ${results.failed} failed`);
    return results;
}

module.exports = { updateSpotifyData, refreshOldSpotifyData };
