const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
    users: {
        type: [String],  // array of Spotify IDs
        required: true
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Match", matchSchema);
