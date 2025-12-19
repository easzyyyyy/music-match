import { setGlobalOptions } from 'firebase-functions/v2';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import * as admin from 'firebase-admin';
import * as logger from 'firebase-functions/logger';

// Initialize Firebase Admin SDK
admin.initializeApp();

// Global options applied to all Gen 2 functions
setGlobalOptions({
    region: 'europe-west1',
    maxInstances: 10,
});

/**
 * Triggered when a new message is created
 * Updates the parent chat document with lastMessage, lastMessageAt, and unreadCount
 */
export const onMessageCreated = onDocumentCreated(
    'chats/{chatId}/messages/{messageId}',
    async (event) => {
        const snap = event.data;
        if (!snap) {
            return;
        }

        const message = snap.data();
        const chatId = event.params.chatId;
        const messageId = event.params.messageId;

        logger.info(`New message ${messageId} in chat ${chatId}`);

        try {
            const chatRef = admin.firestore().collection('chats').doc(chatId);
            const chatSnap = await chatRef.get();

            if (!chatSnap.exists) {
                logger.error(`Chat ${chatId} not found`);
                return;
            }

            const chatData = chatSnap.data();
            const participants: string[] = chatData?.participants || [];

            if (participants.length !== 2) {
                logger.error(`Invalid participants count in chat ${chatId}`);
                return;
            }

            const senderId = message.senderId;
            const recipientId = participants.find((p) => p !== senderId);

            if (!recipientId) {
                logger.error(`Could not find recipient in chat ${chatId}`);
                return;
            }

            await chatRef.update({
                lastMessage: message.content,
                lastMessageAt: admin.firestore.FieldValue.serverTimestamp(),
                [`unreadCount.${recipientId}`]:
                    admin.firestore.FieldValue.increment(1),
            });

            logger.info(`Updated chat ${chatId} with new message`);
        } catch (error) {
            logger.error(`Error updating chat ${chatId}`, error);
            throw error;
        }
    }
);

/**
 * Callable function to mark messages as read
 */
export const markMessagesAsRead = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    const { chatId } = request.data;
    const userId = request.auth.uid;

    if (!chatId) {
        throw new HttpsError('invalid-argument', 'chatId is required');
    }

    logger.info(
        `Marking messages as read in chat ${chatId} for user ${userId}`
    );

    try {
        const chatRef = admin.firestore().collection('chats').doc(chatId);
        const chatSnap = await chatRef.get();

        if (!chatSnap.exists) {
            throw new HttpsError('not-found', 'Chat not found');
        }

        const chatData = chatSnap.data();
        const participants: string[] = chatData?.participants || [];

        if (!participants.includes(userId)) {
            throw new HttpsError(
                'permission-denied',
                'User is not a participant of this chat'
            );
        }

        // Get the last message in the chat
        const messagesSnapshot = await chatRef
            .collection('messages')
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

        const updateData: any = {
            [`unreadCount.${userId}`]: 0,
        };

        // If there are messages, update lastSeenBy with the last message ID
        if (!messagesSnapshot.empty) {
            const lastMessageId = messagesSnapshot.docs[0].id;
            updateData[`lastSeenBy.${userId}`] = lastMessageId;
        }

        await chatRef.update(updateData);

        logger.info(
            `Marked messages as read in chat ${chatId} for user ${userId}`
        );

        return { success: true };
    } catch (error) {
        logger.error('Error marking messages as read', error);
        throw error;
    }
});

/**
 * Scheduled function to clean up old messages
 * Keeps only the last 1000 messages per chat
 */
export const cleanupOldMessages = onSchedule(
    {
        schedule: '0 0 * * *',
        timeZone: 'UTC',
    },
    async () => {
        logger.info('Starting cleanup of old messages');

        const db = admin.firestore();
        const chatsSnapshot = await db.collection('chats').get();

        let totalDeleted = 0;
        const KEEP_COUNT = 1000;

        for (const chatDoc of chatsSnapshot.docs) {
            const chatId = chatDoc.id;
            const messagesRef = db
                .collection('chats')
                .doc(chatId)
                .collection('messages');

            const allMessages = await messagesRef
                .orderBy('createdAt', 'desc')
                .get();

            if (allMessages.size > KEEP_COUNT) {
                const toDelete = allMessages.docs.slice(KEEP_COUNT);
                const batchSize = 500;

                for (let i = 0; i < toDelete.length; i += batchSize) {
                    const batch = db.batch();
                    const batchDocs = toDelete.slice(i, i + batchSize);

                    batchDocs.forEach((doc) => {
                        batch.delete(doc.ref);
                    });

                    await batch.commit();
                    totalDeleted += batchDocs.length;
                }

                logger.info(
                    `Deleted ${toDelete.length} old messages from chat ${chatId}`
                );
            }
        }

        logger.info(
            `Cleanup complete. Total messages deleted: ${totalDeleted}`
        );
    }
);
