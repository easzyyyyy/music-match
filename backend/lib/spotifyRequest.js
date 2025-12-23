const axios = require('axios');
const { getMockSpotifyData } = require('@/lib/mocks/spotifyMock');
const User = require('@/models/User');
const { env } = require('@/config/env.validation');

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Track ongoing token refreshes to prevent parallel saves
const refreshLocks = new Map();

// Helper function to delay execution
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Refresh expired Spotify token using refresh token
async function refreshSpotifyAccessToken(user) {
    try {
        // For test users, skip token refresh
        if (user.isTestUser) {
            console.log(`⏭️  Skipping token refresh for test user ${user._id}`);
            return user.spotifyAccessToken;
        }

        if (!user.spotifyRefreshToken) {
            const error = new Error('Refresh token not available for user');
            error.code = 'SPOTIFY_REFRESH_NOT_AVAILABLE';
            throw error;
        }

        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: user.spotifyRefreshToken,
                client_id: env.SPOTIFY_CLIENT_ID,
                client_secret: env.SPOTIFY_CLIENT_SECRET,
            }).toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            }
        );

        // Update token in database
        user.spotifyAccessToken = response.data.access_token;
        if (response.data.refresh_token) {
            user.spotifyRefreshToken = response.data.refresh_token;
        }
        await user.save();

        return response.data.access_token;
    } catch (err) {
        // Detect refresh token expiration (Spotify returns 400 with 'invalid_grant')
        if (
            err.response &&
            err.response.status === 400 &&
            err.response.data?.error === 'invalid_grant'
        ) {
            console.error('Spotify refresh token expired for user', user._id);
            const error = new Error('Spotify refresh token expired');
            error.code = 'SPOTIFY_REFRESH_EXPIRED';
            throw error;
        }
        console.error('Error refreshing Spotify token:', err);
        throw err;
    }
}

// Make request to Spotify API
async function makeSpotifyApiCall(token, path, params) {
    return axios.get(`${SPOTIFY_API_BASE}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        params,
    });
}

// Call Spotify API with automatic token refresh if expired
async function spotifyRequest(user, path, params = {}) {
    try {
        // For test users, return mock data
        if (user.isTestUser) {
            return getMockSpotifyData(
                path,
                params,
                user._id.toString(),
                user.musicProfile
            );
        }

        const res = await makeSpotifyApiCall(
            user.spotifyAccessToken,
            path,
            params
        );
        return res.data;
    } catch (err) {
        // If token is expired (401), try to refresh
        if (err.response?.status === 401) {
            try {
                const userId = user._id.toString();

                // Check if a refresh is already in progress for this user
                if (refreshLocks.has(userId)) {
                    await refreshLocks.get(userId);
                    user = await User.findById(user._id);
                } else {
                    const refreshPromise = refreshSpotifyAccessToken(
                        user
                    ).finally(() => {
                        refreshLocks.delete(userId);
                    });
                    refreshLocks.set(userId, refreshPromise);
                    await refreshPromise;
                }

                // Retry request with refreshed token
                const res = await makeSpotifyApiCall(
                    user.spotifyAccessToken,
                    path,
                    params
                );
                return res.data;
            } catch (refreshErr) {
                // Detect refresh token expiration and propagate structured error
                if (refreshErr.code === 'SPOTIFY_REFRESH_EXPIRED') {
                    return Promise.reject({
                        code: 'SPOTIFY_REFRESH_EXPIRED',
                        message:
                            'Spotify refresh token expired, user must re-login.',
                    });
                }
                console.error('Token refresh failed:', refreshErr.message);
                throw refreshErr;
            }
        }

        // If rate limited (429), wait and retry
        if (err.response?.status === 429) {
            const retryAfter = err.response.headers['retry-after'];
            const delayMs = retryAfter ? parseInt(retryAfter) * 1000 : 1000; // Default to 1 second if no header
            console.log(`Rate limited, retrying after ${delayMs}ms`);
            await delay(delayMs);
            // Retry the request once
            const res = await makeSpotifyApiCall(
                user.spotifyAccessToken,
                path,
                params
            );
            return res.data;
        }

        console.error('Spotify API error:', err.response?.data || err.message);
        throw err;
    }
}

module.exports = {
    spotifyRequest,
    makeSpotifyApiCall,
};
