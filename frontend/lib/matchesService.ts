import axios from 'axios';
import { backendUrl } from '@/constants/config';

export interface Match {
    userId: string;
    username: string;
    avatar: string;
    score: number;
    status: 'notAnswered' | 'pending' | 'match' | 'refused' | null;
}

export type StatusType = 'notAnswered' | 'pending' | 'match' | 'refused' | null;

export interface PaginationMetadata {
    currentPage: number;
    pageSize: number;
    totalProfiles: number;
    totalPages: number;
    hasMore: boolean;
    nextPage: number | null;
}

export interface MatchesResponse {
    matches: Match[];
    pagination: PaginationMetadata;
}

// Fetch paginated matches with cached scores
export async function fetchMatches(
    authToken: string,
    page: number = 0,
    pageSize: number = 10
): Promise<MatchesResponse> {
    const res = await axios.get(`${backendUrl}/matches`, {
        params: {
            page,
            pageSize,
        },
        headers: {
            authorization: `Bearer ${authToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
    });
    return res.data;
}

// Prefetch all scores for better performance
export async function prefetchMatches(authToken: string): Promise<void> {
    await axios.post(
        `${backendUrl}/matches/prefetch`,
        {},
        {
            headers: {
                authorization: `Bearer ${authToken}`,
                'ngrok-skip-browser-warning': 'true',
            },
        }
    );
}

// Record a swipe decision (left/right)
export async function recordSwipe(
    userId: string,
    direction: 'left' | 'right',
    authToken: string
): Promise<void> {
    await axios.post(
        `${backendUrl}/matches/swipe`,
        {
            targetUserId: userId,
            direction,
        },
        {
            headers: {
                authorization: `Bearer ${authToken}`,
                'ngrok-skip-browser-warning': 'true',
            },
        }
    );
}

// Get status display information (icon and label)
export function getStatusDisplay(status: StatusType) {
    switch (status) {
        case 'match':
            return { icon: '❤️', label: 'Match!' };
        case 'refused':
            return { icon: '❌', label: 'Refused' };
        case 'pending':
            return { icon: '❤️', label: 'Waiting...' };
        case 'notAnswered':
            return null;
        default:
            return null;
    }
}

// Check if user has made a decision
export function isDecided(status: StatusType): boolean {
    return status !== null && status !== 'notAnswered';
}
