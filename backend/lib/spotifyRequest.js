const axios = require("axios");
const refreshSpotifyAccessToken = require("@/lib/refreshSpotifyToken");

const SPOTIFY_API_BASE = "https://api.spotify.com/v1";

// Extract user object if provided, otherwise assume it's a token
function extractUserAndToken(userOrToken) {
    if (typeof userOrToken === "object" && userOrToken._id) {
        return { user: userOrToken, token: userOrToken.spotifyAccessToken };
    }
    return { user: null, token: userOrToken };
}

// Make request to Spotify API
async function makeSpotifyApiCall(token, path, params) {
    return axios.get(`${SPOTIFY_API_BASE}${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        params
    });
}

// Call Spotify API with automatic token refresh if expired
async function spotifyRequest(userOrToken, path, params = {}) {
    const { user, token } = extractUserAndToken(userOrToken);

    try {
        const res = await makeSpotifyApiCall(token, path, params);
        return res.data;
    } catch (err) {
        // If token is expired (401) and we have a user object, try to refresh
        if (err.response?.status === 401 && user) {
            try {
                console.log(`Spotify token expired for user ${user._id}, refreshing...`);
                const newAccessToken = await refreshSpotifyAccessToken(user);

                // Retry request with refreshed token
                const res = await makeSpotifyApiCall(newAccessToken, path, params);
                return res.data;
            } catch (refreshErr) {
                console.error("Token refresh failed:", refreshErr.message);
                throw refreshErr;
            }
        }

        console.error("Spotify API error:", err.response?.data || err.message);
        throw err;
    }
}

module.exports = spotifyRequest;

