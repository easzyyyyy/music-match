#!/usr/bin/env node

/**
 * Reset test data script
 * Removes all test users and their related data (matches, messages, etc.)
 * Keeps real users from Spotify authentication intact
 *
 * Usage: node scripts/reset-db.js
 */

require('module-alias/register');

const { env } = require('@/config/env.validation');
const mongoose = require('mongoose');

const User = require('@/models/User');
const Match = require('@/models/Match');

async function resetTestData() {
    console.log('\n🔍 Finding valid users...');

    // Get all valid users (not test users)
    const validUsers = await User.find({ isTestUser: { $ne: true } });
    const validUserIds = validUsers.map((u) => u._id);

    console.log(`📊 Found ${validUsers.length} valid users`);

    // Get test users
    const testUsers = await User.find({ isTestUser: true });
    const testUserIds = testUsers.map((u) => u._id);
    console.log(`📊 Found ${testUsers.length} test users to clean up`);

    // Find all users referenced in Match that don't exist
    console.log('\n🔍 Finding orphaned references...');

    const allMatchUsers = new Set();
    const matches = await Match.find({});
    matches.forEach((m) => {
        allMatchUsers.add(m.user1.toString());
        allMatchUsers.add(m.user2.toString());
    });

    console.log(`   - References in Matches: ${allMatchUsers.size}`);

    // Find orphaned user IDs (referenced in matches but don't exist in User collection)
    const existingUserIds = new Set(
        [...validUserIds, ...testUserIds].map((id) => id.toString())
    );
    const orphanedUserIds = Array.from(allMatchUsers).filter(
        (id) => !existingUserIds.has(id)
    );
    console.log(`   - Orphaned user references: ${orphanedUserIds.length}`);

    // Delete all matches involving test users or non-existent users
    console.log('\n🗑️  Deleting invalid matches...');
    const usersToClean = [
        ...testUserIds,
        ...orphanedUserIds.map((id) => new mongoose.Types.ObjectId(id)),
    ];

    const deletedMatches = await Match.deleteMany({
        $or: [
            { user1: { $in: usersToClean } },
            { user2: { $in: usersToClean } },
        ],
    });
    console.log(`✅ Deleted ${deletedMatches.deletedCount} matches`);

    // Delete test users
    console.log('\n🗑️  Deleting test users...');
    const deletedUsers = await User.deleteMany({ isTestUser: true });
    console.log(`✅ Deleted ${deletedUsers.deletedCount} test users`);

    // Verify cleanup
    console.log('\n✨ Verifying cleanup...');
    const remainingMatches = await Match.countDocuments({
        $or: [
            { user1: { $in: usersToClean } },
            { user2: { $in: usersToClean } },
        ],
    });

    console.log(`  - Remaining invalid matches: ${remainingMatches}`);

    return {
        deletedUsers: deletedUsers.deletedCount,
        deletedMatches: deletedMatches.deletedCount,
        orphanedReferences: orphanedUserIds.length,
    };
}

// Standalone function for direct execution
async function resetTestDataStandalone() {
    try {
        // Connect to MongoDB
        const mongoUrl = env.MONGODB_URI;
        console.log(`🔗 Connecting to MongoDB: ${mongoUrl}`);

        await mongoose.connect(mongoUrl);
        console.log('✅ Connected to MongoDB');

        await resetTestData();

        // Summary
        console.log('\n✨ Reset complete!');
        console.log(`
Real users remain intact. Ready to seed new test data.`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting test data:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

// Export for use in seed.js
module.exports = { resetTestData };

// Run directly if executed as script
if (require.main === module) {
    resetTestDataStandalone();
}
