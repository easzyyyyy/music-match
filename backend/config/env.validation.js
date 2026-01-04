/**
 * Environment variables validation
 * Ensures all required environment variables are present and valid
 *
 * Usage:
 *   const { env, logEnvConfig } = require('@/config/env.validation');
 *
 *   // Use env instead of process.env
 *   console.log(env.PORT);
 *
 *   // Log config on startup (safe - no secrets)
 *   logEnvConfig();
 */

const fs = require('fs');
const path = require('path');

// Load .env.test if in test mode and file exists
// In CI (GitHub Actions), vars are already in process.env, so this is optional
if (process.env.NODE_ENV === 'test') {
    const envTestPath = path.join(__dirname, '..', '.env.test');
    if (fs.existsSync(envTestPath)) {
        require('dotenv').config({ path: envTestPath });
        console.log('✅ Loaded .env.test file');
    } else {
        console.log(
            'ℹ️  No .env.test file found, using environment variables from CI/runtime'
        );
    }
}

// Required environment variables for all environments
const REQUIRED_BASE_VARS = [
    'NODE_ENV',
    'MONGODB_URI',
    'REDIS_URL',
    'SPOTIFY_CLIENT_ID',
    'SPOTIFY_CLIENT_SECRET',
    'SPOTIFY_REDIRECT_URI',
    'JWT_SECRET',
];

// Required only in production (file exists in dev)
const REQUIRED_PROD_VARS = ['FIREBASE_SERVICE_ACCOUNT_JSON'];

// Required only in development
const REQUIRED_DEV_VARS = [];

/**
 * Validate that all required environment variables are present
 * @throws Error if any required variable is missing or invalid
 */
function validateEnv() {
    const missing = [];
    const nodeEnv = process.env.NODE_ENV || 'development';

    // Check base required variables
    for (const varName of REQUIRED_BASE_VARS) {
        if (!process.env[varName]) {
            missing.push(varName);
        }
    }

    // Check development-specific variables
    if (nodeEnv === 'development') {
        for (const varName of REQUIRED_DEV_VARS) {
            if (!process.env[varName]) {
                console.warn(
                    `⚠️  Warning: ${varName} is not set. Spotify OAuth may not work in development.`
                );
            }
        }
    }

    // Check production-specific variables
    if (nodeEnv === 'production') {
        for (const varName of REQUIRED_PROD_VARS) {
            if (!process.env[varName]) {
                missing.push(varName);
            }
        }
    }

    // Throw error if any required variables are missing
    if (missing.length > 0) {
        let configSource = '';
        if (nodeEnv === 'test') {
            configSource = '.env.test file or GitHub Actions secrets';
        } else if (nodeEnv === 'production') {
            configSource = 'Railway environment variables';
        } else {
            configSource = '.env file';
        }

        throw new Error(
            `❌ Missing required environment variables:\n\n` +
                `${missing.map((v) => `   • ${v}`).join('\n')}\n\n` +
                `Please verify that these variables are set in your ${configSource}.\n` +
                `Environment: ${nodeEnv}\n`
        );
    }

    // Validate NODE_ENV
    if (!['development', 'production', 'test'].includes(nodeEnv)) {
        throw new Error(
            `❌ Invalid NODE_ENV: "${nodeEnv}"\n` +
                `   Must be one of: development, production, test`
        );
    }

    // Validate and parse PORT
    const port = parseInt(process.env.PORT || '3000', 10);
    if (Number.isNaN(port) || port < 1 || port > 65535) {
        throw new Error(
            `❌ Invalid PORT: "${process.env.PORT}"\n` +
                `   Must be a number between 1 and 65535`
        );
    }

    // Validate MONGODB_URI format
    const mongoUri = process.env.MONGODB_URI;
    if (
        !mongoUri.startsWith('mongodb://') &&
        !mongoUri.startsWith('mongodb+srv://')
    ) {
        throw new Error(
            `❌ Invalid MONGODB_URI format\n` +
                `   Must start with "mongodb://" or "mongodb+srv://"\n` +
                `   Got: ${mongoUri.substring(0, 20)}...`
        );
    }

    // Validate REDIS_URL format
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl.startsWith('redis://') && !redisUrl.startsWith('rediss://')) {
        throw new Error(
            `❌ Invalid REDIS_URL format\n` +
                `   Must start with "redis://" or "rediss://"\n` +
                `   Got: ${redisUrl.substring(0, 20)}...`
        );
    }

    // Validate SPOTIFY_REDIRECT_URI format
    const spotifyRedirectUri = process.env.SPOTIFY_REDIRECT_URI;
    if (
        !spotifyRedirectUri.startsWith('http://') &&
        !spotifyRedirectUri.startsWith('https://')
    ) {
        throw new Error(
            `❌ Invalid SPOTIFY_REDIRECT_URI format\n` +
                `   Must start with "http://" or "https://"\n` +
                `   Got: ${spotifyRedirectUri}`
        );
    }

    // Validate JWT_SECRET strength in production
    const jwtSecret = process.env.JWT_SECRET;
    if (nodeEnv === 'production') {
        if (jwtSecret.length < 32) {
            throw new Error(
                `❌ JWT_SECRET is too weak for production\n` +
                    `   Must be at least 32 characters\n` +
                    `   Generate a strong secret: openssl rand -base64 64`
            );
        }

        if (
            jwtSecret.includes('change') ||
            jwtSecret.includes('dev') ||
            jwtSecret.includes('test')
        ) {
            throw new Error(
                `❌ JWT_SECRET appears to be a development/test secret\n` +
                    `   Never use development secrets in production!\n` +
                    `   Generate a strong secret: openssl rand -base64 64`
            );
        }
    }

    // Parse optional numeric values
    const spotifyDataCacheDays = parseInt(
        process.env.SPOTIFY_DATA_CACHE_DAYS || '7',
        10
    );

    // Parse boolean values
    const debug = process.env.DEBUG === 'true';
    const verbose = process.env.VERBOSE === 'true';

    // Validate LOG_LEVEL
    const logLevel = process.env.LOG_LEVEL || 'info';
    if (!['error', 'warn', 'info', 'debug'].includes(logLevel)) {
        console.warn(
            `⚠️  Invalid LOG_LEVEL: "${logLevel}". Defaulting to "info"`
        );
    }

    // Return validated configuration
    return {
        NODE_ENV: nodeEnv,
        PORT: port,
        DEBUG: debug,
        VERBOSE: verbose,
        LOG_LEVEL: logLevel,
        MONGODB_URI: mongoUri,
        REDIS_URL: redisUrl,
        SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
        SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
        SPOTIFY_REDIRECT_URI: spotifyRedirectUri,
        SPOTIFY_DATA_CACHE_DAYS: spotifyDataCacheDays,
        JWT_SECRET: jwtSecret,
        JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
        FIREBASE_SERVICE_ACCOUNT_JSON:
            process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
        SENTRY_DSN: process.env.SENTRY_DSN,
    };
}

