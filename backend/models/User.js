const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    spotifyId: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    avatar: { type: String },
    spotifyAccessToken: { type: String, required: true },
    spotifyRefreshToken: { type: String },
    lastLogin: { type: Date, default: Date.now },

    // Cached Spotify data for performance
    spotifyData: {
        topArtists: [{ type: Object }],
        topTracks: [{ type: Object }],
        topGenres: [{ type: String }],
        lastUpdated: { type: Date },
    },

    // Only for test users
    isTestUser: { type: Boolean, default: false, index: true },
    musicProfile: { type: String },
});

module.exports = mongoose.model('User', userSchema);
