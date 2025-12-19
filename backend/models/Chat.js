const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema(
    {
        // ID of the chat in Firestore (for reference)
        firebaseChatId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        // The two participants of the chat (match)
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
                required: true,
            },
        ],
        // Metadata of the last message (for quick display in the list)
        lastMessage: {
            text: String,
            senderId: mongoose.Schema.Types.ObjectId,
            createdAt: Date,
        },
        // Status of the chat
        isActive: {
            type: Boolean,
            default: true,
        },
        // Date of creation of the match/chat
        createdAt: {
            type: Date,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Composite index to quickly search for a user's chats
chatSchema.index({ participants: 1, isActive: 1 });

// Method to check if a user is part of the chat
chatSchema.methods.hasParticipant = function (userId) {
    return this.participants.some(
        (p) => p._id.toString() === userId.toString()
    );
};

module.exports = mongoose.model('Chat', chatSchema);
