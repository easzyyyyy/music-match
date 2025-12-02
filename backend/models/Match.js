const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
    user1: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    user2: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    user1Status: {
        type: String,
        enum: ["notAnswered", "pending", "match", "refused"],
        default: "notAnswered"
    },
    user2Status: {
        type: String,
        enum: ["notAnswered", "pending", "match", "refused"],
        default: "notAnswered"
    },
    overallStatus: {
        type: String,
        enum: ["pending", "match", "refused"],
        default: "pending"
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Update overall status before saving
matchSchema.pre("save", async function() {
    // If either user refuses, overall is refused
    if (this.user1Status === "refused" || this.user2Status === "refused") {
        this.overallStatus = "refused";
    }
    // If both match, overall is match
    else if (this.user1Status === "match" && this.user2Status === "match") {
        this.overallStatus = "match";
    }
    // If at least one has answered but not both matched, overall is pending
    else if (this.user1Status !== "notAnswered" || this.user2Status !== "notAnswered") {
        this.overallStatus = "pending";
    }
    // Otherwise not answered
    else {
        this.overallStatus = "notAnswered";
    }

    this.updatedAt = new Date();
});

module.exports = mongoose.model("Match", matchSchema);

