// Download Manager for Offline Music
class DownloadManager {
    constructor() {
        this.downloadQueue = [];
        this.activeDownloads = 0;
        this.maxConcurrent = CONFIG.DOWNLOAD.MAX_CONCURRENT;
    }

    /**
     * Download track for offline use
     */
    async downloadTrack(track) {
        // Check if already downloaded
        const isDownloaded = await db.isTrackDownloaded(track.id);
        if (isDownloaded) {
            showNotification('Track already downloaded', 'warning');
            return;
        }

        // Add to queue
        this.downloadQueue.push({
            track,
            status: 'queued',
            progress: 0
        });

        this.dispatchEvent('queueupdated', { queue: this.downloadQueue });

        // Start download if slots available
        this.processQueue();
    }

    /**
     * Process download queue
     */
    async processQueue() {
        while (this.activeDownloads < this.maxConcurrent && this.downloadQueue.length > 0) {
            const item = this.downloadQueue.find(i => i.status === 'queued');
            if (!item) break;

            item.status = 'downloading';
            this.activeDownloads++;

            this.downloadItem(item)
                .finally(() => {
                    this.activeDownloads--;
                    this.removeFromQueue(item.track.id);
                    this.processQueue();
                });
        }
    }

    /**
     * Download individual item
     */
    async downloadItem(item) {
        const { track } = item;

        try {
            this.dispatchEvent('downloadstarted', { track });

            // Download audio file
            const audioUrl = jamendoAPI.getDownloadUrl(track);
            const audioBlob = await this.downloadFile(audioUrl, (progress) => {
                item.progress = progress;
                this.dispatchEvent('downloadprogress', {
                    trackId: track.id,
                    progress
                });
            });

            // Download artwork
            let artworkBlob = null;
            if (track.image) {
                try {
                    artworkBlob = await this.downloadFile(track.image);
                } catch (error) {
                    console.warn('Failed to download artwork:', error);
                }
            }

            // Save to database
            await db.saveTrack(track, audioBlob, artworkBlob);

            item.status = 'completed';
            this.dispatchEvent('downloadcompleted', { track });

            showNotification(`Downloaded: ${track.name}`, 'success');

        } catch (error) {
            console.error('Download failed:', error);
            item.status = 'failed';
            this.dispatchEvent('downloadfailed', { track, error });

            showNotification(`Failed to download: ${track.name}`, 'error');
        }
    }

    /**
     * Download file with progress tracking
     */
    async downloadFile(url, onProgress = null) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Download failed: ${response.status}`);
        }

        const contentLength = response.headers.get('content-length');
        const total = parseInt(contentLength, 10);

        const reader = response.body.getReader();
        const chunks = [];
        let receivedLength = 0;

        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            chunks.push(value);
            receivedLength += value.length;

            if (onProgress && total) {
                const progress = (receivedLength / total) * 100;
                onProgress(progress);
            }
        }

        const blob = new Blob(chunks);
        return blob;
    }

    /**
     * Cancel download
     */
    cancelDownload(trackId) {
        const item = this.downloadQueue.find(i => i.track.id === trackId);
        if (!item) return false;

        item.status = 'cancelled';
        this.removeFromQueue(trackId);

        this.dispatchEvent('downloadcancelled', { trackId });

        return true;
    }

    /**
     * Remove from queue
     */
    removeFromQueue(trackId) {
        const index = this.downloadQueue.findIndex(i => i.track.id === trackId);
        if (index !== -1) {
            this.downloadQueue.splice(index, 1);
            this.dispatchEvent('queueupdated', { queue: this.downloadQueue });
        }
    }

    /**
     * Delete downloaded track
     */
    async deleteDownload(trackId) {
        try {
            await db.deleteTrack(trackId);
            this.dispatchEvent('downloaddeleted', { trackId });
            showNotification('Download removed', 'success');
            return true;
        } catch (error) {
            console.error('Error deleting download:', error);
            showNotification('Failed to remove download', 'error');
            return false;
        }
    }

    /**
     * Get download status
     */
    getDownloadStatus(trackId) {
        const item = this.downloadQueue.find(i => i.track.id === trackId);
        return item ? item.status : null;
    }

    /**
     * Get download progress
     */
    getDownloadProgress(trackId) {
        const item = this.downloadQueue.find(i => i.track.id === trackId);
        return item ? item.progress : 0;
    }

    /**
     * Check if track is being downloaded
     */
    isDownloading(trackId) {
        return this.downloadQueue.some(
            i => i.track.id === trackId && i.status === 'downloading'
        );
    }

    /**
     * Get all offline tracks
     */
    async getOfflineTracks() {
        return await db.getAllTracks();
    }

    /**
     * Get storage usage
     */
    async getStorageUsage() {
        return await db.getStorageUsage();
    }

    /**
     * Clear all downloads
     */
    async clearAllDownloads() {
        try {
            await db.clearAll();
            this.dispatchEvent('downloadscleared');
            showNotification('All downloads cleared', 'success');
            return true;
        } catch (error) {
            console.error('Error clearing downloads:', error);
            showNotification('Failed to clear downloads', 'error');
            return false;
        }
    }

    /**
     * Dispatch custom event
     */
    dispatchEvent(eventName, detail = {}) {
        window.dispatchEvent(new CustomEvent(`downloadmanager:${eventName}`, { detail }));
    }
}

// Create global instance
const downloadManager = new DownloadManager();
