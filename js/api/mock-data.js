// Mock Music Data (for demo when API is unavailable)
const MOCK_TRACKS = [
    {
        id: '1',
        name: 'Summer Breeze',
        artist: 'The Acoustic Band',
        artistId: 'artist1',
        album: 'Sunny Days',
        albumId: 'album1',
        duration: 245,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%23FF6B6B" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">♪</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        releaseDate: '2024-01-15',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['acoustic', 'summer', 'relaxing'],
        vocalinstrumental: 'instrumental',
        gender: 'male',
        speed: 'medium'
    },
    {
        id: '2',
        name: 'Electronic Dreams',
        artist: 'Synth Wave Collective',
        artistId: 'artist2',
        album: 'Digital Horizon',
        albumId: 'album2',
        duration: 312,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%234ECDC4" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">♫</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        releaseDate: '2024-02-10',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['electronic', 'synthwave', 'upbeat'],
        vocalinstrumental: 'instrumental',
        gender: 'unknown',
        speed: 'fast'
    },
    {
        id: '3',
        name: 'Jazz in the Night',
        artist: 'Cool Jazz Trio',
        artistId: 'artist3',
        album: 'Midnight Sessions',
        albumId: 'album3',
        duration: 278,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%23FFD93D" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">🎺</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
        releaseDate: '2024-01-28',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['jazz', 'smooth', 'night'],
        vocalinstrumental: 'instrumental',
        gender: 'unknown',
        speed: 'slow'
    },
    {
        id: '4',
        name: 'Rock Anthem',
        artist: 'The Thunder Band',
        artistId: 'artist4',
        album: 'Electric Storms',
        albumId: 'album4',
        duration: 298,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%23C44569" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">🎸</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
        releaseDate: '2024-03-05',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['rock', 'electric', 'energetic'],
        vocalinstrumental: 'vocal',
        gender: 'male',
        speed: 'fast'
    },
    {
        id: '5',
        name: 'Ambient Peace',
        artist: 'Meditation Masters',
        artistId: 'artist5',
        album: 'Tranquil Moments',
        albumId: 'album5',
        duration: 420,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%236C5CE7" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">☮</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
        releaseDate: '2024-02-14',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['ambient', 'meditation', 'peaceful'],
        vocalinstrumental: 'instrumental',
        gender: 'unknown',
        speed: 'veryslow'
    },
    {
        id: '6',
        name: 'Folk Stories',
        artist: 'Wandering Minstrels',
        artistId: 'artist6',
        album: 'Tales of Old',
        albumId: 'album6',
        duration: 256,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect fill="%23A8E6CF" width="300" height="300"/><text y="170" x="150" text-anchor="middle" font-size="120" fill="white">🪕</text></svg>',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        audioDownload: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        releaseDate: '2024-01-20',
        license: 'https://creativecommons.org/licenses/by/4.0/',
        tags: ['folk', 'acoustic', 'storytelling'],
        vocalinstrumental: 'vocal',
        gender: 'mixed',
        speed: 'medium'
    }
];

// Mock API with fallback to real API
const USE_MOCK_DATA = false; // Set to true if API is not working

// Wrap the original JamendoAPI class
if (USE_MOCK_DATA && typeof jamendoAPI !== 'undefined') {
    console.log('[Mock API] Initializing mock data wrapper...');
    const originalAPI = jamendoAPI;

    // Override methods with mock data
    jamendoAPI.getFeaturedTracks = async function (limit = 20) {
        console.log('[Mock API] Returning mock featured tracks, limit:', limit);
        return MOCK_TRACKS.slice(0, Math.min(limit, MOCK_TRACKS.length));
    };

    jamendoAPI.searchTracks = async function (query, limit = 20) {
        console.log('[Mock API] Searching for:', query);
        if (!query) return [];

        const lowerQuery = query.toLowerCase();
        const filtered = MOCK_TRACKS.filter(track =>
            track.name.toLowerCase().includes(lowerQuery) ||
            track.artist.toLowerCase().includes(lowerQuery) ||
            track.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
        );

        return filtered.slice(0, Math.min(limit, filtered.length));
    };

    jamendoAPI.searchAlbums = async function (query, limit = 20) {
        console.log('[Mock API] Searching albums for:', query);
        return [];
    };

    jamendoAPI.getAlbumTracks = async function (albumId) {
        console.log('[Mock API] Getting album tracks for:', albumId);
        return MOCK_TRACKS.slice(0, 3);
    };

    jamendoAPI.getArtist = async function (artistId) {
        console.log('[Mock API] Getting artist:', artistId);
        return {
            id: artistId,
            name: 'Mock Artist',
            image: MOCK_TRACKS[0].image
        };
    };

    jamendoAPI.getArtistTracks = async function (artistId, limit = 20) {
        console.log('[Mock API] Getting artist tracks for:', artistId);
        return MOCK_TRACKS.slice(0, Math.min(limit, 3));
    };

    console.log('[Mock API] Mock data initialized successfully! jamendoAPI methods overridden.');
} else {
    console.log('[Mock API] Skipped - USE_MOCK_DATA:', USE_MOCK_DATA, ', jamendoAPI defined:', typeof jamendoAPI !== 'undefined');
}
