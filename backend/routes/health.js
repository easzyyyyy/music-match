const express = require('express');
const router = express.Router();
const { env } = require('@/config/env.validation');

/**
 * @route   GET /health
 * @desc    Health check endpoint to verify API and services status
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        // Basic health check response
        const healthCheck = {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: env.NODE_ENV || 'development',
        };

        // Check MongoDB connection if mongoose is available
        try {
            const mongoose = require('mongoose');
            if (mongoose.connection.readyState === 1) {
                healthCheck.services = healthCheck.services || {};
                healthCheck.services.mongodb = 'connected';

                // Optional: Test actual database operation
                await mongoose.connection.db.admin().ping();
            } else {
                healthCheck.services = healthCheck.services || {};
                healthCheck.services.mongodb = 'disconnected';
                healthCheck.status = 'degraded';
            }
        } catch {
            // Mongoose not configured or error occurred
            healthCheck.services = healthCheck.services || {};
            healthCheck.services.mongodb = 'not configured';
        }

        // Check Redis connection if redis client is available
        try {
            const redisClient = require('@/config/redis');

            if (redisClient && redisClient.isOpen) {
                await redisClient.ping();
                healthCheck.services = healthCheck.services || {};
                healthCheck.services.redis = 'connected';
            } else {
                healthCheck.services = healthCheck.services || {};
                healthCheck.services.redis = 'disconnected';
                healthCheck.status = 'degraded';
            }
        } catch {
            // Redis not configured or error occurred
            healthCheck.services = healthCheck.services || {};
            healthCheck.services.redis = 'not configured';
        }

        // Return appropriate status code based on health
        const statusCode = healthCheck.status === 'ok' ? 200 : 503;

        res.status(statusCode).json(healthCheck);
    } catch (error) {
        // Catch any unexpected errors
        res.status(503).json({
            status: 'error',
            message: 'Health check failed',
            error: error.message,
            timestamp: new Date().toISOString(),
        });
    }
});

/**
 * @route   GET /health/ready
 * @desc    Readiness probe - checks if app is ready to accept traffic
 * @access  Public
 */
router.get('/ready', async (req, res) => {
    try {
        const mongoose = require('mongoose');

        // App is ready only if MongoDB is connected
        if (mongoose.connection.readyState === 1) {
            res.status(200).json({
                status: 'ready',
                timestamp: new Date().toISOString(),
            });
        } else {
            res.status(503).json({
                status: 'not ready',
                reason: 'Database not connected',
                timestamp: new Date().toISOString(),
            });
        }
    } catch (error) {
        res.status(503).json({
            status: 'not ready',
            reason: error.message,
            timestamp: new Date().toISOString(),
        });
    }
});

/**
 * @route   GET /health/live
 * @desc    Liveness probe - checks if app is alive
 * @access  Public
 */
router.get('/live', (req, res) => {
    // Simple liveness check - if this responds, the app is alive
    res.status(200).json({
        status: 'alive',
        timestamp: new Date().toISOString(),
    });
});

/**
 * @route   GET /health/sentry-test
 * @desc    Test Sentry error tracking integration
 * @access  Public
 */
router.get('/sentry-test', () => {
    throw new Error('Sentry backend test error');
});

module.exports = router;
