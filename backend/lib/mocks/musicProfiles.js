/**
 * Music profile definitions for generating realistic test users
 * Each profile represents a distinct musical taste with core and secondary artists
 */

const MUSIC_PROFILES = {
    'rap-fr-mainstream': {
        name: 'French Rap Mainstream',
        weight: 0.4, // 40% of users (8 out of 20)
        // Core artists: always in top 20 (60-70% of the list)
        coreArtistNames: [
            'PLK',
            'Damso',
            'PNL',
            'Booba',
            'Ninho',
            'SCH',
            'Freeze corleone',
            'Laylow',
            'Nekfeu',
            'Orelsan',
            'Vald',
            'Ziak',
        ],
        // Secondary artists: fill remaining slots with variation
        secondaryArtistNames: [
            'Luther',
            'Ajna',
            'BU$HI',
            'Lesram',
            'menace Santana',
            'HOUDI',
            'Khali',
            'winnterzuko',
            'Rounhaa',
            '34murphy',
            'Green Montana',
            'Jazzy Bazz',
            'Koba LaD',
            'Zeu',
            'Pop Smoke', // Bridge to US rap
        ],
        primaryGenres: ['french rap', 'pop urbaine', 'french r&b', 'drill'],
    },

    'rap-us-drill': {
        name: 'US Rap & Drill',
        weight: 0.3, // 30% of users (6 out of 20)
        coreArtistNames: [
            'Pop Smoke',
            'Travis Scott',
            'Lil Baby',
            'Gunna',
            '21 Savage',
            'Future',
            'Young Thug',
            'Polo G',
            'Lil Durk',
            'King Von',
            'Fivio Foreign',
            'Sleepy Hallow',
        ],
        secondaryArtistNames: [
            'Chief Keef',
            'Lil Uzi Vert',
            'Playboi Carti',
            'NBA YoungBoy',
            'Rod Wave',
            'Lil Tjay',
            'A Boogie wit da Hoodie',
            'Roddy Ricch',
            'Freeze corleone', // Bridge to French rap
            'PNL', // Bridge to French rap
        ],
        primaryGenres: [
            'brooklyn drill',
            'new york drill',
            'trap',
            'southern hip hop',
            'chicago drill',
        ],
    },

    'french-variety': {
        name: 'French Variety & Pop',
        weight: 0.2, // 20% of users (4 out of 20)
        coreArtistNames: [
            'Angèle',
            'Stromae',
            'Pomme',
            'Therapie TAXI',
            'Clara Luciani',
            'Louane',
            'Eddy de Pretto',
            'Juliette Armanet',
            'Videoclub',
            'L\'Impératrice',
            'Phoenix',
            'Christine and the Queens',
        ],
        secondaryArtistNames: [
            'Aya Nakamura', // Bridge to urban
            'Orelsan', // Bridge to rap
            'Nekfeu', // Bridge to rap
            'Soprano',
            'Bigflo & Oli',
            'Vianney',
            'Kyo',
            'Indila',
            'Zaz',
            'Coeur de Pirate',
        ],
        primaryGenres: [
            'french pop',
            'chanson française',
            'electropop',
            'indie français',
            'french indie pop',
        ],
    },

    'mixed-eclectic': {
        name: 'Mixed & Eclectic',
        weight: 0.1, // 10% of users (2 out of 20)
        // Mixed profile: combines artists from all other profiles
        coreArtistNames: [
            'PNL', // From rap-fr
            'Damso', // From rap-fr
            'Pop Smoke', // From rap-us
            'Travis Scott', // From rap-us
            'Angèle', // From variety
            'Stromae', // From variety
            'Orelsan', // Bridge artist
            'Nekfeu', // Bridge artist
        ],
        secondaryArtistNames: [
            'PLK',
            'Booba',
            'Lil Baby',
            'Future',
            'Pomme',
            'Therapie TAXI',
            'Freeze corleone',
            'Laylow',
            'Gunna',
            'Clara Luciani',
            'Vald',
            'Young Thug',
        ],
        primaryGenres: [
            'french rap',
            'pop urbaine',
            'brooklyn drill',
            'french pop',
            'electropop',
        ],
    },
};

/**
 * Get profile assignment for a user index
 * Distributes users across profiles according to their weights
 * @param {number} userIndex - Index of the user (0-based)
 * @param {number} totalUsers - Total number of users to generate
 * @returns {string} Profile key
 */
function getProfileForUserIndex(userIndex, totalUsers = 20) {
    const profiles = Object.keys(MUSIC_PROFILES);
    let cumulativeWeight = 0;
    const userRatio = userIndex / totalUsers;

    for (const profileKey of profiles) {
        cumulativeWeight += MUSIC_PROFILES[profileKey].weight;
        if (userRatio < cumulativeWeight) {
            return profileKey;
        }
    }

    // Fallback to last profile
    return profiles[profiles.length - 1];
}

/**
 * Get all artist names for a profile (core + secondary)
 * @param {string} profileKey - Profile identifier
 * @returns {Object} Object with coreArtistNames and secondaryArtistNames arrays
 */
function getArtistNamesForProfile(profileKey) {
    const profile = MUSIC_PROFILES[profileKey];
    if (!profile) {
        throw new Error(`Unknown profile: ${profileKey}`);
    }

    return {
        coreArtistNames: profile.coreArtistNames,
        secondaryArtistNames: profile.secondaryArtistNames,
        primaryGenres: profile.primaryGenres,
    };
}

module.exports = {
    MUSIC_PROFILES,
    getProfileForUserIndex,
    getArtistNamesForProfile,
};
