// Application Configuration
const CONFIG = {
  // Jamendo API Configuration
  API: {
    BASE_URL: 'https://api.jamendo.com/v3.0',
    CLIENT_ID: 'd56c0ba5', // Your personal Jamendo API key
    FORMAT: 'json',
    LIMIT: 20,
    IMAGE_SIZE: 300,
    AUDIO_FORMAT: 'mp32' // mp31 (96kbps), mp32 (VBR), ogg, flac
  },

  // Application Settings
  APP: {
    NAME: 'VibeStream',
    VERSION: '1.0.0',
    DEFAULT_THEME: 'dark',
    AUTO_PLAY: false,
    DEFAULT_VOLUME: 0.7
  },

  // Storage Keys
  STORAGE: {
    THEME: 'vibestream_theme',
    PLAYLISTS: 'vibestream_playlists',
    LIKED_SONGS: 'vibestream_liked',
    RECENT_SEARCHES: 'vibestream_searches',
    PLAYER_STATE: 'vibestream_player_state',
    SETTINGS: 'vibestream_settings'
  },

  // IndexedDB Configuration
  DB: {
    NAME: 'VibeStreamDB',
    VERSION: 1,
    STORES: {
      TRACKS: 'offline_tracks',
      ARTWORK: 'artwork_cache',
      METADATA: 'track_metadata'
    }
  },

  // Cache Settings
  CACHE: {
    NAME: 'vibestream-v1',
    STATIC_ASSETS: [
      '/',
      '/index.html',
      '/css/design-system.css',
      '/css/main.css',
      '/css/components.css',
      '/js/app.js',
      '/js/config.js',
      '/manifest.json'
    ],
    MAX_AGE: 7 * 24 * 60 * 60 * 1000 // 7 days
  },

  // UI Settings
  UI: {
    TOAST_DURATION: 3000,
    DEBOUNCE_DELAY: 300,
    INFINITE_SCROLL_THRESHOLD: 500,
    LOADING_SKELETON_COUNT: 6
  },

  // Download Settings
  DOWNLOAD: {
    MAX_CONCURRENT: 3,
    CHUNK_SIZE: 1024 * 1024, // 1MB
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000
  }
};

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
