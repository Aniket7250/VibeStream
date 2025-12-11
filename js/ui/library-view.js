// Library View Controller
class LibraryView {
    constructor() {
        this.currentTracks = [];
    }

    /**
     * Render track grid
     */
    renderTrackGrid(tracks, container) {
        if (!container) return;

        container.innerHTML = '';
        this.currentTracks = tracks;

        if (tracks.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎵</div>
          <div class="empty-state-title">No tracks found</div>
          <div class="empty-state-description">Try searching for something else</div>
        </div>
      `;
            return;
        }

        tracks.forEach((track, index) => {
            const card = this.createTrackCard(track, index);
            container.appendChild(card);
        });
    }

    /**
     * Create track card element
     */
    createTrackCard(track, index) {
        const card = document.createElement('div');
        card.className = 'card animate-fadeIn';
        card.dataset.trackId = track.id;

        card.innerHTML = `
      <img src="${track.image}" alt="${track.name}" class="card-image" loading="lazy">
      <button class="card-play-button" aria-label="Play ${track.name}">
        <span>▶️</span>
      </button>
      <div class="card-title truncate">${track.name}</div>
      <div class="card-subtitle line-clamp-2">${track.artist}</div>
    `;

        // Play button click
        const playBtn = card.querySelector('.card-play-button');
        playBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            audioEngine.playTrack(track, this.currentTracks, index);
        });

        // Card click
        card.addEventListener('click', () => {
            audioEngine.playTrack(track, this.currentTracks, index);
        });

        // Context menu
        card.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showTrackContextMenu(track, e.clientX, e.clientY);
        });

        return card;
    }

    /**
     * Render track list
     */
    renderTrackList(tracks, container) {
        if (!container) return;

        container.innerHTML = '';
        this.currentTracks = tracks;

        if (tracks.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon emoji">🎵</div>
          <div class="empty-state-title">No tracks found</div>
          <div class="empty-state-description">Try searching for something else</div>
        </div>
      `;
            return;
        }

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
        container.appendChild(header);

        // Create list items
        tracks.forEach((track, index) => {
            const item = this.createTrackListItem(track, index);
            container.appendChild(item);
        });
    }

    /**
     * Create track list item
     */
    createTrackListItem(track, index) {
        const item = document.createElement('div');
        item.className = 'track-list-item';
        item.dataset.trackId = track.id;

        const duration = JamendoAPI.formatDuration(track.duration);

        item.innerHTML = `
      <div class="track-number">${index + 1}</div>
      <div class="track-info">
        <img src="${track.image}" alt="${track.name}" class="track-artwork" loading="lazy">
        <div class="track-details">
          <div class="track-name truncate">${track.name}</div>
          <div class="track-artist truncate">${track.artist}</div>
        </div>
      </div>
      <div class="track-album truncate">${track.album || 'Unknown Album'}</div>
      <div class="track-duration">${duration}</div>
      <div class="action-icons">
        <button class="action-icon download-btn" aria-label="Download" title="Download">
          <span>⬇️</span>
        </button>
      </div>
    `;

        // Click to play
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.action-icon')) {
                audioEngine.playTrack(track, this.currentTracks, index);
            }
        });

        // Download button
        const downloadBtn = item.querySelector('.download-btn');
        downloadBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const isDownloaded = await db.isTrackDownloaded(track.id);

            if (isDownloaded) {
                showNotification('Track already downloaded', 'info');
            } else {
                downloadManager.downloadTrack(track);
                showNotification('Download started', 'success');
            }
        });

        // Context menu
        item.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showTrackContextMenu(track, e.clientX, e.clientY);
        });

        return item;
    }

    /**
     * Show track context menu
     */
    showTrackContextMenu(track, x, y) {
        // Remove existing context menu
        const existing = document.querySelector('.context-menu');
        if (existing) existing.remove();

        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;

        const isLiked = playlistManager.isLiked(track.id);

        menu.innerHTML = `
      <div class="context-menu-item" data-action="play">
        <span>▶️</span>
        <span>Play</span>
      </div>
      <div class="context-menu-item" data-action="like">
        <span>${isLiked ? '❤️' : '🤍'}</span>
        <span>${isLiked ? 'Unlike' : 'Like'}</span>
      </div>
      <div class="context-menu-item" data-action="download">
        <span>⬇️</span>
        <span>Download</span>
      </div>
      <div class="dropdown-divider"></div>
      <div class="context-menu-item" data-action="artist">
        <span>👤</span>
        <span>Go to artist</span>
      </div>
    `;

        document.body.appendChild(menu);

        // Handle menu clicks
        menu.addEventListener('click', async (e) => {
            const item = e.target.closest('.context-menu-item');
            if (!item) return;

            const action = item.dataset.action;

            switch (action) {
                case 'play':
                    audioEngine.playTrack(track, this.currentTracks, 0);
                    break;
                case 'like':
                    if (isLiked) {
                        playlistManager.unlikeSong(track.id);
                    } else {
                        playlistManager.likeSong(track);
                    }
                    break;
                case 'download':
                    downloadManager.downloadTrack(track);
                    break;
                case 'artist':
                    // Navigate to artist view
                    window.dispatchEvent(new CustomEvent('navigate', {
                        detail: { view: 'artist', artistId: track.artistId }
                    }));
                    break;
            }

            menu.remove();
        });

        // Close menu on click outside
        setTimeout(() => {
            document.addEventListener('click', () => menu.remove(), { once: true });
        }, 0);
    }

    /**
     * Show loading skeletons
     */
    showLoading(container, count = 6) {
        if (!container) return;

        container.innerHTML = '';

        for (let i = 0; i < count; i++) {
            const skeleton = document.createElement('div');
            skeleton.className = 'skeleton skeleton-card';
            container.appendChild(skeleton);
        }
    }
}

// Create global instance
const libraryView = new LibraryView();
