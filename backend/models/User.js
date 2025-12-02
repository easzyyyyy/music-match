const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    spotifyId: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    profileImage: { type: String },
    spotifyAccessToken: { type: String, required: true },
    spotifyRefreshToken: { type: String },
    lastLogin: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);
