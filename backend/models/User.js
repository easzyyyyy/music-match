const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    spotifyId: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    avatar: { type: String },
    description: { type: String, default: 'Salut, j\'utilise MusicMatch' },
    spotifyAccessToken: { type: String, required: true },
    spotifyRefreshToken: { type: String },
    lastLogin: { type: Date, default: Date.now },

    // Cached Spotify data for performance
    spotifyData: {
        top5Artists: [
            {
                id: { type: String },
                name: { type: String },
                image: { type: String },
            },
        ],
        top5Tracks: [
            {
                id: { type: String },
                name: { type: String },
                artists: [{ name: { type: String } }],
                image: { type: String },
            },
        ],
        topArtists: [{ type: String }],
        topTracks: [{ type: String }],
        topGenres: [{ type: String }],
        lastUpdated: { type: Date },
    },

    // Only for test users
    isTestUser: { type: Boolean, default: false, index: true },
    musicProfile: { type: String },
});

module.exports = mongoose.model('User', userSchema);
