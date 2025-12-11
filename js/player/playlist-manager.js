// Playlist Manager
class PlaylistManager {
    constructor() {
        this.playlists = [];
        this.likedSongs = new Set();
        this.loadPlaylists();
        this.loadLikedSongs();
    }

    /**
     * Create new playlist
     */
    createPlaylist(name, description = '') {
        const playlist = {
            id: Date.now().toString(),
            name,
            description,
            tracks: [],
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        this.playlists.push(playlist);
        this.savePlaylists();

        return playlist;
    }

    /**
     * Get all playlists
     */
    getAllPlaylists() {
        return this.playlists;
    }

    /**
     * Get playlist by ID
     */
    getPlaylist(playlistId) {
        return this.playlists.find(p => p.id === playlistId);
    }

    /**
     * Update playlist
     */
    updatePlaylist(playlistId, updates) {
        const playlist = this.getPlaylist(playlistId);
        if (!playlist) return null;

        Object.assign(playlist, updates, { updatedAt: Date.now() });
        this.savePlaylists();

        return playlist;
    }

    /**
     * Delete playlist
     */
    deletePlaylist(playlistId) {
        const index = this.playlists.findIndex(p => p.id === playlistId);
        if (index === -1) return false;

        this.playlists.splice(index, 1);
        this.savePlaylists();

        return true;
    }

    /**
     * Add track to playlist
     */
    addTrackToPlaylist(playlistId, track) {
        const playlist = this.getPlaylist(playlistId);
        if (!playlist) return false;

        // Check if track already exists
        const exists = playlist.tracks.some(t => t.id === track.id);
        if (exists) return false;

        playlist.tracks.push({
            id: track.id,
            name: track.name,
            artist: track.artist,
            artistId: track.artistId,
            album: track.album,
            duration: track.duration,
            image: track.image,
            audioUrl: track.audioUrl,
            addedAt: Date.now()
        });

        playlist.updatedAt = Date.now();
        this.savePlaylists();

        return true;
    }

    /**
     * Remove track from playlist
     */
    removeTrackFromPlaylist(playlistId, trackId) {
        const playlist = this.getPlaylist(playlistId);
        if (!playlist) return false;

        const index = playlist.tracks.findIndex(t => t.id === trackId);
        if (index === -1) return false;

        playlist.tracks.splice(index, 1);
        playlist.updatedAt = Date.now();
        this.savePlaylists();

        return true;
    }

    /**
     * Reorder tracks in playlist
     */
    reorderPlaylistTracks(playlistId, fromIndex, toIndex) {
        const playlist = this.getPlaylist(playlistId);
        if (!playlist) return false;

        const [track] = playlist.tracks.splice(fromIndex, 1);
        playlist.tracks.splice(toIndex, 0, track);

        playlist.updatedAt = Date.now();
        this.savePlaylists();

        return true;
    }

    /**
     * Like a song
     */
    likeSong(track) {
        this.likedSongs.add(track.id);
        this.saveLikedSongs();

        // Also add to a special "Liked Songs" playlist
        let likedPlaylist = this.playlists.find(p => p.id === 'liked-songs');
        if (!likedPlaylist) {
            likedPlaylist = {
                id: 'liked-songs',
                name: 'Liked Songs',
                description: 'Your favorite tracks',
                tracks: [],
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            this.playlists.unshift(likedPlaylist);
        }

        this.addTrackToPlaylist('liked-songs', track);
    }

    /**
     * Unlike a song
     */
    unlikeSong(trackId) {
        this.likedSongs.delete(trackId);
        this.saveLikedSongs();

        // Remove from "Liked Songs" playlist
        this.removeTrackFromPlaylist('liked-songs', trackId);
    }

    /**
     * Check if song is liked
     */
    isLiked(trackId) {
        return this.likedSongs.has(trackId);
    }

    /**
     * Get all liked songs
     */
    getLikedSongs() {
        const likedPlaylist = this.getPlaylist('liked-songs');
        return likedPlaylist ? likedPlaylist.tracks : [];
    }

    /**
     * Save playlists to localStorage
     */
    savePlaylists() {
        try {
            localStorage.setItem(CONFIG.STORAGE.PLAYLISTS, JSON.stringify(this.playlists));
        } catch (error) {
            console.error('Error saving playlists:', error);
        }
    }

    /**
     * Load playlists from localStorage
     */
    loadPlaylists() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.PLAYLISTS);
            if (saved) {
                this.playlists = JSON.parse(saved);
            }
        } catch (error) {
            console.error('Error loading playlists:', error);
            this.playlists = [];
        }
    }

    /**
     * Save liked songs to localStorage
     */
    saveLikedSongs() {
        try {
            localStorage.setItem(
                CONFIG.STORAGE.LIKED_SONGS,
                JSON.stringify(Array.from(this.likedSongs))
            );
        } catch (error) {
            console.error('Error saving liked songs:', error);
        }
    }

    /**
     * Load liked songs from localStorage
     */
    loadLikedSongs() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.LIKED_SONGS);
            if (saved) {
                this.likedSongs = new Set(JSON.parse(saved));
            }
        } catch (error) {
            console.error('Error loading liked songs:', error);
            this.likedSongs = new Set();
        }
    }

    /**
     * Export playlist as JSON
     */
    exportPlaylist(playlistId) {
        const playlist = this.getPlaylist(playlistId);
        if (!playlist) return null;

        return JSON.stringify(playlist, null, 2);
    }

    /**
     * Import playlist from JSON
     */
    importPlaylist(jsonData) {
        try {
            const playlist = JSON.parse(jsonData);
            playlist.id = Date.now().toString(); // Generate new ID
            playlist.createdAt = Date.now();
            playlist.updatedAt = Date.now();

            this.playlists.push(playlist);
            this.savePlaylists();

            return playlist;
        } catch (error) {
            console.error('Error importing playlist:', error);
            return null;
        }
    }
}

// Create global instance
const playlistManager = new PlaylistManager();