// Check if we're in a backend context (skip validation for frontend builds)
// Frontend builds may require this module indirectly via workspace hoisting
const isBackendContext =
    __dirname.includes('backend') || // This file is always in backend/config
    require.main?.filename?.includes('backend') ||
    process.cwd().includes('backend') ||
    process.env.NODE_ENV === 'test' || // Tests always run backend code
    process.env.RAILWAY_SERVICE_NAME === 'music-match-backend';

// Validated environment configuration
const env = isBackendContext ? validateEnv() : {};

// Environment helpers
const isProduction = env.NODE_ENV === 'production';
const isDevelopment = env.NODE_ENV === 'development';
const isTest = env.NODE_ENV === 'test';

/**
 * Log environment configuration on startup
 * Safe to call - masks sensitive information
 */
function logEnvConfig() {
    // Skip logging if not in backend context
    if (!isBackendContext) {
        return;
    }

    console.log('');
    console.log('🔧 Environment Configuration');
    console.log('━'.repeat(50));
    console.log(`   Environment:       ${env.NODE_ENV}`);
    console.log(`   Port:              ${env.PORT}`);
    console.log(
        `   Debug mode:        ${env.DEBUG ? '✅ Enabled' : '❌ Disabled'}`
    );
    console.log(
        `   Verbose logging:   ${env.VERBOSE ? '✅ Enabled' : '❌ Disabled'}`
    );
    console.log(`   Log level:         ${env.LOG_LEVEL}`);
    console.log('');
    console.log('🔌 Services');
    console.log('━'.repeat(50));

    // MongoDB connection info (mask password)
    let mongoHost = 'N/A';
    if (env.MONGODB_URI && typeof env.MONGODB_URI === 'string') {
        mongoHost = env.MONGODB_URI.includes('@')
            ? env.MONGODB_URI.split('@')[1]?.split('/')[0] || 'local'
            : 'local';
    }
    console.log(`   MongoDB:           ${mongoHost}`);

    // Redis connection info (mask password)
    let redisHost = 'N/A';
    if (env.REDIS_URL && typeof env.REDIS_URL === 'string') {
        redisHost = env.REDIS_URL.includes('@')
            ? env.REDIS_URL.split('@')[1]?.split(':')[0] || 'local'
            : 'local';
    }
    console.log(`   Redis:             ${redisHost}`);

    // Spotify (show only first 8 chars of client ID)
    let spotifyClient = 'N/A';
    if (env.SPOTIFY_CLIENT_ID && typeof env.SPOTIFY_CLIENT_ID === 'string') {
        spotifyClient = `${env.SPOTIFY_CLIENT_ID.substring(0, 8)}...`;
    }
    console.log(`   Spotify Client:    ${spotifyClient}`);

    // Sentry (if configured)
    if (env.SENTRY_DSN) {
        console.log(`   Sentry:            ✅ Configured`);
    }

    console.log('━'.repeat(50));
    console.log('');
}

/**
 * Get safe environment info for logging/debugging
 * Excludes all sensitive values
 */
function getSafeEnvInfo() {
    // Return empty object if not in backend context
    if (!isBackendContext) {
        return {};
    }

    return {
        NODE_ENV: env.NODE_ENV,
        PORT: env.PORT,
        DEBUG: env.DEBUG,
        VERBOSE: env.VERBOSE,
        LOG_LEVEL: env.LOG_LEVEL,
        MONGODB_HOST: env.MONGODB_URI?.includes('@')
            ? env.MONGODB_URI.split('@')[1]?.split('/')[0] || 'local'
            : 'local',
        REDIS_HOST: env.REDIS_URL?.includes('@')
            ? env.REDIS_URL.split('@')[1]?.split(':')[0] || 'local'
            : 'local',
        SPOTIFY_CONFIGURED: Boolean(env.SPOTIFY_CLIENT_ID),
        SENTRY_CONFIGURED: Boolean(env.SENTRY_DSN),
    };
}

module.exports = {
    env,
    validateEnv,
    logEnvConfig,
    getSafeEnvInfo,
    isProduction,
    isDevelopment,
    isTest,
};
