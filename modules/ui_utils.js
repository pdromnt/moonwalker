/**
 * ui_utils.js
 * Shared UI helpers
 */

export const UI = {
    applyTheme(isDark) {
        document.body.setAttribute('data-theme', isDark ? 'dark' : 'light');
    },

    show(elementId) {
        const el = document.getElementById(elementId);
        if (el) el.classList.remove('hidden');
    },

    hide(elementId) {
        const el = document.getElementById(elementId);
        if (el) el.classList.add('hidden');
    },

    setText(elementId, text) {
        const el = document.getElementById(elementId);
        if (el) el.textContent = text;
    },

    setProgress(elementId, percent) {
        const el = document.getElementById(elementId);
        if (el) el.style.width = `${percent}%`;
    },

    formatTime(seconds) {
        if (!seconds || seconds < 0 || !isFinite(seconds)) return '--:--:--';
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
    }
};
