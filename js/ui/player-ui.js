// Player UI Controller
class PlayerUI {
    constructor() {
        this.elements = {
            playBtn: document.getElementById('play-btn'),
            prevBtn: document.getElementById('prev-btn'),
            nextBtn: document.getElementById('next-btn'),
            shuffleBtn: document.getElementById('shuffle-btn'),
            repeatBtn: document.getElementById('repeat-btn'),
            likeBtn: document.getElementById('like-btn'),
            progressBar: document.getElementById('progress-bar'),
            progressFill: document.getElementById('progress-fill'),
            currentTime: document.getElementById('current-time'),
            totalTime: document.getElementById('total-time'),
            volumeBtn: document.getElementById('volume-btn'),
            volumeBar: document.getElementById('volume-bar'),
            volumeFill: document.getElementById('volume-fill')
        };

        this.isDraggingProgress = false;
        this.isDraggingVolume = false;

        this.setupEventListeners();
    }

    /**
     * Setup UI event listeners
     */
    setupEventListeners() {
        // Play/pause button
        this.elements.playBtn.addEventListener('click', () => {
            audioEngine.togglePlay();
        });

        // Previous/next buttons
        this.elements.prevBtn.addEventListener('click', () => {
            audioEngine.playPrevious();
        });

        this.elements.nextBtn.addEventListener('click', () => {
            audioEngine.playNext();
        });

        // Shuffle button
        this.elements.shuffleBtn.addEventListener('click', () => {
            const isShuffled = audioEngine.toggleShuffle();
            this.elements.shuffleBtn.classList.toggle('active', isShuffled);
        });

        // Repeat button
        this.elements.repeatBtn.addEventListener('click', () => {
            const mode = audioEngine.toggleRepeat();
            this.updateRepeatButton(mode);
        });

        // Like button
        this.elements.likeBtn.addEventListener('click', () => {
            this.toggleLike();
        });

        // Progress bar
        this.elements.progressBar.addEventListener('mousedown', (e) => {
            this.isDraggingProgress = true;
            this.seekToPosition(e);
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDraggingProgress) {
                this.seekToPosition(e);
            }
        });

        document.addEventListener('mouseup', () => {
            this.isDraggingProgress = false;
        });

        this.elements.progressBar.addEventListener('click', (e) => {
            if (!this.isDraggingProgress) {
                this.seekToPosition(e);
            }
        });

        // Volume controls
        this.elements.volumeBtn.addEventListener('click', () => {
            this.toggleMute();
        });

        this.elements.volumeBar.addEventListener('mousedown', (e) => {
            this.isDraggingVolume = true;
            this.setVolumeFromPosition(e);
        });

        document.addEventListener('mousemove', (e) => {
            if (this.isDraggingVolume) {
                this.setVolumeFromPosition(e);
            }
        });

        document.addEventListener('mouseup', () => {
            this.isDraggingVolume = false;
        });

        this.elements.volumeBar.addEventListener('click', (e) => {
            if (!this.isDraggingVolume) {
                this.setVolumeFromPosition(e);
            }
        });

        // Listen to audio engine events
        window.addEventListener('audioengine:play', () => this.updatePlayButton(true));
        window.addEventListener('audioengine:pause', () => this.updatePlayButton(false));
        window.addEventListener('audioengine:timeupdate', (e) => this.updateProgress(e.detail));
        window.addEventListener('audioengine:trackchanged', (e) => this.updateTrackInfo(e.detail.track));
    }

    /**
     * Seek to position on progress bar
     */
    seekToPosition(e) {
        const rect = this.elements.progressBar.getBoundingClientRect();
        const percent = (e.clientX - rect.left) / rect.width;
        const duration = audioEngine.audio.duration;

        if (!isNaN(duration)) {
            const time = duration * percent;
            audioEngine.seek(time);
        }
    }

    /**
     * Set volume from mouse position
     */
    setVolumeFromPosition(e) {
        const rect = this.elements.volumeBar.getBoundingClientRect();
        const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audioEngine.setVolume(percent);
        this.updateVolumeUI(percent);
    }

    /**
     * Toggle mute
     */
    toggleMute() {
        if (audioEngine.volume > 0) {
            this.previousVolume = audioEngine.volume;
            audioEngine.setVolume(0);
            this.updateVolumeUI(0);
        } else {
            const vol = this.previousVolume || 0.7;
            audioEngine.setVolume(vol);
            this.updateVolumeUI(vol);
        }
    }

    /**
     * Update play button
     */
    updatePlayButton(isPlaying) {
        const icon = this.elements.playBtn.querySelector('span');
        icon.textContent = isPlaying ? '⏸️' : '▶️';
    }

    /**
     * Update repeat button
     */
    updateRepeatButton(mode) {
        this.elements.repeatBtn.classList.toggle('active', mode !== 'off');
        const icon = this.elements.repeatBtn.querySelector('span');
        icon.textContent = mode === 'one' ? '🔂' : '🔁';
    }

    /**
     * Update progress bar
     */
    updateProgress({ currentTime, duration, progress }) {
        if (this.isDraggingProgress) return;

        this.elements.progressFill.style.width = `${progress || 0}%`;
        this.elements.currentTime.textContent = this.formatTime(currentTime || 0);
        this.elements.totalTime.textContent = this.formatTime(duration || 0);
    }

    /**
     * Update volume UI
     */
    updateVolumeUI(volume) {
        this.elements.volumeFill.style.width = `${volume * 100}%`;
        const icon = this.elements.volumeBtn.querySelector('span');

        if (volume === 0) {
            icon.textContent = '🔇';
        } else if (volume < 0.5) {
            icon.textContent = '🔉';
        } else {
            icon.textContent = '🔊';
        }
    }

    /**
     * Update track info
     */
    updateTrackInfo(track) {
        if (!track) return;

        // Update like button
        const isLiked = playlistManager.isLiked(track.id);
        this.elements.likeBtn.querySelector('span').textContent = isLiked ? '❤️' : '🤍';
        this.elements.likeBtn.classList.toggle('active', isLiked);
    }

    /**
     * Toggle like
     */
    toggleLike() {
        const track = audioEngine.currentTrack;
        if (!track) return;

        const isLiked = playlistManager.isLiked(track.id);

        if (isLiked) {
            playlistManager.unlikeSong(track.id);
            this.elements.likeBtn.querySelector('span').textContent = '🤍';
            this.elements.likeBtn.classList.remove('active');
            showNotification('Removed from Liked Songs', 'info');
        } else {
            playlistManager.likeSong(track);
            this.elements.likeBtn.querySelector('span').textContent = '❤️';
            this.elements.likeBtn.classList.add('active');
            showNotification('Added to Liked Songs', 'success');
        }
    }

    /**
     * Format time in seconds to MM:SS
     */
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * Initialize with current state
     */
    init() {
        this.updatePlayButton(audioEngine.isPlaying);
        this.updateRepeatButton(audioEngine.repeatMode);
        this.elements.shuffleBtn.classList.toggle('active', audioEngine.isShuffle);
        this.updateVolumeUI(audioEngine.volume);
    }
}

// Create global instance
const playerUI = new PlayerUI();

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => playerUI.init());
} else {
    playerUI.init();
}
