const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('@/models/User');
const Match = require('@/models/Match');
const { createTestUser } = require('@/scripts/factories/userFactory');
const {
    createConfirmedMatch,
    createPendingMatch,
    createRefusedMatch,
} = require('@/scripts/factories/matchFactory');

let mongoServer;

describe('Match Factory Integration', () => {
    beforeAll(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);
    });

    afterAll(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    it('should create and persist a confirmed match in MongoDB', async () => {
        const user1 = new User(createTestUser(1));
        const user2 = new User(createTestUser(2));
        await user1.save();
        await user2.save();
        const matchData = createConfirmedMatch(user1, user2);
        const match = new Match(matchData);
        await match.save();
        const found = await Match.findOne({
            user1: user1._id,
            user2: user2._id,
        });
        expect(found).not.toBeNull();
        expect(found.overallStatus).toBe('match');
    });

    it('should create and persist a pending match in MongoDB', async () => {
        const user1 = new User(createTestUser(3));
        const user2 = new User(createTestUser(4));
        await user1.save();
        await user2.save();
        const matchData = createPendingMatch(user1, user2);
        const match = new Match(matchData);
        await match.save();
        const found = await Match.findOne({
            user1: user1._id,
            user2: user2._id,
        });
        expect(found).not.toBeNull();
        expect(found.overallStatus).toBe('pending');
    });

    it('should create and persist a refused match in MongoDB', async () => {
        const user1 = new User(createTestUser(5));
        const user2 = new User(createTestUser(6));
        await user1.save();
        await user2.save();
        const matchData = createRefusedMatch(user1, user2);
        const match = new Match(matchData);
        await match.save();
        const found = await Match.findOne({
            user1: user1._id,
            user2: user2._id,
        });
        expect(found).not.toBeNull();
        expect(found.overallStatus).toBe('refused');
    });
});
