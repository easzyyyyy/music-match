const axios = require("axios");

// Helper to call Spotify API
async function spotifyRequest(accessToken, path, params = {}) {
    try {
        const res = await axios.get(`https://api.spotify.com/v1${path}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
            params
        });
        return res.data;
    } catch (err) {
        console.error("Spotify API error:", err.response?.data || err.message);
        throw err;
    }
}

module.exports = spotifyRequest;
