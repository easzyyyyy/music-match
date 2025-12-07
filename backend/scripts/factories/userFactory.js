/**
 * User Factory - Creates test users with realistic data
 */

const { getProfileForUserIndex } = require('@/lib/mocks/musicProfiles');
const { setUserProfile } = require('@/lib/mocks/spotifyMock');

const testUsernames = [
    'luna_vibes',
    'alex_beats',
    'jordan_sounds',
    'casey_melodies',
    'morgan_tunes',
    'taylor_rhythm',
    'sam_harmony',
    'quinn_notes',
    'river_music',
    'sage_echoes',
    'phoenix_groove',
    'indie_soul',
    'wave_seeker',
    'beat_hunter',
    'sonic_dreamer',
    'track_collector',
    'rhythm_lover',
    'echo_finder',
    'harmony_quest',
    'tempo_master',
];

/**
 * Generate a random avatar URL
 * Uses UI Avatars for consistent, accessible avatar generation
 * @param {string} username - Username for the avatar
 * @returns {string} Avatar URL
 */
function getRandomAvatar(username) {
    // UI Avatars generates initials-based avatars
    // Gives consistent, accessible avatars for each username
    const encodedUsername = encodeURIComponent(username);
    return `https://ui-avatars.com/api/?name=${encodedUsername}&background=random&size=200`;
}

/**
 * Create a test user object with assigned music profile
 * @param {number} index - Index for generating unique users (determines profile)
 * @param {number} totalUsers - Total number of users being created
 * @returns {Object} User data
 */
function createTestUser(index = 0, totalUsers = 20) {
    const uniqueIndex = index % testUsernames.length;
    const baseUsername = testUsernames[uniqueIndex];
    const spotifyId = `test_user_${index}_${Date.now()}`;

    // Convert 'luna_vibes' to 'Luna Vibes'
    const formattedUsername = baseUsername
        .split('_')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

    // Assign music profile based on index
    const profileKey = getProfileForUserIndex(index, totalUsers);

    // Register profile in mock system (will be used when generating Spotify data)
    setUserProfile(spotifyId, profileKey);

    return {
        spotifyId,
        username: formattedUsername,
        avatar: getRandomAvatar(formattedUsername),
        spotifyAccessToken: `test_token_${spotifyId}`,
        spotifyRefreshToken: `test_refresh_${spotifyId}`,
        isTestUser: true,
        musicProfile: profileKey,
    };
}

module.exports = {
    createTestUser,
    getRandomAvatar,
    testUsernames,
};
