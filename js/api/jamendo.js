// Jamendo API Integration
class JamendoAPI {
    constructor() {
        this.baseUrl = CONFIG.API.BASE_URL;
        this.clientId = CONFIG.API.CLIENT_ID;
        this.format = CONFIG.API.FORMAT;
    }

    /**
     * Build API URL with parameters
     */
    buildUrl(endpoint, params = {}) {
        const url = new URL(`${this.baseUrl}/${endpoint}`);
        url.searchParams.append('client_id', this.clientId);
        url.searchParams.append('format', this.format);

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.append(key, value);
            }
        });

        return url.toString();
    }

    /**
     * Make API request
     */
    async request(endpoint, params = {}) {
        try {
            const url = this.buildUrl(endpoint, params);
            console.log(`[JamendoAPI] Requesting: ${url}`);

            const response = await fetch(url);
            console.log(`[JamendoAPI] Response status: ${response.status}`);

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }

            const data = await response.json();
            console.log('[JamendoAPI] Data received:', data);
            return data;
        } catch (error) {
            console.error('[JamendoAPI] Error:', error);
            throw error;
        }
    }

    /**
     * Get featured/popular tracks
     */
    async getFeaturedTracks(limit = CONFIG.API.LIMIT) {
        const data = await this.request('tracks', {
            limit,
            order: 'popularity_week',
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo',
            groupby: 'artist_id'
        });

        return this.formatTracks(data.results);
    }

    /**
     * Search for tracks
     */
    async searchTracks(query, limit = CONFIG.API.LIMIT, offset = 0) {
        if (!query || query.trim().length === 0) {
            return [];
        }

        const data = await this.request('tracks', {
            limit,
            offset,
            search: query,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo',
            groupby: 'artist_id'
        });

        return this.formatTracks(data.results);
    }

    /**
     * Search for albums
     */
    async searchAlbums(query, limit = CONFIG.API.LIMIT) {
        if (!query || query.trim().length === 0) {
            return [];
        }

        const data = await this.request('albums', {
            limit,
            search: query,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT
        });

        return this.formatAlbums(data.results);
    }

    /**
     * Get tracks by album
     */
    async getAlbumTracks(albumId) {
        const data = await this.request('albums/tracks', {
            id: albumId,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo'
        });

        return this.formatTracks(data.results[0]?.tracks || []);
    }

    /**
     * Get artist information
     */
    async getArtist(artistId) {
        const data = await this.request('artists', {
            id: artistId,
            imagesize: CONFIG.API.IMAGE_SIZE
        });

        return data.results[0];
    }

    /**
     * Get tracks by artist
     */
    async getArtistTracks(artistId, limit = CONFIG.API.LIMIT) {
        const data = await this.request('tracks', {
            artist_id: artistId,
            limit,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo'
        });

        return this.formatTracks(data.results);
    }

    /**
     * Get radio tracks (similar tracks)
     */
    async getRadioTracks(trackId, limit = CONFIG.API.LIMIT) {
        const data = await this.request('tracks', {
            limit,
            order: 'popularity_week',
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo',
            fuzzytags: trackId
        });

        return this.formatTracks(data.results);
    }

    /**
     * Get tracks by genre/tag
     */
    async getTracksByTag(tag, limit = CONFIG.API.LIMIT) {
        const data = await this.request('tracks', {
            limit,
            tags: tag,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT,
            include: 'musicinfo',
            order: 'popularity_week'
        });

        return this.formatTracks(data.results);
    }

    /**
     * Get playlists
     */
    async getPlaylists(limit = 10) {
        const data = await this.request('playlists', {
            limit,
            order: 'popularity_week'
        });

        return data.results;
    }

    /**
     * Get playlist tracks
     */
    async getPlaylistTracks(playlistId) {
        const data = await this.request('playlists/tracks', {
            id: playlistId,
            imagesize: CONFIG.API.IMAGE_SIZE,
            audioformat: CONFIG.API.AUDIO_FORMAT
        });

        return this.formatTracks(data.results[0]?.tracks || []);
    }

    /**
     * Format track data to standard format
     */
    formatTracks(tracks) {
        return tracks.map(track => ({
            id: track.id,
            name: track.name,
            artist: track.artist_name,
            artistId: track.artist_id,
            album: track.album_name,
            albumId: track.album_id,
            duration: parseInt(track.duration),
            image: track.album_image || track.image,
            audioUrl: track.audio,
            audioDownload: track.audiodownload,
            releaseDate: track.releasedate,
            license: track.license_ccurl,
            tags: track.musicinfo?.tags?.genres || [],
            vocalinstrumental: track.musicinfo?.vocalinstrumental,
            gender: track.musicinfo?.gender,
            speed: track.musicinfo?.speed
        }));
    }

    /**
     * Format album data to standard format
     */
    formatAlbums(albums) {
        return albums.map(album => ({
            id: album.id,
            name: album.name,
            artist: album.artist_name,
            artistId: album.artist_id,
            image: album.image,
            releaseDate: album.releasedate,
            trackCount: album.tracks?.length || 0
        }));
    }

    /**
     * Format duration in seconds to MM:SS
     */
    static formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Get audio stream URL
     */
    getStreamUrl(track) {
        return track.audioUrl || track.audio;
    }

    /**
     * Get download URL for offline storage
     */
    getDownloadUrl(track) {
        return track.audioDownload || track.audiodownload || track.audioUrl;
    }
}

// Create global instance
const jamendoAPI = new JamendoAPI();
