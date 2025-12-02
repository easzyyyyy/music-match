const express = require("express");
const router = express.Router();
const authMiddleware = require("@/middleware/auth");
const User = require("@/models/User");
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

// GET /me - user profile
router.get("/", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            displayName: user.displayName,
            profileImage: user.profileImage
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// GET /me/top-tracks - user's top tracks from Spotify
router.get("/top-tracks", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const accessToken = user.spotifyAccessToken;
        if (!accessToken) return res.status(400).json({ message: "Spotify access token missing" });

        const limit = parseInt(req.query.limit) || 5;
        const data = await spotifyRequest(accessToken, "/me/top/tracks", { limit });

        res.json(data);
    } catch (err) {
        if (err.response?.status === 401) {
            return res.status(401).json({ message: "Invalid or expired Spotify token" });
        }
        res.status(500).json({ message: "Server error" });
    }
});

// GET /me/top-artists - user's top artists from Spotify
router.get("/top-artists", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const accessToken = user.spotifyAccessToken;
        if (!accessToken) return res.status(400).json({ message: "Spotify access token missing" });

        const limit = parseInt(req.query.limit) || 5;
        const data = await spotifyRequest(accessToken, "/me/top/artists", { limit });

        res.json(data);
    } catch (err) {
        if (err.response?.status === 401) {
            return res.status(401).json({ message: "Invalid or expired Spotify token" });
        }
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
