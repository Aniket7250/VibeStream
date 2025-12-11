// Main Application Controller
class App {
    constructor() {
        console.log('[App] VIBESTRAM APP V2 LOADED - DEBUG MODE');
        this.currentView = 'home';
        this.deferredPrompt = null;

        this.init();
    }

    /**
     * Initialize application
     */
    async init() {
        this.setupEventListeners();
        this.setupNavigation();
        this.setupTheme();
        this.setupPWA();
        await this.loadHomeView();
    }

    /**
     * Setup global event listeners
     */
    setupEventListeners() {
        // Menu toggle (mobile)
        document.getElementById('menu-toggle')?.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });

        // Theme toggle
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Install button
        document.getElementById('install-btn')?.addEventListener('click', () => {
            this.promptInstall();
        });

        // Back/forward navigation
        document.getElementById('back-btn')?.addEventListener('click', () => {
            window.history.back();
        });

        document.getElementById('forward-btn')?.addEventListener('click', () => {
            window.history.forward();
        });

        // Custom navigation events
        window.addEventListener('navigate', (e) => {
            this.navigate(e.detail.view, e.detail);
        });

        // Close sidebar when clicking outside (mobile)
        document.addEventListener('click', (e) => {
            const sidebar = document.getElementById('sidebar');
            const menuBtn = document.getElementById('menu-toggle');

            if (sidebar && !sidebar.contains(e.target) && e.target !== menuBtn) {
                sidebar.classList.remove('open');
            }
        });
    }

    /**
     * Setup navigation
     */
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item[data-view]');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                this.navigate(view);
            });
        });
    }

    /**
     * Navigate to view
     */
    async navigate(view, params = {}) {
        this.currentView = view;

        // Update active nav item
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = document.querySelector(`[data-view="${view}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }

        // Close mobile sidebar
        document.getElementById('sidebar')?.classList.remove('open');

        // Load view content
        switch (view) {
            case 'home':
                await this.loadHomeView();
                break;
            case 'search':
                this.loadSearchView();
                break;
            case 'library':
                await this.loadLibraryView();
                break;
            case 'liked':
                await this.loadLikedSongsView();
                break;
            case 'downloads':
                await downloadsView.render();
                break;
            default:
                await this.loadHomeView();
        }
    }

    /**
     * Load home view
     */
    async loadHomeView() {
        const mainContent = document.getElementById('main-content');

        mainContent.innerHTML = `
      <div class="content-header">
        <h1 class="content-title">Welcome to VibeStream</h1>
        <p class="content-subtitle">Discover free indie music from talented artists worldwide</p>
      </div>
      
      <section>
        <h2 class="text-2xl font-bold" style="margin-bottom: var(--space-6);">Featured Tracks</h2>
        <div class="track-grid" id="featured-tracks"></div>
      </section>
    `;

        const container = document.getElementById('featured-tracks');
        libraryView.showLoading(container);

        try {
            console.log('[App] Calling jamendoAPI.getFeaturedTracks...');
            console.log('[App] jamendoAPI object:', jamendoAPI);
            console.log('[App] getFeaturedTracks method:', jamendoAPI.getFeaturedTracks);

            const tracks = await jamendoAPI.getFeaturedTracks(20);

            console.log('[App] Received tracks:', tracks);
            console.log('[App] Number of tracks:', tracks ? tracks.length : 0);

            if (!tracks || tracks.length === 0) {
                console.warn('[App] No tracks returned from API');
                container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🎵</div>
            <div class="empty-state-title">No tracks available</div>
            <div class="empty-state-description">Please try again later</div>
          </div>
        `;
                return;
            }

            libraryView.renderTrackGrid(tracks, container);
            console.log('[App] Tracks rendered successfully');
        } catch (error) {
            console.error('[App] Error loading featured tracks:', error);
            console.error('[App] Error stack:', error.stack);
            container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <div class="empty-state-title">Failed to load tracks</div>
          <div class="empty-state-description">Error: ${error.message}</div>
        </div>
      `;
            showNotification('Failed to load tracks', 'error');
        }
    }

    /**
     * Load search view
     */
    loadSearchView() {
        const searchInput = document.getElementById('search-input');
        searchInput.focus();

        if (searchView.currentQuery) {
            searchView.performSearch(searchView.currentQuery);
        } else {
            const mainContent = document.getElementById('main-content');
            mainContent.innerHTML = `
        <div class="content-header">
          <h1 class="content-title">Search</h1>
          <p class="content-subtitle">Find your favorite tracks and artists</p>
        </div>
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <div class="empty-state-title">Start searching</div>
          <div class="empty-state-description">Type in the search box to find music</div>
        </div>
      `;
        }
    }

    /**
     * Load library view
     */
    async loadLibraryView() {
        const mainContent = document.getElementById('main-content');

        mainContent.innerHTML = `
      <div class="content-header">
        <h1 class="content-title">Your Library</h1>
        <p class="content-subtitle">Your playlists and collections</p>
      </div>
      <div id="library-content"></div>
    `;

        const container = document.getElementById('library-content');
        const playlists = playlistManager.getAllPlaylists();

        if (playlists.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📚</div>
          <div class="empty-state-title">No playlists yet</div>
          <div class="empty-state-description">Create a playlist to get started</div>
        </div>
      `;
        } else {
            container.innerHTML = `<div class="track-grid" id="playlists-grid"></div>`;
            // Render playlists as cards
            // (Implementation would go here)
        }
    }

    /**
     * Load liked songs view
     */
    async loadLikedSongsView() {
        const mainContent = document.getElementById('main-content');

        const likedSongs = playlistManager.getLikedSongs();

        mainContent.innerHTML = `
      <div class="content-header">
        <h1 class="content-title">Liked Songs</h1>
        <p class="content-subtitle">${likedSongs.length} ${likedSongs.length === 1 ? 'song' : 'songs'}</p>
      </div>
      <div class="track-list" id="liked-songs-list"></div>
    `;

        const container = document.getElementById('liked-songs-list');

        if (likedSongs.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">❤️</div>
          <div class="empty-state-title">No liked songs yet</div>
          <div class="empty-state-description">Like songs to add them here</div>
        </div>
      `;
        } else {
            libraryView.renderTrackList(likedSongs, container);
        }
    }

    /**
     * Setup theme toggle
     */
    setupTheme() {
        const savedTheme = localStorage.getItem(CONFIG.STORAGE.THEME) || CONFIG.APP.DEFAULT_THEME;
        this.setTheme(savedTheme);
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        const html = document.documentElement;
        const currentTheme = html.dataset.theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        this.setTheme(newTheme);
    }

    /**
     * Set theme
     */
    setTheme(theme) {
        const html = document.documentElement;
        html.dataset.theme = theme;
        localStorage.setItem(CONFIG.STORAGE.THEME, theme);

        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            const icon = themeToggle.querySelector('.nav-item-icon');
            const text = themeToggle.querySelector('span:last-child');

            if (theme === 'dark') {
                icon.textContent = '🌙';
                text.textContent = 'Dark Mode';
            } else {
                icon.textContent = '☀️';
                text.textContent = 'Light Mode';
            }
        }
    }

    /**
     * Setup PWA install prompt
     */
    setupPWA() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;

            // Show install button
            const installBtn = document.getElementById('install-btn');
            if (installBtn) {
                installBtn.style.display = 'flex';
            }
        });

        window.addEventListener('appinstalled', () => {
            showNotification('App installed successfully!', 'success');
            this.deferredPrompt = null;

            const installBtn = document.getElementById('install-btn');
            if (installBtn) {
                installBtn.style.display = 'none';
            }
        });
    }

    /**
     * Prompt PWA installation
     */
    async promptInstall() {
        if (!this.deferredPrompt) {
            showNotification('App is already installed or cannot be installed', 'info');
            return;
        }

        this.deferredPrompt.prompt();

        const { outcome } = await this.deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            showNotification('Thanks for installing!', 'success');
        }

        this.deferredPrompt = null;
    }
}

// Initialize app when DOM is ready
let app;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new App();
    });
} else {
    app = new App();
}
