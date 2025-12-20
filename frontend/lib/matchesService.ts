import { requestBackend } from '@/lib/api/adapter';

export interface Match {
    userId: string;
    username: string;
    avatar: string;
    description: string;
    topTracks: any[];
    topArtists: any[];
    score: number;
    status: 'notAnswered' | 'pending' | 'match' | 'refused' | null;
}

export type StatusType = 'notAnswered' | 'pending' | 'match' | 'refused' | null;

export interface PaginationMetadata {
    pageSize: number;
    hasMore: boolean;
}

export interface MatchesResponse {
    matches: Match[];
    pagination: PaginationMetadata;
}

// Fetch next batch of matches with cached scores
export async function fetchMatches(
    pageSize: number = 10
): Promise<MatchesResponse> {
    const res = await requestBackend('/api/matches', {
        method: 'GET',
        params: { pageSize },
    });
    return res;
}

// Record a swipe decision (left/right)
export async function recordSwipe(
    userId: string,
    direction: 'left' | 'right'
): Promise<void> {
    await requestBackend('/api/matches/swipe', {
        method: 'POST',
        data: {
            targetUserId: userId,
            direction,
        },
    });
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

// Update user description
export async function updateUserDescription(
    description: string
): Promise<string> {
    const res = await requestBackend('/api/me/description', {
        method: 'PUT',
        data: { description },
    });
    return res.description;
}
