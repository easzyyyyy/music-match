const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('@/models/User');
const { createTestUser } = require('@/scripts/factories/userFactory');

let mongoServer;

describe('User Factory Integration', () => {
    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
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
