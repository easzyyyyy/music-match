/**
 * Environment variables validation
 * Ensures all required environment variables are present and valid
 *
 * Usage:
 *   const { env, logEnvConfig } = require('@/config/env.validation');
 *   console.log(env.PORT);
 *   logEnvConfig();
 */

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

// Required only in production
const REQUIRED_PROD_VARS = ['FIREBASE_SERVICE_ACCOUNT_JSON'];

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
        throw new Error(
            `❌ Missing required environment variables:\n\n` +
                `${missing.map((v) => `   • ${v}`).join('\n')}\n\n` +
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

    // Parse and validate values
    const port = parseInt(process.env.PORT || '3000', 10);
    if (Number.isNaN(port) || port < 1 || port > 65535) {
        throw new Error(`❌ Invalid PORT: must be between 1 and 65535`);
    }

    const mongoUri = process.env.MONGODB_URI;
    if (
        !mongoUri.startsWith('mongodb://') &&
        !mongoUri.startsWith('mongodb+srv://')
    ) {
        throw new Error(
            `❌ MONGODB_URI must start with "mongodb://" or "mongodb+srv://"`
        );
    }

    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl.startsWith('redis://') && !redisUrl.startsWith('rediss://')) {
        throw new Error(
            `❌ REDIS_URL must start with "redis://" or "rediss://"`
        );
    }

    const spotifyRedirectUri = process.env.SPOTIFY_REDIRECT_URI;
    if (
        !spotifyRedirectUri.startsWith('http://') &&
        !spotifyRedirectUri.startsWith('https://')
    ) {
        throw new Error(
            `❌ SPOTIFY_REDIRECT_URI must start with "http://" or "https://"`
        );
    }

    // Validate JWT_SECRET strength in production
    const jwtSecret = process.env.JWT_SECRET;
    if (nodeEnv === 'production' && jwtSecret.length < 32) {
        throw new Error(
            `❌ JWT_SECRET must be at least 32 characters in production`
        );
    }

    // Return validated configuration
    return {
        NODE_ENV: nodeEnv,
        PORT: port,
        DEBUG: process.env.DEBUG === 'true',
        VERBOSE: process.env.VERBOSE === 'true',
        LOG_LEVEL: process.env.LOG_LEVEL || 'info',
        MONGODB_URI: mongoUri,
        REDIS_URL: redisUrl,
        SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
        SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
        SPOTIFY_REDIRECT_URI: spotifyRedirectUri,
        SPOTIFY_DATA_CACHE_DAYS: parseInt(
            process.env.SPOTIFY_DATA_CACHE_DAYS || '7',
            10
        ),
        JWT_SECRET: jwtSecret,
        JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
        FIREBASE_SERVICE_ACCOUNT_JSON:
            process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
        SENTRY_DSN: process.env.SENTRY_DSN,
    };
}

// Check if we're in a backend context
const isBackendContext =
    __dirname.includes('backend') ||
    require.main?.filename?.includes('backend') ||
    process.cwd().includes('backend') ||
    process.env.NODE_ENV === 'test' ||
    process.env.RAILWAY_SERVICE_NAME === 'music-match-backend';

// Validated environment configuration
const env = isBackendContext ? validateEnv() : {};

// Environment helpers
const isProduction = env.NODE_ENV === 'production';
const isDevelopment = env.NODE_ENV === 'development';
const isTest = env.NODE_ENV === 'test';

/**
 * Log environment configuration on startup
 */
function logEnvConfig() {
    if (!isBackendContext) return;

    console.log('');
    console.log('🔧 Environment Configuration');
    console.log('━'.repeat(50));
    console.log(`   Environment:       ${env.NODE_ENV}`);
    console.log(`   Port:              ${env.PORT}`);
    console.log(`   Debug mode:        ${env.DEBUG ? '✅' : '❌'}`);
    console.log(`   Log level:         ${env.LOG_LEVEL}`);
    console.log('');
    console.log('🔌 Services');
    console.log('━'.repeat(50));

    const mongoHost = env.MONGODB_URI?.includes('@')
        ? env.MONGODB_URI.split('@')[1]?.split('/')[0] || 'local'
        : 'local';
    console.log(`   MongoDB:           ${mongoHost}`);

    const redisHost = env.REDIS_URL?.includes('@')
        ? env.REDIS_URL.split('@')[1]?.split(':')[0] || 'local'
        : 'local';
    console.log(`   Redis:             ${redisHost}`);

    const spotifyClient =
        env.SPOTIFY_CLIENT_ID?.substring(0, 8) + '...' || 'N/A';
    console.log(`   Spotify Client:    ${spotifyClient}`);

    if (env.SENTRY_DSN) {
        console.log(`   Sentry:            ✅ Configured`);
    }

    console.log('━'.repeat(50));
    console.log('');
}

module.exports = {
    env,
    validateEnv,
    logEnvConfig,
    isProduction,
    isDevelopment,
    isTest,
};
