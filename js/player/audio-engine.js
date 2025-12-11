// Audio Playback Engine
class AudioEngine {
    constructor() {
        this.audio = document.getElementById('audio-player');
        this.currentTrack = null;
        this.queue = [];
        this.currentIndex = 0;
        this.isPlaying = false;
        this.isShuffle = false;
        this.repeatMode = 'off'; // 'off', 'all', 'one'
        this.volume = CONFIG.APP.DEFAULT_VOLUME;

        this.setupEventListeners();
        this.loadState();
    }

    /**
     * Setup audio event listeners
     */
    setupEventListeners() {
        this.audio.addEventListener('ended', () => this.handleTrackEnd());
        this.audio.addEventListener('timeupdate', () => this.handleTimeUpdate());
        this.audio.addEventListener('loadedmetadata', () => this.handleMetadataLoaded());
        this.audio.addEventListener('error', (e) => this.handleError(e));
        this.audio.addEventListener('play', () => this.handlePlay());
        this.audio.addEventListener('pause', () => this.handlePause());

        // Set initial volume
        this.audio.volume = this.volume;
    }

    /**
     * Play a track
     */
    async playTrack(track, queue = null, startIndex = 0) {
        try {
            this.currentTrack = track;

            // Update queue if provided
            if (queue) {
                this.queue = queue;
                this.currentIndex = startIndex;
            } else if (this.queue.length === 0) {
                this.queue = [track];
                this.currentIndex = 0;
            }

            // Check if track is available offline
            const offlineTrack = await db.getTrack(track.id);

            if (offlineTrack && offlineTrack.audioBlob) {
                // Play from offline storage
                const url = URL.createObjectURL(offlineTrack.audioBlob);
                this.audio.src = url;
            } else {
                // Stream from API
                const streamUrl = jamendoAPI.getStreamUrl(track);
                this.audio.src = streamUrl;
            }

            await this.audio.play();
            this.isPlaying = true;

            // Update UI
            this.updatePlayerUI();

            // Update media session
            this.updateMediaSession();

            // Save state
            this.saveState();

            // Dispatch event
            this.dispatchEvent('trackchanged', { track: this.currentTrack });

        } catch (error) {
            console.error('Error playing track:', error);
            showNotification('Failed to play track', 'error');
        }
    }

