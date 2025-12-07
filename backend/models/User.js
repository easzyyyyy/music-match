const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    spotifyId: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    avatar: { type: String },
    spotifyAccessToken: { type: String, required: true },
    spotifyRefreshToken: { type: String },
    lastLogin: { type: Date, default: Date.now },
    isTestUser: { type: Boolean, default: false, index: true },
    musicProfile: { type: String }, // Music profile key for test users
});

module.exports = mongoose.model('User', userSchema);
