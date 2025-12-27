const { createClient } = require('redis');
const { env } = require('@/config/env.validation');

/**
 * Redis client for caching
 */
const redisClient = createClient({
    url: env.REDIS_URL || 'redis://localhost:6379',
});

if (env.NODE_ENV !== 'test') {
    redisClient.on('error', (err) => console.error('Redis Client Error', err));
    redisClient.on('connect', () => console.log('📊 Redis connected'));
}

// Connect on module load
redisClient.connect().catch((err) => {
    if (env.NODE_ENV !== 'test') {
        console.error(err);
    }
});

module.exports = redisClient;
