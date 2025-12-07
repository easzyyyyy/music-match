const axios = require('axios');
const { getMockSpotifyData } = require('@/lib/mocks/spotifyMock');

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

// Track ongoing token refreshes to prevent parallel saves
const refreshLocks = new Map();

// Refresh expired Spotify token using refresh token
async function refreshSpotifyAccessToken(user) {
    try {
        // TODO: Remove this check once we have real users with valid Spotify tokens
        // For test users, skip token refresh since test tokens are not valid with Spotify
        if (user.isTestUser) {
            console.log(`⏭️  Skipping token refresh for test user ${user._id}`);
            return user.spotifyAccessToken;
        }

        if (!user.spotifyRefreshToken) {
            throw new Error('Refresh token not available for user');
        }

        const response = await axios.post(
            'https://accounts.spotify.com/api/token',
            new URLSearchParams({
                grant_type: 'refresh_token',
                refresh_token: user.spotifyRefreshToken,
                client_id: process.env.SPOTIFY_CLIENT_ID,
                client_secret: process.env.SPOTIFY_CLIENT_SECRET,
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
        // TODO: Remove this check once we have real users with valid Spotify tokens
        // For test users, return mock data instead of calling Spotify API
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
        // TODO: BUG - No retry mechanism if refresh token fails
        //       If refresh token is expired (after ~90 days), the error is just logged
        //       User will see "Spotify API error" but can't recover without re-login
        //       Potential solutions:
        //       1. Detect refresh token expiry and return specific error code
        //       2. Frontend catches this and redirects to /login automatically
        //       3. Implement token refresh background job before expiry
        //       4. Store token expiry timestamp and proactively refresh
        //       Impact: Medium - users with expired refresh tokens stuck
        //       Priority: Medium - affects returning users after 90 days
        if (err.response?.status === 401) {
            try {
                const userId = user._id.toString();

                // Check if a refresh is already in progress for this user
                if (refreshLocks.has(userId)) {
                    // Wait for the ongoing refresh to complete
                    await refreshLocks.get(userId);
                    // Reload user to get updated token
                    await user.reload();
                } else {
                    // Start a new refresh and store the promise
                    const refreshPromise = refreshSpotifyAccessToken(
                        user
                    ).finally(() => {
                        // Remove lock when done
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
                console.error('Token refresh failed:', refreshErr.message);
                throw refreshErr;
            }
        }

        console.error('Spotify API error:', err.response?.data || err.message);
        throw err;
    }
}

module.exports = {
    spotifyRequest,
    makeSpotifyApiCall,
};
