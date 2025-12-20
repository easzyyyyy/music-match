/**
 * Users Seeder
 * Creates test users with realistic data
 */

const User = require('@/models/User');
const { createTestUser } = require('@/scripts/factories/userFactory');
const { updateSpotifyData } = require('@/lib/spotifyDataManager');

/**
 * Seed test users with music profiles
 * @param {number} count - Number of users to create
 * @returns {Array} Created user documents
 */
async function seedUsers(count) {
    console.log(`\n👥 Creating ${count} test users with music profiles...`);
    const users = [];

    for (let i = 0; i < count; i++) {
        const userData = createTestUser(i, count);
        const user = new User(userData);
        await user.save();

        // Update Spotify data for the new user
        await updateSpotifyData(user._id);

        users.push(user);
        console.log(
            `  ✅ Created: ${user.username} (${userData.musicProfile})`
        );
    }

    return users;
}

module.exports = {
    seedUsers,
};
