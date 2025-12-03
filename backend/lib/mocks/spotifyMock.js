/**
 * Spotify Mock Data
 * Provides mock data for test users to avoid making real API calls
 * to Spotify with invalid tokens
 */

const mockArtists = [
    {
        id: 'mock_artist_1',
        name: 'The Weeknd',
        genres: ['alternative r&b', 'pop'],
        popularity: 95,
    },
    {
        id: 'mock_artist_2',
        name: 'Dua Lipa',
        genres: ['pop', 'dance pop'],
        popularity: 92,
    },
    {
        id: 'mock_artist_3',
        name: 'Harry Styles',
        genres: ['pop', 'uk pop'],
        popularity: 90,
    },
    {
        id: 'mock_artist_4',
        name: 'Billie Eilish',
        genres: ['alternative hip hop', 'dark trap'],
        popularity: 94,
    },
    {
        id: 'mock_artist_5',
        name: 'Taylor Swift',
        genres: ['pop', 'pop rap'],
        popularity: 96,
    },
];

const mockTracks = [
    {
        id: 'mock_track_1',
        name: 'Blinding Lights',
        artists: [{ name: 'The Weeknd' }],
        popularity: 95,
    },
    {
        id: 'mock_track_2',
        name: 'Levitating',
        artists: [{ name: 'Dua Lipa' }],
        popularity: 92,
    },
    {
        id: 'mock_track_3',
        name: 'As It Was',
        artists: [{ name: 'Harry Styles' }],
        popularity: 90,
    },
    {
        id: 'mock_track_4',
        name: 'Bad Guy',
        artists: [{ name: 'Billie Eilish' }],
        popularity: 94,
    },
    {
        id: 'mock_track_5',
        name: 'Cruel Summer',
        artists: [{ name: 'Taylor Swift' }],
        popularity: 93,
    },
];

/**
 * Get mock Spotify data for a given API path
 * @param {string} path - Spotify API path (e.g., '/me/top/artists')
 * @returns {object} Mock data matching Spotify API response format
 */
function getMockSpotifyData(path) {
    if (path.includes('/me/top/artists')) {
        return {
            items: mockArtists,
            total: mockArtists.length,
        };
    }

    if (path.includes('/me/top/tracks')) {
        return {
            items: mockTracks,
            total: mockTracks.length,
        };
    }

    // Default mock response for unknown paths
    return {
        items: [],
        total: 0,
    };
}

module.exports = {
    getMockSpotifyData,
};
