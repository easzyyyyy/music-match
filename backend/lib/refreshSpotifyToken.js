const axios = require("axios");
const User = require("@/models/User");

// Refresh expired Spotify token using refresh token
async function refreshSpotifyAccessToken(user) {
    try {
        if (!user.spotifyRefreshToken) {
            throw new Error("Refresh token not available for user");
        }

        const response = await axios.post(
            "https://accounts.spotify.com/api/token",
            new URLSearchParams({
                grant_type: "refresh_token",
                refresh_token: user.spotifyRefreshToken,
                client_id: process.env.SPOTIFY_CLIENT_ID,
                client_secret: process.env.SPOTIFY_CLIENT_SECRET
            }).toString(),
            {
                headers: { "Content-Type": "application/x-www-form-urlencoded" }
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
        console.error("Error refreshing Spotify token:", err);
        throw err;
    }
}

module.exports = refreshSpotifyAccessToken;
