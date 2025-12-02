import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getToken, addTokenListener } from '@/lib/session';
import { fetchSpotifyUser, fetchSpotifyTopArtists, fetchSpotifyTopTracks } from '@/lib/api/spotify';

export type SpotifyUser = {
  display_name: string;
  avatar?: string;
  [key: string]: any;
};

export type Track = {
  name: string;
  artists: string;
};

export type Artist = {
  name: string;
};

type UserContextType = {
  user: SpotifyUser | null;
  topTracks: Track[];
  topArtists: Artist[];
  loading: boolean;
  error: string | null;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SpotifyUser | null>(null);
  const [topTracks, setTopTracks] = useState<Track[]>([]);
  const [topArtists, setTopArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUserData = async () => {
    console.log("Load user data");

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
      setUser(userData);

      // Fetch top tracks
      const trackData = await fetchSpotifyTopTracks(5);
      if (trackData) {
        setTopTracks(
          trackData.items.map((item: any) => ({
            name: item.name,
            artists: item.artists.map((a: any) => a.name).join(', '),
          }))
        );
      }

      // Fetch top artists
      const artistData = await fetchSpotifyTopArtists(5);
      if (artistData) {
        setTopArtists(artistData.items.map((i: any) => ({ name: i.name })));
      }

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
      console.log('Token changed');
      loadUserData();
    });

    return () => unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{ user, topTracks, topArtists, loading, error }}>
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
