/**
 * popup.js
 * Controller for the main extension popup
 */

import { Storage } from '../modules/storage.js';
import { MoonrakerAPI } from '../modules/api.js';
import { UI } from '../modules/ui_utils.js';

let api = null;
let updateInterval = null;
let currentFilename = null;
let currentMetadata = null;

document.addEventListener('DOMContentLoaded', async () => {
    const settings = await Storage.getSettings();
    UI.applyTheme(settings.darkTheme);

    const settingsBtn = document.getElementById('settingsBtn');
    const goToSettingsBtn = document.getElementById('goToSettingsBtn');
    const refreshBtn = document.getElementById('refreshBtn');

    if (settingsBtn) settingsBtn.addEventListener('click', () => chrome.runtime.openOptionsPage());
    if (goToSettingsBtn) goToSettingsBtn.addEventListener('click', () => chrome.runtime.openOptionsPage());

    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            if (api) updateUI(settings);
        });
    }

    if (!settings.printerIp) {
        showError('Please configure your printer address in settings.');
        return;
    }

    api = new MoonrakerAPI(settings.printerIp);
    initConnection(settings);
});

async function initConnection(settings) {
    try {
        UI.show('loadingState');
        UI.hide('printerState');
        UI.hide('errorState');

        await api.fetchPrinterInfo();
        await updateUI(settings);

        updateInterval = setInterval(() => updateUI(settings), 2000);

        UI.hide('loadingState');
        UI.show('printerState');
    } catch (err) {
        UI.hide('loadingState');
        showError(`Could not connect to printer at ${settings.printerIp}. Check your settings.`);
    }
}

async function updateUI(settings) {
    try {
        const data = await api.fetchPrinterStatus();
        const result = data.result.status;

        // Printer Status
        const stats = result.print_stats;
        UI.setText('printerStatus', stats.state.charAt(0).toUpperCase() + stats.state.slice(1));

        // Tool & Bed Temps
        const tool = result.extruder;
        const bed = result.heater_bed;
        UI.setText('toolTemp', `${tool.temperature.toFixed(1)}°C / ${tool.target.toFixed(1)}°C`);
        UI.setText('bedTemp', `${bed.temperature.toFixed(1)}°C / ${bed.target.toFixed(1)}°C`);

        // Progress & Time Estimation
        if (stats.state === 'printing' || stats.state === 'paused') {
            UI.show('printProgress');
            const progRatio = result.display_status.progress;
            const progress = (progRatio * 100).toFixed(1);
            UI.setProgress('progressFill', progress);
            UI.setText('progressPercent', `${progress}%`);

            // Fetch metadata if filename changes
            if (stats.filename && stats.filename !== currentFilename) {
                currentFilename = stats.filename;
                const meta = await api.fetchFileMetadata(currentFilename);
                currentMetadata = meta ? meta.result : null;
            }

            // Calculation Logic
            let remainingText = '--:--:-- remaining';
            if (currentMetadata && currentMetadata.estimated_time) {
                const remaining = Math.max(0, currentMetadata.estimated_time - stats.print_duration);
                remainingText = `${UI.formatTime(remaining)} remaining`;
            } else if (progRatio > 0 && stats.print_duration > 0) {
                const remainingSeconds = (stats.print_duration / progRatio) - stats.print_duration;
                remainingText = `${UI.formatTime(remainingSeconds)} remaining`;
            }
            UI.setText('timeRemaining', remainingText);
            UI.setText('printerName', stats.filename || 'Printing...');
        } else {
            currentFilename = null;
            currentMetadata = null;
            UI.hide('printProgress');
            UI.setText('printerName', 'Printer Ready');
        }

        // Webcam Panel
        const showWebcam = settings.showWebcam;
        let webcamBaseUrl = settings.useDefaultWebcamUrl
            ? `${api.baseUrl}/webcam/`
            : settings.webcamUrl;

        if (showWebcam && webcamBaseUrl) {
            UI.show('webcamPanel');
            const webcamImg = document.getElementById('webcamImg');
            let finalUrl = webcamBaseUrl;
            const actionParam = settings.webcamMode === 'snapshot' ? 'action=snapshot' : 'action=stream';
            finalUrl += (finalUrl.includes('?') ? '&' : '?') + actionParam;

            if (settings.webcamMode === 'snapshot') {
                finalUrl += `&_t=${Date.now()}`;
                webcamImg.src = finalUrl;
            } else if (webcamImg.src !== finalUrl) {
                webcamImg.src = finalUrl;
            }
        } else {
            UI.hide('webcamPanel');
        }

    } catch (err) {
        console.error('Update failed:', err);
    }
}

function showError(msg) {
    UI.setText('errorText', msg);
    UI.show('errorState');
    UI.hide('loadingState');
    UI.hide('printerState');
}

window.addEventListener('unload', () => {
    if (updateInterval) clearInterval(updateInterval);
});
