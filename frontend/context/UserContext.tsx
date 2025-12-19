import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';
import { getToken, addTokenListener } from '@/lib/session';
import { fetchSpotifyUser } from '@/lib/api/spotify';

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

type UserContextType = {
    user: SpotifyUser | null;
    topTracks: Track[];
    topArtists: Artist[];
    loading: boolean;
    error: string | null;
    updateUserContext: (updates: Partial<SpotifyUser>) => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<SpotifyUser | null>(null);
    const [topTracks, setTopTracks] = useState<Track[]>([]);
    const [topArtists, setTopArtists] = useState<Artist[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const updateUserContext = (updates: Partial<SpotifyUser>) => {
        setUser((prev) => (prev ? { ...prev, ...updates } : null));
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
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            setUser(null);
            setTopTracks([]);
            setTopArtists([]);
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
    }, []);

    return (
        <UserContext.Provider
            value={{
                user,
                topTracks,
                topArtists,
                loading,
                error,
                updateUserContext,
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
