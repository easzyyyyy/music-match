const redisClient = require('@/lib/redisClient');
const { ensureSpotifyDataCached } = require('@/lib/spotifyDataCache');

/**
 * Fetch user's music data from cached Spotify data
 * Uses stored top 20 artists, top 50 tracks, and top 5 genres
 * Throws error if no cached data available
 *
 * @param {string} userId - User's MongoDB ID
 * @returns {Object} Object containing artists (20), tracks (50), and genres (top 5) arrays
 */
async function fetchUserMusicData(userId) {
    const spotifyData = await ensureSpotifyDataCached(userId);
    if (!spotifyData) {
        throw new Error(
            `No cached Spotify data available for user ${userId}. Data refresh may be in progress.`
        );
    }

    return {
        artists: spotifyData.topArtists?.map((id) => ({ id })) || [],
        tracks: spotifyData.topTracks?.map((id) => ({ id })) || [],
        genres: spotifyData.topGenres || [],
    };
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
    if (!artists1?.length || !artists2?.length) {
        return 0;
    }

    // Map artist IDs to their rank positions
    const rankMap1 = new Map();
    const rankMap2 = new Map();

    artists1.forEach((artist, index) => {
        if (artist?.id) {
            rankMap1.set(artist.id, index);
        }
    });
    artists2.forEach((artist, index) => {
        if (artist?.id) {
            rankMap2.set(artist.id, index);
        }
    });

    // Find common artists
    const commonArtistIds = [...rankMap1.keys()].filter((id) =>
        rankMap2.has(id)
    );

    if (commonArtistIds.length === 0) {
        return 0;
    }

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
    if (!tracks1?.length || !tracks2?.length) {
        return 0;
    }

    // Map track IDs to their rank positions
    const rankMap1 = new Map();
    const rankMap2 = new Map();

    tracks1.forEach((track, index) => {
        if (track?.id) {
            rankMap1.set(track.id, index);
        }
    });
    tracks2.forEach((track, index) => {
        if (track?.id) {
            rankMap2.set(track.id, index);
        }
    });

    // Find common tracks
    const commonTrackIds = [...rankMap1.keys()].filter((id) =>
        rankMap2.has(id)
    );

    if (commonTrackIds.length === 0) {
        return 0;
    }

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
    if (!genres1?.length || !genres2?.length) {
        return 0;
    }

    // Convert to sets for efficient intersection/union operations
    const set1 = new Set(genres1.filter((g) => g));
    const set2 = new Set(genres2.filter((g) => g));

    if (set1.size === 0 || set2.size === 0) {
        return 0;
    }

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
    // Ensure consistent key order
    const key =
        userId1 < userId2 ? `${userId1}:${userId2}` : `${userId2}:${userId1}`;

    // Check cache
    const cachedScore = await redisClient.get(`compat:${key}`);
    if (cachedScore) {
        return parseFloat(cachedScore);
    }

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

    // Cache the score (expire in 1 hour)
    await redisClient.setEx(`compat:${key}`, 3600, finalScore.toString());

    return finalScore;
}

module.exports = getCompatibilityScore;
