#!/usr/bin/env node

/**
 * Reset test data script
 * Removes all test users and their related data (matches, messages, etc.)
 * Keeps real users from Spotify authentication intact
 *
 * Usage: node scripts/reset-db.js
 */

require('module-alias/register');
require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');

const User = require('@/models/User');
const Match = require('@/models/Match');
const SwipeSession = require('@/models/SwipeSession');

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

    // Find all users referenced in Match or SwipeSession that don't exist
    console.log('\n🔍 Finding orphaned references...');

    const allMatchUsers = new Set();
    const matches = await Match.find({});
    matches.forEach((m) => {
        allMatchUsers.add(m.user1.toString());
        allMatchUsers.add(m.user2.toString());
    });

    const allSessionUsers = new Set();
    const sessions = await SwipeSession.find({});
    sessions.forEach((s) => {
        allSessionUsers.add(s.userId.toString());
    });

    const allReferencedUsers = new Set([...allMatchUsers, ...allSessionUsers]);
    const validUserIdStrings = validUserIds.map((id) => id.toString());
    const orphanedUserIds = Array.from(allReferencedUsers).filter(
        (id) => !validUserIdStrings.includes(id)
    );

    console.log(`   - References in Matches: ${allMatchUsers.size}`);
    console.log(`   - References in SwipeSessions: ${allSessionUsers.size}`);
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

    // Delete all swipe sessions for test users or non-existent users
    console.log('\n🗑️  Deleting invalid swipe sessions...');
    const deletedSessions = await SwipeSession.deleteMany({
        userId: { $in: usersToClean },
    });
    console.log(`✅ Deleted ${deletedSessions.deletedCount} swipe sessions`);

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
    const remainingSessions = await SwipeSession.countDocuments({
        userId: { $in: usersToClean },
    });

    console.log(`  - Remaining invalid matches: ${remainingMatches}`);
    console.log(`  - Remaining invalid sessions: ${remainingSessions}`);

    return {
        deletedUsers: deletedUsers.deletedCount,
        deletedMatches: deletedMatches.deletedCount,
        deletedSessions: deletedSessions.deletedCount,
        orphanedReferences: orphanedUserIds.length,
    };
}

// Standalone function for direct execution
async function resetTestDataStandalone() {
    try {
        // Connect to MongoDB
        const mongoUrl =
            process.env.MONGODB_URI || 'mongodb://localhost:27017/music-match';
        console.log(`🔗 Connecting to MongoDB: ${mongoUrl}`);

        await mongoose.connect(mongoUrl);
        console.log('✅ Connected to MongoDB');

        await resetTestData();

        // Clean up orphaned sessions (from users that may have been deleted before)
        console.log('\n🧹 Cleaning orphaned swipe sessions...');
        const allUsers = await User.find({});
        const validUserIds = allUsers.map((u) => u._id.toString());
        const deletedOrphaned = await SwipeSession.deleteMany({
            userId: { $nin: allUsers.map((u) => u._id) },
        });
        console.log(
            `✅ Deleted ${deletedOrphaned.deletedCount} orphaned sessions`
        );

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
