// Search View Controller
class SearchView {
    constructor() {
        this.searchInput = document.getElementById('search-input');
        this.debounceTimer = null;
        this.currentQuery = '';

        this.setupEventListeners();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        this.searchInput.addEventListener('input', (e) => {
            this.handleSearchInput(e.target.value);
        });

        this.searchInput.addEventListener('focus', () => {
            // Show search view when focused
            if (this.currentQuery) {
                this.performSearch(this.currentQuery);
            }
        });
    }

    /**
     * Handle search input with debouncing
     */
    handleSearchInput(query) {
        clearTimeout(this.debounceTimer);

        this.currentQuery = query.trim();

        if (this.currentQuery.length === 0) {
            return;
        }

        this.debounceTimer = setTimeout(() => {
            this.performSearch(this.currentQuery);
        }, CONFIG.UI.DEBOUNCE_DELAY);
    }

    /**
     * Perform search
     */
    async performSearch(query) {
        const mainContent = document.getElementById('main-content');

        mainContent.innerHTML = `
      <div class="content-header">
        <h1 class="content-title">Search Results</h1>
        <p class="content-subtitle">Showing results for "${query}"</p>
      </div>
      <div class="track-grid" id="search-results"></div>
    `;

        const resultsContainer = document.getElementById('search-results');
        libraryView.showLoading(resultsContainer);

        try {
            const tracks = await jamendoAPI.searchTracks(query, 20);
            console.log('[SearchView] Search results:', tracks);

            if (tracks.length === 0) {
                resultsContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <div class="empty-state-title">No results found</div>
            <div class="empty-state-description">Try searching with different keywords</div>
          </div>
        `;
                return;
            }

            libraryView.renderTrackGrid(tracks, resultsContainer);

        } catch (error) {
            console.error('[SearchView] Search error:', error);
            resultsContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⚠️</div>
          <div class="empty-state-title">Search failed</div>
          <div class="empty-state-description">Please try again later</div>
        </div>
      `;
            showNotification('Search failed', 'error');
        }
    }

    /**
     * Clear search
     */
    clearSearch() {
        this.searchInput.value = '';
        this.currentQuery = '';
    }
}

// Create global instance
const searchView = new SearchView();
