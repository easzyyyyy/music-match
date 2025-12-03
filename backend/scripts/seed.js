#!/usr/bin/env node

/**
 * Seed test data script
 * Creates test users and matches for development and testing
 *
 * Usage: node scripts/seed.js [--reset] [--count=10]
 *
 * Options:
 *   --reset: Reset test data before seeding (runs reset-db.js)
 *   --count: Number of test users to create (default: 8)
 */

// To use @ for imports
require('module-alias/register');

// Load .env
require('dotenv').config();

const mongoose = require('mongoose');

const { seedUsers } = require('./seeders/users');
const { seedMatches } = require('./seeders/matches');

// Parse command line arguments
const args = process.argv.slice(2);
const shouldReset = args.includes('--reset');
const countArg = args.find((arg) => arg.startsWith('--count='));
const userCount = countArg ? parseInt(countArg.split('=')[1]) : 20;

async function seedTestData() {
    try {
        // Connect to MongoDB
        const mongoUrl = process.env.MONGO_URL;
        console.log(`🔗 Connecting to MongoDB: ${mongoUrl}`);

        await mongoose.connect(mongoUrl);
        console.log('✅ Connected to MongoDB');

        // Reset test data if requested
        if (shouldReset) {
            console.log('\n🔄 Resetting test data (--reset flag detected)...');
            const User = require('@/models/User');
            const Match = require('@/models/Match');
            const testUsers = await User.deleteMany({ isTestUser: true });
            const matches = await Match.deleteMany({
                $or: [
                    {
                        user1: {
                            $in: await User.find({ isTestUser: true }).select(
                                '_id'
                            ),
                        },
                    },
                ],
            });
            console.log(
                `✅ Reset ${testUsers.deletedCount} test users and ${matches.deletedCount} matches`
            );
        }

        // Seed users
        const testUsers = await seedUsers(userCount);

        // Seed matches
        const matches = await seedMatches(testUsers);

        // Summary
        console.log(`
✨ Seeding complete!

Summary:
  - Test users created: ${testUsers.length}
  - Matches created: ${matches.length}
    - Confirmed: ${matches.filter((m) => m.overallStatus === 'match').length}
    - Pending: ${matches.filter((m) => m.overallStatus === 'pending').length}

Next steps:
  1. Test users are marked with isTestUser: true
  2. Use npm run seed:reset to reset before next test
  3. All test data is isolated from real users
        `);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding test data:', error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

seedTestData();
