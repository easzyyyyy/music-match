const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const User = require('@/models/User');
const Match = require('@/models/Match');
const { createTestUser } = require('@/scripts/factories/userFactory');
const app = require('@/app');
const { env } = require('@/config/env.validation');

// Global variable to hold the in-memory MongoDB server instance
let mongoServer;

// Setup: Create and connect to in-memory MongoDB before all tests
beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
});

// Teardown: Disconnect and stop in-memory MongoDB after all tests
afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('GET /api/matches', () => {
    // Clean up database before each test to ensure isolation
    beforeEach(async () => {
        await User.deleteMany({});
        await Match.deleteMany({});
    });

    // Test case: Verify that unauthenticated requests are rejected
    it('should return 401 if not authenticated', async () => {
        const res = await request(app).get('/api/matches');
        expect(res.statusCode).toBe(401);
    });

    // Test case: Verify that authenticated users receive candidate profiles
    it('should return candidate profiles for an authenticated user', async () => {
        // Create the authenticated user
        const user1 = new User(createTestUser(1));
        await user1.save();

        // Create potential match candidates (other users that can be shown)
        const user2 = new User(createTestUser(2));
        const user3 = new User(createTestUser(3));
        await user2.save();
        await user3.save();

        // Generate JWT token for user1
        const token = jwt.sign(
            { userId: user1._id.toString() },
            env.JWT_SECRET || 'testsecret'
        );

        // Make authenticated API request
        const res = await request(app)
            .get('/api/matches')
            .set('Authorization', `Bearer ${token}`);

        // Verify response status is 200 OK
        expect(res.statusCode).toBe(200);

        // Verify response structure
        expect(res.body).toHaveProperty('matches');
        expect(res.body).toHaveProperty('pagination');
        expect(Array.isArray(res.body.matches)).toBe(true);

        // Verify pagination structure
        expect(res.body.pagination).toHaveProperty('pageSize');
        expect(res.body.pagination).toHaveProperty('hasMore');
        expect(typeof res.body.pagination.hasMore).toBe('boolean');

        // If matches are returned, verify their structure
        if (res.body.matches.length > 0) {
            const candidate = res.body.matches[0];

            // Each candidate should have these required fields
            expect(candidate).toHaveProperty('userId');
            expect(candidate).toHaveProperty('username');
            expect(candidate).toHaveProperty('score');
            expect(candidate).toHaveProperty('status');
            expect(candidate).toHaveProperty('topTracks');
            expect(candidate).toHaveProperty('topArtists');

            // Verify data types
            expect(typeof candidate.userId).toBe('string');
            expect(typeof candidate.username).toBe('string');
            expect(typeof candidate.score).toBe('number');
            expect(Array.isArray(candidate.topTracks)).toBe(true);
            expect(Array.isArray(candidate.topArtists)).toBe(true);

            // User should not see themselves in the candidate list
            expect(candidate.userId).not.toBe(user1._id.toString());
        }
    });

    // Test case: Verify pagination respects pageSize parameter
    it('should respect pageSize parameter', async () => {
        // Create authenticated user
        const user1 = new User(createTestUser(1));
        await user1.save();

        // Create multiple potential match candidates
        for (let i = 2; i <= 12; i++) {
            const user = new User(createTestUser(i));
            await user.save();
        }

        // Generate JWT token for user1
        const token = jwt.sign(
            { userId: user1._id.toString() },
            env.JWT_SECRET || 'testsecret'
        );

        // Request with custom pageSize
        const res = await request(app)
            .get('/api/matches?pageSize=5')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.pageSize).toBe(5);

        // Should return at most pageSize candidates
        expect(res.body.matches.length).toBeLessThanOrEqual(5);
    });

    // Test case: Verify invalid pageSize is handled correctly
    it('should use default pageSize for invalid values', async () => {
        // Create authenticated user
        const user1 = new User(createTestUser(1));
        await user1.save();

        // Create some candidate users
        const user2 = new User(createTestUser(2));
        await user2.save();

        // Generate JWT token
        const token = jwt.sign(
            { userId: user1._id.toString() },
            env.JWT_SECRET || 'testsecret'
        );

        // Test with invalid pageSize (should default to 10)
        const res = await request(app)
            .get('/api/matches?pageSize=invalid')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.pagination.pageSize).toBe(10); // Default value
    });

    // Test case: Verify candidates are sorted by compatibility score
    it('should return candidates sorted by compatibility score', async () => {
        // Create authenticated user
        const user1 = new User(createTestUser(1));
        await user1.save();

        // Create multiple candidate users
        for (let i = 2; i <= 5; i++) {
            const user = new User(createTestUser(i));
            await user.save();
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user1._id.toString() },
            env.JWT_SECRET || 'testsecret'
        );

        // Make request
        const res = await request(app)
            .get('/api/matches')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);

        // If we have multiple matches, verify they're sorted by score (descending)
        if (res.body.matches.length > 1) {
            for (let i = 0; i < res.body.matches.length - 1; i++) {
                expect(res.body.matches[i].score).toBeGreaterThanOrEqual(
                    res.body.matches[i + 1].score
                );
            }
        }
    });

    // Test case: Verify user doesn't see already matched profiles
    it('should not show profiles that user has already matched with', async () => {
        // Create users
        const user1 = new User(createTestUser(1));
        const user2 = new User(createTestUser(2));
        const user3 = new User(createTestUser(3));
        await user1.save();
        await user2.save();
        await user3.save();

        // Create a confirmed match between user1 and user2
        const match = new Match({
            user1: user1._id,
            user2: user2._id,
            user1Status: 'match',
            user2Status: 'match',
            overallStatus: 'match',
            createdAt: new Date(),
        });
        await match.save();

        // Generate JWT token for user1
        const token = jwt.sign(
            { userId: user1._id.toString() },
            env.JWT_SECRET || 'testsecret'
        );

        // Get candidate profiles
        const res = await request(app)
            .get('/api/matches')
            .set('Authorization', `Bearer ${token}`);

        expect(res.statusCode).toBe(200);

        // user2 should NOT appear in the candidates list (already matched)
        const hasUser2 = res.body.matches.some(
            (m) => m.userId === user2._id.toString()
        );
        expect(hasUser2).toBe(false);

        // user3 might appear (if the route logic allows it)
        // This depends on your getViewableProfiles implementation
    });
});
