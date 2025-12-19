const Chat = require('@/models/Chat');
const { db, admin } = require('@/config/firebase');

/**
 * Creates a chat between two users if it doesn't already exist
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {Promise<Object>} The created or existing chat
 */
async function createChat(userId1, userId2) {
    try {
        // Check if chat already exists
        const existingChat = await Chat.findOne({
            participants: { $all: [userId1, userId2] },
            isActive: true,
        });

        if (existingChat) {
            return existingChat;
        }

        // Create chat in Firestore
        const chatRef = db.collection('chats').doc();
        const firebaseChatId = chatRef.id;

        await chatRef.set({
            participants: [userId1.toString(), userId2.toString()],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastMessageAt: null,
            lastMessage: null,
            unreadCount: {
                [userId1.toString()]: 0,
                [userId2.toString()]: 0,
            },
        });

        // Create chat in MongoDB
        const newChat = new Chat({
            firebaseChatId,
            participants: [userId1, userId2],
            isActive: true,
        });

        await newChat.save();
        return newChat;
    } catch (error) {
        console.error('Error creating chat:', error);
        throw error;
    }
}

/**
 * Gets all active chats for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of chats with message info
 */
async function getUserChats(userId) {
    // Retrieve all chats from MongoDB
    const chats = await Chat.find({
        participants: userId,
        isActive: true,
    })
        .populate('participants', 'username avatar spotifyId')
        .sort({ updatedAt: -1 });

    // For each chat, retrieve the last message info from Firestore
    const chatsWithMessages = await Promise.all(
        chats.map(async (chat) => {
            const chatDoc = await db
                .collection('chats')
                .doc(chat.firebaseChatId)
                .get();
            const chatData = chatDoc.data();

            return {
                ...chat.toObject(),
                lastMessage: chatData?.lastMessage || null,
                lastMessageAt:
                    chatData?.lastMessageAt?.toDate() || chat.updatedAt,
                unreadCount: chatData?.unreadCount?.[userId.toString()] || 0,
            };
        })
    );

    return chatsWithMessages;
}

module.exports = {
    createChat,
    getUserChats,
};
