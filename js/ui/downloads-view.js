// Downloads View Controller
class DownloadsView {
    constructor() {
        this.container = null;
    }

    /**
     * Render downloads view
     */
    async render() {
        const mainContent = document.getElementById('main-content');

        const usage = await downloadManager.getStorageUsage();

        mainContent.innerHTML = `
      <div class="content-header">
        <h1 class="content-title">Downloads</h1>
        <p class="content-subtitle">
          ${usage.trackCount} ${usage.trackCount === 1 ? 'track' : 'tracks'} • ${usage.formattedSize}
        </p>
      </div>
      
      <div style="margin-bottom: var(--space-6);">
        <button class="btn btn-secondary" id="clear-downloads-btn">
          <span>🗑️</span>
          <span>Clear All Downloads</span>
        </button>
      </div>
      
      <div class="track-list" id="downloads-list"></div>
    `;

        this.container = document.getElementById('downloads-list');

        // Setup clear button
        document.getElementById('clear-downloads-btn').addEventListener('click', () => {
            this.confirmClearAll();
        });

        await this.loadDownloads();

        // Listen to download events
        this.setupEventListeners();
    }

    /**
     * Load downloaded tracks
     */
    async loadDownloads() {
        if (!this.container) return;

        try {
            const tracks = await downloadManager.getOfflineTracks();

            if (tracks.length === 0) {
                this.container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">⬇️</div>
            <div class="empty-state-title">No downloads yet</div>
            <div class="empty-state-description">
              Download tracks to listen offline
            </div>
          </div>
        `;
                return;
            }

            this.container.innerHTML = '';

            // Create list header
            const header = document.createElement('div');
            header.className = 'track-list-header';
            header.innerHTML = `
        <div>#</div>
        <div>Title</div>
        <div>Album</div>
        <div>Duration</div>
        <div></div>
      `;
            this.container.appendChild(header);

            // Render tracks
            tracks.forEach((track, index) => {
                const item = this.createDownloadItem(track, index);
                this.container.appendChild(item);
            });

        } catch (error) {
            console.error('Error loading downloads:', error);
            showNotification('Failed to load downloads', 'error');
        }
    }

    /**
     * Create download list item
     */
    createDownloadItem(track, index) {
        const item = document.createElement('div');
        item.className = 'track-list-item';
        item.dataset.trackId = track.id;

        const duration = JamendoAPI.formatDuration(track.duration);

        // Create object URL for offline image
        let imageUrl = track.image;
        if (track.audioBlob) {
            // Track has been downloaded
            imageUrl = track.image || imageUrl;
        }

        item.innerHTML = `
      <div class="track-number">${index + 1}</div>
      <div class="track-info">
        <img src="${imageUrl}" alt="${track.name}" class="track-artwork">
        <div class="track-details">
          <div class="track-name truncate">${track.name}</div>
          <div class="track-artist truncate">${track.artist}</div>
        </div>
      </div>
      <div class="track-album truncate">${track.album || 'Unknown Album'}</div>
      <div class="track-duration">${duration}</div>
      <div class="action-icons">
        <span class="badge badge-success">Offline</span>
        <button class="action-icon delete-btn" aria-label="Delete" title="Delete download">
          <span>🗑️</span>
        </button>
      </div>
    `;

        // Click to play
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.action-icon')) {
                const tracks = Array.from(this.container.querySelectorAll('.track-list-item'))
                    .map(el => {
                        const id = el.dataset.trackId;
                        return tracks.find(t => t.id === id);
                    })
                    .filter(Boolean);

                audioEngine.playTrack(track, tracks, index);
            }
        });

        // Delete button
        const deleteBtn = item.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            await this.confirmDelete(track);
        });

        return item;
    }

    /**
     * Confirm delete single track
     */
    async confirmDelete(track) {
        if (confirm(`Delete "${track.name}" from downloads?`)) {
            await downloadManager.deleteDownload(track.id);
            await this.loadDownloads();

            // Update storage usage
            const usage = await downloadManager.getStorageUsage();
            const subtitle = document.querySelector('.content-subtitle');
            if (subtitle) {
                subtitle.textContent = `${usage.trackCount} ${usage.trackCount === 1 ? 'track' : 'tracks'} • ${usage.formattedSize}`;
            }
        }
    }

    /**
     * Confirm clear all downloads
     */
    async confirmClearAll() {
        if (confirm('Delete all downloaded tracks? This cannot be undone.')) {
            await downloadManager.clearAllDownloads();
            await this.loadDownloads();

            // Update storage usage
            const subtitle = document.querySelector('.content-subtitle');
            if (subtitle) {
                subtitle.textContent = '0 tracks • 0 Bytes';
            }
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        window.addEventListener('downloadmanager:downloadcompleted', () => {
            this.loadDownloads();
        });

        window.addEventListener('downloadmanager:downloaddeleted', () => {
            this.loadDownloads();
        });

        window.addEventListener('downloadmanager:downloadscleared', () => {
            this.loadDownloads();
        });
    }
}

// Create global instance
const downloadsView = new DownloadsView();