    /**
     * Toggle play/pause
     */
    async togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            if (this.currentTrack) {
                await this.audio.play();
            } else if (this.queue.length > 0) {
                await this.playTrack(this.queue[0], this.queue, 0);
            }
        }
    }

    /**
     * Pause playback
     */
    pause() {
        this.audio.pause();
        this.isPlaying = false;
    }

    /**
     * Play next track
     */
    async playNext() {
        if (this.queue.length === 0) return;

        let nextIndex;

        if (this.isShuffle) {
            nextIndex = Math.floor(Math.random() * this.queue.length);
        } else {
            nextIndex = (this.currentIndex + 1) % this.queue.length;
        }

        this.currentIndex = nextIndex;
        await this.playTrack(this.queue[nextIndex], this.queue, nextIndex);
    }

    /**
     * Play previous track
     */
    async playPrevious() {
        if (this.queue.length === 0) return;

        // If more than 3 seconds in, restart current track
        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
            return;
        }

        let prevIndex;

        if (this.isShuffle) {
            prevIndex = Math.floor(Math.random() * this.queue.length);
        } else {
            prevIndex = (this.currentIndex - 1 + this.queue.length) % this.queue.length;
        }

        this.currentIndex = prevIndex;
        await this.playTrack(this.queue[prevIndex], this.queue, prevIndex);
    }

    /**
     * Seek to position
     */
    seek(position) {
        if (!isNaN(this.audio.duration)) {
            this.audio.currentTime = position;
        }
    }

    /**
     * Set volume (0-1)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        this.audio.volume = this.volume;
        this.saveState();
    }

    /**
     * Toggle shuffle
     */
    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.saveState();
        this.dispatchEvent('shufflechanged', { shuffle: this.isShuffle });
        return this.isShuffle;
    }

    /**
     * Toggle repeat mode
     */
    toggleRepeat() {
        const modes = ['off', 'all', 'one'];
        const currentModeIndex = modes.indexOf(this.repeatMode);
        this.repeatMode = modes[(currentModeIndex + 1) % modes.length];
        this.saveState();
        this.dispatchEvent('repeatchanged', { repeat: this.repeatMode });
        return this.repeatMode;
    }

    /**
     * Handle track end
     */
    async handleTrackEnd() {
        if (this.repeatMode === 'one') {
            this.audio.currentTime = 0;
            await this.audio.play();
        } else if (this.repeatMode === 'all' || this.currentIndex < this.queue.length - 1) {
            await this.playNext();
        } else {
            this.isPlaying = false;
            this.dispatchEvent('queueended');
        }
    }

    /**
     * Handle time update
     */
    handleTimeUpdate() {
        this.dispatchEvent('timeupdate', {
            currentTime: this.audio.currentTime,
            duration: this.audio.duration,
            progress: (this.audio.currentTime / this.audio.duration) * 100
        });
    }

    /**
     * Handle metadata loaded
     */
    handleMetadataLoaded() {
        this.dispatchEvent('metadataloaded', {
            duration: this.audio.duration
        });
    }

    /**
     * Handle play event
     */
    handlePlay() {
        this.isPlaying = true;
        this.dispatchEvent('play');
    }

    /**
     * Handle pause event
     */
    handlePause() {
        this.isPlaying = false;
        this.dispatchEvent('pause');
    }

    /**
     * Handle playback error
     */
    handleError(e) {
        console.error('Audio playback error:', e);
        this.isPlaying = false;
        this.dispatchEvent('error', { error: e });
        showNotification('Playback error occurred', 'error');
    }

    /**
     * Update player UI
     */
    updatePlayerUI() {
        if (!this.currentTrack) return;

        const playerUI = {
            artwork: document.getElementById('player-artwork'),
            trackName: document.getElementById('player-track-name'),
            trackArtist: document.getElementById('player-track-artist')
        };

        playerUI.artwork.src = this.currentTrack.image || playerUI.artwork.src;
        playerUI.artwork.alt = `${this.currentTrack.name} by ${this.currentTrack.artist}`;
        playerUI.trackName.textContent = this.currentTrack.name;
        playerUI.trackArtist.textContent = this.currentTrack.artist;
    }

    /**
     * Update Media Session API
     */
    updateMediaSession() {
        if (!('mediaSession' in navigator)) return;
        if (!this.currentTrack) return;

        navigator.mediaSession.metadata = new MediaMetadata({
            title: this.currentTrack.name,
            artist: this.currentTrack.artist,
            album: this.currentTrack.album,
            artwork: [
                { src: this.currentTrack.image, sizes: '300x300', type: 'image/jpeg' }
            ]
        });

        navigator.mediaSession.setActionHandler('play', () => this.togglePlay());
        navigator.mediaSession.setActionHandler('pause', () => this.pause());
        navigator.mediaSession.setActionHandler('previoustrack', () => this.playPrevious());
        navigator.mediaSession.setActionHandler('nexttrack', () => this.playNext());
    }

    /**
     * Dispatch custom event
     */
    dispatchEvent(eventName, detail = {}) {
        window.dispatchEvent(new CustomEvent(`audioengine:${eventName}`, { detail }));
    }

    /**
     * Save player state
     */
    saveState() {
        const state = {
            volume: this.volume,
            isShuffle: this.isShuffle,
            repeatMode: this.repeatMode
        };

        localStorage.setItem(CONFIG.STORAGE.PLAYER_STATE, JSON.stringify(state));
    }

    /**
     * Load player state
     */
    loadState() {
        try {
            const savedState = localStorage.getItem(CONFIG.STORAGE.PLAYER_STATE);
            if (savedState) {
                const state = JSON.parse(savedState);
                this.volume = state.volume || CONFIG.APP.DEFAULT_VOLUME;
                this.isShuffle = state.isShuffle || false;
                this.repeatMode = state.repeatMode || 'off';
                this.audio.volume = this.volume;
            }
        } catch (error) {
            console.error('Error loading player state:', error);
        }
    }
}

// Create global instance
const audioEngine = new AudioEngine();
