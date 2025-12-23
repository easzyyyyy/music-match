/**
 * Matches Seeder
 * Creates test matches between users
 */

const Match = require('@/models/Match');
const {
    createConfirmedMatch,
    createPendingMatch,
} = require('@/scripts/factories/matchFactory');

/**
 * Seed matches between test users
 * @param {Array} users - Array of user documents
 * @returns {Array} Created match documents
 */
async function seedMatches(users) {
    console.log('\n💞 Creating matches between test users...');
    const matches = [];

    // Create confirmed matches between consecutive pairs
    for (let i = 0; i < users.length - 1; i += 2) {
        const match = new Match(createConfirmedMatch(users[i], users[i + 1]));
        await match.save();
        matches.push(match);
        console.log(
            `  ✅ Confirmed match: ${users[i].username} ↔ ${
                users[i + 1].username
            }`
        );
    }

    // Create pending matches (every 3rd user)
    if (users.length > 2) {
        for (let i = 0; i < Math.floor(users.length / 3); i++) {
            const match = new Match(createPendingMatch(users[i], users[i + 2]));
            await match.save();
            matches.push(match);
            console.log(
                `  ⏳ Pending match: ${users[i].username} → ${
                    users[i + 2].username
                }`
            );
        }
    }

    return matches;
}

module.exports = {
    seedMatches,
};
