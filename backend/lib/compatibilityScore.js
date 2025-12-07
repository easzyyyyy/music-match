const User = require('@/models/User');
const { spotifyRequest } = require('@/lib/spotifyRequest');

/**
 * Fetch user's music data from Spotify API
 * Fetches top 20 artists, top 50 tracks, and extracts 5 most frequent genres
 *
 * TODO: PERFORMANCE - Optimize Spotify API calls
 *       Currently makes 2 API calls per user for each compatibility calculation
 *       With 100 users, this results in 200 Spotify API calls per match page
 *       Potential solutions:
 *       1. Cache user music data in User model or separate collection
 *       2. Implement background job to refresh music data periodically (weekly)
 *       3. Use SwipeSession scoreCache to avoid recalculating compatibility
 *       Impact: High - affects every /matches request performance
 *
 * @param {string} userId - User's MongoDB ID
 * @returns {Object} Object containing artists (20), tracks (50), and genres (top 5) arrays
 */
async function fetchUserMusicData(userId) {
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

    const artists = topArtistsRes.items;
    const tracks = topTracksRes.items;

    // Extract genres with frequency count from top artists
    const genreFrequency = new Map();
    artists.forEach((artist) => {
        artist.genres?.forEach((genre) => {
            genreFrequency.set(genre, (genreFrequency.get(genre) || 0) + 1);
        });
    });

    // Get top 5 most frequent genres
    const topGenres = Array.from(genreFrequency.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([genre]) => genre);

    return { artists, tracks, genres: topGenres };
}

/**
 * Calculate artist similarity using Jaccard index
 * Measures overlap between two artist sets
 * Formula: |intersection| / |union|
 * @param {Array} artists1 - First user's top artists
 * @param {Array} artists2 - Second user's top artists
 * @returns {number} Jaccard similarity score between 0 and 1
 */
function calculateArtistSimilarity(artists1, artists2) {
    if (!artists1?.length || !artists2?.length) return 0;

    // Map artist IDs to their rank positions
    const rankMap1 = new Map();
    const rankMap2 = new Map();

    artists1.forEach((artist, index) => {
        if (artist?.id) rankMap1.set(artist.id, index);
    });
    artists2.forEach((artist, index) => {
        if (artist?.id) rankMap2.set(artist.id, index);
    });

    // Find common artists
    const commonArtistIds = [...rankMap1.keys()].filter((id) =>
        rankMap2.has(id)
    );

    if (commonArtistIds.length === 0) return 0;

    // Jaccard similarity: |intersection| / |union|
    const union = new Set([...rankMap1.keys(), ...rankMap2.keys()]);
    const jaccard = commonArtistIds.length / union.size;
    return jaccard;
}

/**
 * Calculate track similarity using Jaccard index
 * Measures overlap between two track sets
 * Formula: |intersection| / |union|
 * @param {Array} tracks1 - First user's top tracks
 * @param {Array} tracks2 - Second user's top tracks
 * @returns {number} Jaccard similarity score between 0 and 1
 */
function calculateTrackSimilarity(tracks1, tracks2) {
    if (!tracks1?.length || !tracks2?.length) return 0;

    // Map track IDs to their rank positions
    const rankMap1 = new Map();
    const rankMap2 = new Map();

    tracks1.forEach((track, index) => {
        if (track?.id) rankMap1.set(track.id, index);
    });
    tracks2.forEach((track, index) => {
        if (track?.id) rankMap2.set(track.id, index);
    });

    // Find common tracks
    const commonTrackIds = [...rankMap1.keys()].filter((id) =>
        rankMap2.has(id)
    );

    if (commonTrackIds.length === 0) return 0;

    // Jaccard similarity: |intersection| / |union|
    const union = new Set([...rankMap1.keys(), ...rankMap2.keys()]);
    const jaccard = commonTrackIds.length / union.size;
    return jaccard;
}

/**
 * Calculate genre similarity using Jaccard index
 * Measures overlap between two genre sets
 * Formula: |intersection| / |union|
 * @param {Array} genres1 - First user's genres
 * @param {Array} genres2 - Second user's genres
 * @returns {number} Jaccard similarity score between 0 and 1
 */
function calculateGenreSimilarity(genres1, genres2) {
    if (!genres1?.length || !genres2?.length) return 0;

    // Convert to sets for efficient intersection/union operations
    const set1 = new Set(genres1.filter((g) => g));
    const set2 = new Set(genres2.filter((g) => g));

    if (set1.size === 0 || set2.size === 0) return 0;

    // Calculate Jaccard index
    const intersection = new Set([...set1].filter((g) => set2.has(g)));
    const union = new Set([...set1, ...set2]);

    const jaccard = intersection.size / union.size;
    return jaccard;
}

/**
 * Calculate compatibility score between two users based on their Spotify data
 * Combines three factors with weighted importance:
 * - 25% artist similarity (Jaccard index)
 * - 5% track similarity (Jaccard index)
 * - 70% genre similarity (Jaccard index)
 *
 * All metrics use standard Jaccard: |intersection| / |union|
 * @param {string} userId1 - First user's MongoDB ID
 * @param {string} userId2 - Second user's MongoDB ID
 * @returns {number} Final compatibility score between 0 and 1
 */
async function getCompatibilityScore(userId1, userId2) {
    // Fetch both users' music data in parallel
    const [user1Data, user2Data] = await Promise.all([
        fetchUserMusicData(userId1),
        fetchUserMusicData(userId2),
    ]);

    // Calculate individual similarity scores (all normalized 0-1)
    const artistScore = calculateArtistSimilarity(
        user1Data.artists,
        user2Data.artists
    );
    const trackScore = calculateTrackSimilarity(
        user1Data.tracks,
        user2Data.tracks
    );
    const genreScore = calculateGenreSimilarity(
        user1Data.genres,
        user2Data.genres
    );

    // Weighted combination: 25% artists + 5% tracks + 70% genres
    const finalScore =
        0.25 * artistScore + 0.05 * trackScore + 0.7 * genreScore;

    return finalScore;
}

module.exports = getCompatibilityScore;
