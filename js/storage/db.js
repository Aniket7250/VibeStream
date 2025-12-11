// IndexedDB Wrapper for Offline Storage
class Database {
    constructor() {
        this.db = null;
        this.dbName = CONFIG.DB.NAME;
        this.dbVersion = CONFIG.DB.VERSION;
        this.stores = CONFIG.DB.STORES;
    }

    /**
     * Initialize database
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create tracks store
                if (!db.objectStoreNames.contains(this.stores.TRACKS)) {
                    const tracksStore = db.createObjectStore(this.stores.TRACKS, { keyPath: 'id' });
                    tracksStore.createIndex('dateAdded', 'dateAdded', { unique: false });
                    tracksStore.createIndex('artist', 'artist', { unique: false });
                }

                // Create artwork cache store
                if (!db.objectStoreNames.contains(this.stores.ARTWORK)) {
                    db.createObjectStore(this.stores.ARTWORK, { keyPath: 'url' });
                }

                // Create metadata store
                if (!db.objectStoreNames.contains(this.stores.METADATA)) {
                    const metaStore = db.createObjectStore(this.stores.METADATA, { keyPath: 'trackId' });
                    metaStore.createIndex('downloaded', 'downloaded', { unique: false });
                }
            };
        });
    }

    /**
     * Save offline track
     */
    async saveTrack(track, audioBlob, artworkBlob = null) {
        const tx = this.db.transaction([this.stores.TRACKS, this.stores.ARTWORK, this.stores.METADATA], 'readwrite');

        const trackData = {
            id: track.id,
            name: track.name,
            artist: track.artist,
            artistId: track.artistId,
            album: track.album,
            duration: track.duration,
            image: track.image,
            audioBlob: audioBlob,
            dateAdded: Date.now(),
            tags: track.tags || []
        };

        // Save track
        await tx.objectStore(this.stores.TRACKS).put(trackData);

        // Save artwork if provided
        if (artworkBlob && track.image) {
            await tx.objectStore(this.stores.ARTWORK).put({
                url: track.image,
                blob: artworkBlob
            });
        }

        // Save metadata
        await tx.objectStore(this.stores.METADATA).put({
            trackId: track.id,
            downloaded: true,
            downloadDate: Date.now(),
            fileSize: audioBlob.size
        });

        return new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve(trackData);
            tx.onerror = () => reject(tx.error);
        });
    }

    /**
     * Get offline track
     */
    async getTrack(trackId) {
        const tx = this.db.transaction(this.stores.TRACKS, 'readonly');
        const store = tx.objectStore(this.stores.TRACKS);

        return new Promise((resolve, reject) => {
            const request = store.get(trackId);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get all offline tracks
     */
    async getAllTracks() {
        const tx = this.db.transaction(this.stores.TRACKS, 'readonly');
        const store = tx.objectStore(this.stores.TRACKS);

        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Delete offline track
     */
    async deleteTrack(trackId) {
        const tx = this.db.transaction([this.stores.TRACKS, this.stores.METADATA], 'readwrite');

        await tx.objectStore(this.stores.TRACKS).delete(trackId);
        await tx.objectStore(this.stores.METADATA).delete(trackId);

        return new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    /**
     * Check if track is downloaded
     */
    async isTrackDownloaded(trackId) {
        const tx = this.db.transaction(this.stores.METADATA, 'readonly');
        const store = tx.objectStore(this.stores.METADATA);

        return new Promise((resolve, reject) => {
            const request = store.get(trackId);
            request.onsuccess = () => resolve(!!request.result?.downloaded);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get cached artwork
     */
    async getArtwork(url) {
        const tx = this.db.transaction(this.stores.ARTWORK, 'readonly');
        const store = tx.objectStore(this.stores.ARTWORK);

        return new Promise((resolve, reject) => {
            const request = store.get(url);
            request.onsuccess = () => resolve(request.result?.blob);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Save artwork to cache
     */
    async saveArtwork(url, blob) {
        const tx = this.db.transaction(this.stores.ARTWORK, 'readwrite');
        const store = tx.objectStore(this.stores.ARTWORK);

        return new Promise((resolve, reject) => {
            const request = store.put({ url, blob });
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get storage usage
     */
    async getStorageUsage() {
        const tracks = await this.getAllTracks();
        let totalSize = 0;

        tracks.forEach(track => {
            if (track.audioBlob) {
                totalSize += track.audioBlob.size;
            }
        });

        return {
            trackCount: tracks.length,
            totalSize: totalSize,
            formattedSize: this.formatBytes(totalSize)
        };
    }

    /**
     * Format bytes to human readable
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    /**
     * Clear all offline data
     */
    async clearAll() {
        const tx = this.db.transaction(
            [this.stores.TRACKS, this.stores.ARTWORK, this.stores.METADATA],
            'readwrite'
        );

        await tx.objectStore(this.stores.TRACKS).clear();
        await tx.objectStore(this.stores.ARTWORK).clear();
        await tx.objectStore(this.stores.METADATA).clear();

        return new Promise((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }
}

// Create global instance
const db = new Database();

// Initialize database when page loads
db.init().catch(err => {
    console.error('Failed to initialize database:', err);
});
