const axios = require('axios');
const { getMockSpotifyData } = require('./mocks/spotifyMock');

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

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
            console.log(`🎭 Returning mock data for test user ${user._id}`);
            return getMockSpotifyData(path);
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
                console.log(
                    `Spotify token expired for user ${user._id}, refreshing...`
                );
                const newAccessToken = await refreshSpotifyAccessToken(user);

                // Retry request with refreshed token
                const res = await makeSpotifyApiCall(
                    newAccessToken,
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

module.exports = spotifyRequest;
