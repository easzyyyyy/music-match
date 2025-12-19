const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { db } = require('@/config/firebase');
const Chat = require('@/models/Chat');
const authMiddleware = require('@/middleware/auth');
const validateUserId = require('@/middleware/validateUserId');
const { getUserChats } = require('@/lib/chatService');

/**
 * GET /api/chats
 * Retrieves all chats of the authenticated user
 */
router.get('/', authMiddleware, validateUserId, async (req, res) => {
    try {
        const userId = req.user.userId;

        const chats = await getUserChats(userId);

        res.json({
            success: true,
            chats,
        });
    } catch (error) {
        console.error('Error fetching chats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch chats',
            error: error.message,
        });
    }
});

/**
 * GET /api/chats/:chatId
 * Retrieves details of a specific chat
 * Accepts both MongoDB ObjectId and Firebase chatId
 */
router.get('/:chatId', authMiddleware, validateUserId, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { chatId } = req.params;

        let chat;

        // Try to find by MongoDB _id first
        if (mongoose.Types.ObjectId.isValid(chatId)) {
            chat = await Chat.findById(chatId).populate(
                'participants',
                'username avatar spotifyId'
            );
        }

        // If not found or not a valid ObjectId, try by firebaseChatId
        if (!chat) {
            chat = await Chat.findOne({ firebaseChatId: chatId }).populate(
                'participants',
                'username avatar spotifyId'
            );
        }

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }

        // Convert userId to ObjectId for comparison
        const userObjectId = mongoose.Types.ObjectId.isValid(userId)
            ? new mongoose.Types.ObjectId(userId)
            : userId;

        // Debug logs
        console.log('userId from token:', userId, typeof userId);
        console.log('userObjectId:', userObjectId);
        console.log(
            'chat participants:',
            chat.participants.map((p) => ({
                id: p._id,
                type: typeof p._id,
                toString: p._id.toString(),
            }))
        );

        // Check that the user is part of the chat
        if (!chat.hasParticipant(userObjectId)) {
            return res.status(403).json({
                message: 'Access denied',
                debug: {
                    userId,
                    userObjectId,
                    participants: chat.participants.map((p) =>
                        p._id.toString()
                    ),
                },
            });
        }

        // Retrieve info from Firestore
        const chatDoc = await db
            .collection('chats')
            .doc(chat.firebaseChatId)
            .get();
        const chatData = chatDoc.data();

        res.json({
            success: true,
            chat: {
                ...chat.toObject(),
                lastMessage: chatData?.lastMessage || null,
                lastMessageAt:
                    chatData?.lastMessageAt?.toDate() || chat.updatedAt,
                unreadCount: chatData?.unreadCount?.[userId.toString()] || 0,
            },
        });
    } catch (error) {
        console.error('Error fetching chat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch chat',
            error: error.message,
        });
    }
});

/**
 * POST /api/chats/:chatId/read
 * Marks all messages in a chat as read
 */
router.post(
    '/:chatId/read',
    authMiddleware,
    validateUserId,
    async (req, res) => {
        try {
            const userId = req.user.userId;
            const { chatId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(chatId)) {
                return res.status(400).json({ message: 'Invalid chat ID' });
            }

            const chat = await Chat.findById(chatId);

            if (!chat) {
                return res.status(404).json({ message: 'Chat not found' });
            }

            if (!chat.hasParticipant(userId)) {
                return res.status(403).json({ message: 'Access denied' });
            }

            // Reset the unread message counter in Firestore
            await db
                .collection('chats')
                .doc(chat.firebaseChatId)
                .update({
                    [`unreadCount.${userId.toString()}`]: 0,
                });

            res.json({
                success: true,
                message: 'Messages marked as read',
            });
        } catch (error) {
            console.error('Error marking messages as read:', error);
            res.status(500).json({
                success: false,
                message: 'Failed to mark messages as read',
                error: error.message,
            });
        }
    }
);

/**
 * DELETE /api/chats/:chatId
 * Deactivates a chat (soft delete)
 */
router.delete('/:chatId', authMiddleware, validateUserId, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { chatId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({ message: 'Invalid chat ID' });
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }

        if (!chat.hasParticipant(userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Soft delete
        chat.isActive = false;
        await chat.save();

        res.json({
            success: true,
            message: 'Chat deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting chat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete chat',
            error: error.message,
        });
    }
});

module.exports = router;
