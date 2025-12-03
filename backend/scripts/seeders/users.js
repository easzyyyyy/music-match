/**
 * Users Seeder
 * Creates test users with realistic data
 */

const User = require('@/models/User');
const { createTestUser } = require('../factories/userFactory');

/**
 * Seed test users
 * @param {number} count - Number of users to create
 * @returns {Array} Created user documents
 */
async function seedUsers(count) {
    console.log(`\n👥 Creating ${count} test users...`);
    const users = [];

    for (let i = 0; i < count; i++) {
        const userData = createTestUser(i);
        const user = new User(userData);
        await user.save();
        users.push(user);
        console.log(`  ✅ Created: ${user.username}`);
    }

    return users;
}

module.exports = {
    seedUsers,
};
