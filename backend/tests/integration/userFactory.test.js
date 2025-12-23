const mongoose = require('mongoose');
const User = require('@/models/User');
const { createTestUser } = require('@/scripts/factories/userFactory');
const { env } = require('@/config/env.validation');

describe('User Factory Integration', () => {
    beforeAll(async () => {
        await mongoose.connect(env.MONGODB_URI);
    });

    afterAll(async () => {
        await mongoose.disconnect();
    });

    it('should create and persist a test user in MongoDB', async () => {
        // Generate test user data
        const userData = createTestUser(0);
        // Save to MongoDB
        const user = new User(userData);
        await user.save();

        // Retrieve from MongoDB
        const found = await User.findOne({ spotifyId: userData.spotifyId });
        expect(found).not.toBeNull();
        expect(found.username).toBe(userData.username);
        expect(found.isTestUser).toBe(true);
    });
});
