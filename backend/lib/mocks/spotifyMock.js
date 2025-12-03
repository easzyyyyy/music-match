/**
 * Spotify Mock Data
 * Provides mock data for test users to avoid making real API calls
 * to Spotify with invalid tokens
 *
 * Uses music profiles to generate coherent user tastes
 */

const realArtistsData = require('@/lib/mocks/top_artists_long_term.json');
const realTracksData = require('@/lib/mocks/top_tracks_long_term.json');
const { getArtistNamesForProfile } = require('@/lib/mocks/musicProfiles');

/**
 * Generate artists for a user based on their music profile
 * @param {string} userId - User ID
 * @param {string} profileKey - Music profile key (from musicProfiles.js)
 * @returns {Array} Array of 20 artist objects
 */
function generateUserArtists(userId, profileKey = null) {
    if (!profileKey) {
        // Fallback to random if no profile specified
        return generateRandomArtists(20);
    }

    const { coreArtistNames, secondaryArtistNames } =
        getArtistNamesForProfile(profileKey);
    const allArtists = realArtistsData.items;

    // Find core artists in the dataset
    const coreArtists = coreArtistNames
        .map((name) => allArtists.find((a) => a.name === name))
        .filter((a) => a); // Remove undefined entries

    // Find secondary artists in the dataset
    const secondaryArtists = secondaryArtistNames
        .map((name) => allArtists.find((a) => a.name === name))
        .filter((a) => a);

    // Build top 20: 12-14 core + 6-8 secondary with randomization
    const numCore = Math.min(
        coreArtists.length,
        12 + Math.floor(Math.random() * 3)
    ); // 12-14
    const numSecondary = Math.min(secondaryArtists.length, 20 - numCore);

    // Shuffle and select
    const shuffledCore = shuffleArray([...coreArtists]).slice(0, numCore);
    const shuffledSecondary = shuffleArray([...secondaryArtists]).slice(
        0,
        numSecondary
    );

    // Combine and ensure we have 20
    const userArtists = [...shuffledCore, ...shuffledSecondary];

    // Fill remaining slots with random artists if needed
    while (userArtists.length < 20) {
        const randomArtist =
            allArtists[Math.floor(Math.random() * allArtists.length)];
        if (!userArtists.find((a) => a.id === randomArtist.id)) {
            userArtists.push(randomArtist);
        }
    }

    return userArtists.slice(0, 20);
}

/**
 * Generate random artists (fallback)
 */
function generateRandomArtists(count) {
    const totalArtists = realArtistsData.items.length;
    const indices = Array.from({ length: totalArtists }, (_, i) => i);

    // Fisher-Yates shuffle
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    return indices.slice(0, count).map((idx) => realArtistsData.items[idx]);
}

/**
 * Fisher-Yates shuffle helper
 */
function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Generate unique tracks for a specific user by randomly selecting from real Spotify data
function generateUserTracks(userId) {
    const totalTracks = realTracksData.items.length;
    const indices = Array.from({ length: totalTracks }, (_, i) => i);

    // Fisher-Yates shuffle
    for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
    }

    return indices.slice(0, 100).map((idx) => realTracksData.items[idx]);
}

// In-memory cache: persists until server restart
const artistCache = new Map();
const trackCache = new Map();
const userProfileCache = new Map(); // Store user -> profile mapping

/**
 * Set music profile for a user (called during user creation)
 * @param {string} userId - User ID
 * @param {string} profileKey - Music profile key
 */
function setUserProfile(userId, profileKey) {
    userProfileCache.set(userId, profileKey);
}

/**
 * Get mock Spotify data for a given API path
 * @param {string} path - Spotify API path (e.g., '/me/top/artists')
 * @param {object} params - Query parameters (limit, offset, etc.)
 * @param {string} userId - User ID for generating unique data
 * @returns {object} Mock data matching Spotify API response format
 */
function getMockSpotifyData(path, params = {}, userId = 'default') {
    if (path.includes('/me/top/artists')) {
        if (!artistCache.has(userId)) {
            const profileKey = userProfileCache.get(userId);
            artistCache.set(userId, generateUserArtists(userId, profileKey));
        }
        const userArtists = artistCache.get(userId);

        const limit = params.limit || 20;
        const offset = params.offset || 0;
        const items = userArtists.slice(offset, offset + limit);

        return {
            items,
            total: userArtists.length,
        };
    }

    if (path.includes('/me/top/tracks')) {
        if (!trackCache.has(userId)) {
            trackCache.set(userId, generateUserTracks(userId));
        }
        const userTracks = trackCache.get(userId);

        const limit = params.limit || 20;
        const offset = params.offset || 0;
        const items = userTracks.slice(offset, offset + limit);

        return {
            items,
            total: userTracks.length,
        };
    }

    // Default mock response for unknown paths
    return {
        items: [],
        total: 0,
    };
}

module.exports = {
    getMockSpotifyData,
    setUserProfile,
};
