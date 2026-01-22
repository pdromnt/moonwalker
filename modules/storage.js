/**
 * storage.js
 * Handles extension settings persistence using chrome.storage.local
 */

const DEFAULT_SETTINGS = {
  printerIp: '',
  showWebcam: false,
  webcamUrl: '',
  webcamMode: 'snapshot', // 'snapshot' or 'stream'
  useDefaultWebcamUrl: true,
  darkTheme: false
};

export const Storage = {
  async getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(DEFAULT_SETTINGS, (settings) => {
        resolve(settings);
      });
    });
  },

  async saveSettings(settings) {
    return new Promise((resolve) => {
      chrome.storage.local.set(settings, () => {
        resolve();
      });
    });
  },

  // Helper to get a single setting
  async get(key) {
    const settings = await this.getSettings();
    return settings[key];
  }
};
