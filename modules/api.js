/**
 * api.js
 * Moonraker API communication layer
 */

export class MoonrakerAPI {
    constructor(ip) {
        this.baseUrl = ip.startsWith('http') ? ip : `http://${ip}`;
    }

    async fetchPrinterInfo() {
        try {
            const response = await fetch(`${this.baseUrl}/printer/info`, { signal: AbortSignal.timeout(5000) });
            if (!response.ok) throw new Error('Printer not reachable');
            return await response.json();
        } catch (error) {
            console.error('Moonraker API Error:', error);
            throw error;
        }
    }

    async fetchPrinterStatus() {
        try {
            const url = `${this.baseUrl}/printer/objects/query?print_stats&toolhead&extruder&heater_bed&display_status&virtual_sdcard`;
            const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
            if (!response.ok) throw new Error('Failed to fetch status');
            return await response.json();
        } catch (error) {
            console.error('Moonraker API Error:', error);
            throw error;
        }
    }

    async fetchFileMetadata(filename) {
        try {
            const url = `${this.baseUrl}/server/files/metadata?filename=${encodeURIComponent(filename)}`;
            const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            return null;
        }
    }

    getSnapshotUrl(url) {
        if (!url) return '';
        // If it's a stream URL, we might need to append &action=snapshot or similar 
        // depending on the webcam server (MJPEG-Streamer, etc.)
        return url;
    }
}
