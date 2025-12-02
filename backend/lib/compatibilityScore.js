const User = require("@/models/User");
const spotifyRequest = require("@/lib/spotifyRequest");

// Extract genres from artists
function extractGenres(artists) {
    const genres = {};
    artists.forEach(artist => {
        artist.genres?.forEach(genre => {
            genres[genre] = (genres[genre] || 0) + 1;
        });
    });
    return genres;
}

// Calculate similarity between two genre profiles using Jaccard coefficient
function calculateSimilarity(genres1, genres2) {
    const allGenres = new Set([...Object.keys(genres1), ...Object.keys(genres2)]);
    let intersection = 0;

    allGenres.forEach(genre => {
        if (genres1[genre] && genres2[genre]) {
            intersection += Math.min(genres1[genre], genres2[genre]);
        }
    });

    const union = Object.values(genres1).reduce((a, b) => a + b, 0) +
                  Object.values(genres2).reduce((a, b) => a + b, 0) -
                  intersection;

    return union > 0 ? intersection / union : 0;
}

// Calculate compatibility score between two users by their MongoDB IDs
async function getCompatibilityScore(userId1, userId2) {
    try {
        // Fetch both users
        const user1 = await User.findById(userId1);
        const user2 = await User.findById(userId2);

        if (!user1 || !user2) {
            throw new Error("One or both users not found");
        }

        if (!user1.spotifyAccessToken || !user2.spotifyAccessToken) {
            throw new Error("One or both users missing Spotify access token");
        }

        // Get top artists for both users
        const user1TopArtists = await spotifyRequest(
            user1.spotifyAccessToken,
            "/me/top/artists",
            { limit: 5 }
        );

        const user2TopArtists = await spotifyRequest(
            user2.spotifyAccessToken,
            "/me/top/artists",
            { limit: 5 }
        );

        // Extract genres
        const user1Genres = extractGenres(user1TopArtists.items);
        const user2Genres = extractGenres(user2TopArtists.items);

        // Calculate similarity
        const score = calculateSimilarity(user1Genres, user2Genres);

        return {
            userId1,
            userId2,
            score,
            user1: {
                username: user1.username,
                avatar: user1.avatar
            },
            user2: {
                username: user2.username,
                avatar: user2.avatar
            }
        };
    } catch (err) {
        console.error("Error calculating compatibility score:", err);
        throw err;
    }
}

// Calculate compatibility score between two users by their Spotify IDs
async function getCompatibilityScoreBySpotifyId(spotifyId1, spotifyId2) {
    try {
        // Fetch both users by Spotify ID
        const user1 = await User.findOne({ spotifyId: spotifyId1 });
        const user2 = await User.findOne({ spotifyId: spotifyId2 });

        if (!user1 || !user2) {
            throw new Error("One or both users not found");
        }

        // Use the existing function with MongoDB IDs
        return await getCompatibilityScore(user1._id, user2._id);
    } catch (err) {
        console.error("Error calculating compatibility score by Spotify ID:", err);
        throw err;
    }
}

module.exports = {
    getCompatibilityScore,
    getCompatibilityScoreBySpotifyId
};
