import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { backendUrl } from '@/constants/config';

export interface MatchNotification {
    userId: string;
    username?: string;
    avatar?: string;
    status: 'match' | 'refused' | 'pending';
}

interface UseMatchNotificationsProps {
    userId: string | null;
    token: string | null;
    onMatchAccepted?: (notification: MatchNotification) => void;
    onMatchRefused?: (notification: MatchNotification) => void;
}

/**
 * Hook to listen to match notifications via WebSocket
 * @param userId - Current user's ID
 * @param onMatchUpdated - Callback when a match is updated (match or pending)
 * @param onMatchRefused - Callback when a match is refused
 */
export function useMatchNotifications({
    userId,
    token,
    onMatchAccepted,
    onMatchRefused,
}: UseMatchNotificationsProps) {
    useEffect(() => {
        // Only connect if we have both userId and token
        if (!userId || !token) {
            return;
        }

        // Create socket connection with authentication
        const socket: Socket = io(backendUrl, {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5,
            auth: {
                token: token,
            },
            extraHeaders: {
                'ngrok-skip-browser-warning': 'true',
            },
            transports: ['websocket', 'polling'],
        });

        // Listen for connection
        socket.on('connect', () => {
            // Tell server which user this socket belongs to
            socket.emit('joinRoom', userId);
        });

        // Listen for match accepted
        socket.on('matchAccepted', (notification: MatchNotification) => {
            if (onMatchAccepted) {
                onMatchAccepted(notification);
            }
        });

        // Listen for match refused
        socket.on('matchRefused', (notification: MatchNotification) => {
            if (onMatchRefused) {
                onMatchRefused(notification);
            }
        });

        // Cleanup on unmount
        return () => {
            socket.disconnect();
        };
    }, [userId, token, onMatchAccepted, onMatchRefused]);
}
