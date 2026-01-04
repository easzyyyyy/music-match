/**
 * Sentry initialization - must be imported before anything else
 * See: https://docs.sentry.io/platforms/javascript/guides/node/
 */

const Sentry = require('@sentry/node');
const { nodeProfilingIntegration } = require('@sentry/profiling-node');

// Only initialize if SENTRY_DSN is provided
const sentryDsn = process.env.SENTRY_DSN;

if (sentryDsn) {
    Sentry.init({
        dsn: sentryDsn,
        environment: process.env.NODE_ENV || 'development',
        integrations: [nodeProfilingIntegration()],
        // Performance Monitoring
        tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
        // Profiling
        profilesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
        // Send default PII (IP address, user info)
        sendDefaultPii: true,
    });

    console.log('✅ Sentry initialized');
}

module.exports = Sentry;
