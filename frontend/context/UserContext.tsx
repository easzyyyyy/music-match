import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';
import { getToken, addTokenListener } from '@/lib/session';
import { fetchSpotifyUser } from '@/lib/api/spotify';
import { requestBackend } from '@/lib/api/adapter';
import { Match } from '@/lib/matchesService';

export type SpotifyUser = {
    username: string;
    avatar?: string;
    description?: string;
    [key: string]: any;
};

export type Track = {
    id: string;
    name: string;
    artists: string;
    image: string;
};

export type Artist = {
    id: string;
    name: string;
    image: string;
};

export type Chat = {
    _id: string;
    firebaseChatId: string;
    participants: {
        _id: string;
        username: string;
        avatar: string;
        spotifyId: string;
    }[];
    lastMessage: string | null;
    lastMessageAt: string;
    unreadCount: number;
    createdAt: string;
    updatedAt: string;
};

type UserContextType = {
    user: SpotifyUser | null;
    topTracks: Track[];
    topArtists: Artist[];
    chats: Chat[];
    matches: Match[];
    loading: boolean;
    error: string | null;
    updateUser: (updates: Partial<SpotifyUser>) => void;
    updateChat: (chatId: string, updates: Partial<Chat>) => void;
    removeMatch: (userId: string) => void;
    refreshChats: () => Promise<void>;
    refreshMatches: (pageSize?: number) => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SpotifyUser | null>(null);
    const [topTracks, setTopTracks] = useState<Track[]>([]);
    const [topArtists, setTopArtists] = useState<Artist[]>([]);
    const [chats, setChats] = useState<Chat[]>([]);
    const [matches, setMatches] = useState<Match[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const updateUser = (updates: Partial<SpotifyUser>) => {
        setUser((prev) => (prev ? { ...prev, ...updates } : null));
    };

    const updateChat = (chatId: string, updates: Partial<Chat>) => {
        setChats((prev) =>
            prev.map((chat) =>
                chat.firebaseChatId === chatId ? { ...chat, ...updates } : chat
            )
        );
    };

    const removeMatch = (userId: string) => {
        setMatches((prev) => prev.filter((match) => match.userId !== userId));
    };

    const refreshChats = async () => {
        try {
            const data = await requestBackend('/api/chats');
            if (data?.success) {
                setChats(data.chats || []);
            }
        } catch (err) {
            console.error('Failed to refresh chats:', err);
        }
    };

    const refreshMatches = async (pageSize: number = 10) => {
        try {
            const res = await requestBackend('/api/matches', {
                method: 'GET',
                params: { pageSize },
            });
            if (res?.matches) {
                setMatches(res.matches);
            }
        } catch (err) {
            console.error('Failed to refresh matches:', err);
        }
    };

    const loadUserData = async () => {
        try {
            setLoading(true);
            setError(null);

            const token = await getToken();

            if (!token) {
                setUser(null);
                setTopTracks([]);
                setTopArtists([]);
                setChats([]);
                setMatches([]);
                setLoading(false);
                return;
            }

            // Fetch user profile
            const userData = await fetchSpotifyUser();

            if (!userData) {
                throw new Error('Failed to fetch user profile');
            }

            setUser({
                _id: userData._id,
                username: userData.username,
                avatar: userData.avatar,
                description: userData.description,
            });

            setTopTracks(userData.topTracks);
            setTopArtists(userData.topArtists);

            setLoading(false);

            // Load chats and matches asynchronously after initial user data
            refreshChats();
            refreshMatches();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            setUser(null);
            setTopTracks([]);
            setTopArtists([]);
            setChats([]);
            setMatches([]);
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUserData();

        // Listen for token changes
        const unsubscribe = addTokenListener(() => {
            loadUserData();
        });

        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <UserContext.Provider
            value={{
                user,
                topTracks,
                topArtists,
                chats,
                matches,
                loading,
                error,
                updateUser,
                updateChat,
                removeMatch,
                refreshChats,
                refreshMatches,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
