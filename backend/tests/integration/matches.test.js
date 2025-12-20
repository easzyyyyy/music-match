const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../../app');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('GET /api/matches', () => {
    it('should return 401 if not authenticated', async () => {
        const res = await request(app).get('/api/matches');
        expect(res.statusCode).toBe(401);
    });

    // Ajoute ici d'autres tests selon les besoins (authentifié, pagination, etc.)
});
