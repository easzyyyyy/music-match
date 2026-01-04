export const env = {
    NODE_ENV: process.env.NODE_ENV as string,
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL as string,
    EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN as
        | string
        | undefined,
} as const;

// Check for missing required env vars (excluding optional ones)
const requiredVars = ['NODE_ENV', 'EXPO_PUBLIC_API_URL'] as const;
requiredVars.forEach((key) => {
    if (!env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
});
