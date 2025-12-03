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
    try {
        // Connect to MongoDB
        const mongoUrl =
            process.env.MONGODB_URI || 'mongodb://localhost:27017/music-match';
        console.log(`🔗 Connecting to MongoDB: ${mongoUrl}`);

        await mongoose.connect(mongoUrl);
        console.log('✅ Connected to MongoDB');

        // Find all test users
        console.log('\n🔍 Finding test users...');
        const testUsers = await User.find({ isTestUser: true });
        const testUserIds = testUsers.map((u) => u._id);

        console.log(`📊 Found ${testUsers.length} test users to delete`);
        if (testUsers.length > 0) {
            testUsers.forEach((u) =>
                console.log(`  - ${u.username} (${u.spotifyId})`)
            );
        }

        // Delete matches where any participant is a test user
        console.log('\n🗑️  Deleting matches with test users...');
        const deletedMatches = await Match.deleteMany({
            $or: [
                { user1: { $in: testUserIds } },
                { user2: { $in: testUserIds } },
            ],
        });
        console.log(`✅ Deleted ${deletedMatches.deletedCount} matches`);

        // Delete swipe sessions where any participant is a test user
        console.log('🗑️  Deleting swipe sessions with test users...');
        const deletedSessions = await SwipeSession.deleteMany({
            $or: [
                { user: { $in: testUserIds } },
                { targetUser: { $in: testUserIds } },
            ],
        });
        console.log(
            `✅ Deleted ${deletedSessions.deletedCount} swipe sessions`
        );

        // Delete test users
        console.log('\n🗑️  Deleting test users...');
        const deletedUsers = await User.deleteMany({ isTestUser: true });
        console.log(`✅ Deleted ${deletedUsers.deletedCount} test users`);

        // Summary
        console.log('\n✨ Reset complete!');
        console.log(`
Summary:
  - Test users deleted: ${deletedUsers.deletedCount}
  - Matches deleted: ${deletedMatches.deletedCount}
  - Swipe sessions deleted: ${deletedSessions.deletedCount}

Real users remain intact. Ready to seed new test data.
        `);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting test data:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

resetTestData();
