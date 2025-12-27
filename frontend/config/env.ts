export const env = {
    NODE_ENV: process.env.NODE_ENV as string,
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL as string,
} as const;

// Check for missing env vars
(Object.entries(env) as [string, string][]).forEach(([key, value]) => {
    if (!value) {
        throw new Error(`Missing environment variable: ${key}`);
    }
});
