/**
 * settings.js
 * Controller for the settings page
 */

import { Storage } from '../modules/storage.js';
import { UI } from '../modules/ui_utils.js';

document.addEventListener('DOMContentLoaded', async () => {
    const printerIpInput = document.getElementById('printerIp');
    const showWebcamToggle = document.getElementById('showWebcam');
    const useDefaultWebcamUrlToggle = document.getElementById('useDefaultWebcamUrl');
    const webcamUrlInput = document.getElementById('webcamUrl');
    const darkThemeToggle = document.getElementById('darkTheme');
    const webcamConfig = document.getElementById('webcamConfig');
    const statusMsg = document.getElementById('statusMsg');
    const saveBtn = document.getElementById('saveBtn');

    // Load existing settings
    const settings = await Storage.getSettings();

    printerIpInput.value = settings.printerIp;
    showWebcamToggle.checked = settings.showWebcam;
    useDefaultWebcamUrlToggle.checked = settings.useDefaultWebcamUrl;
    webcamUrlInput.value = settings.webcamUrl;
    webcamUrlInput.disabled = settings.useDefaultWebcamUrl;
    darkThemeToggle.checked = settings.darkTheme;

    const webcamModeRadio = document.querySelector(`input[name="webcamMode"][value="${settings.webcamMode}"]`);
    if (webcamModeRadio) webcamModeRadio.checked = true;

    // Initial UI state
    UI.applyTheme(settings.darkTheme);
    if (!settings.showWebcam) webcamConfig.classList.add('hidden');

    // Event Listeners
    showWebcamToggle.addEventListener('change', () => {
        webcamConfig.classList.toggle('hidden', !showWebcamToggle.checked);
    });

    useDefaultWebcamUrlToggle.addEventListener('change', () => {
        webcamUrlInput.disabled = useDefaultWebcamUrlToggle.checked;
    });

    darkThemeToggle.addEventListener('change', () => {
        UI.applyTheme(darkThemeToggle.checked);
    });

    saveBtn.addEventListener('click', async () => {
        const newSettings = {
            printerIp: printerIpInput.value.trim(),
            showWebcam: showWebcamToggle.checked,
            useDefaultWebcamUrl: useDefaultWebcamUrlToggle.checked,
            webcamUrl: webcamUrlInput.value.trim(),
            webcamMode: document.querySelector('input[name="webcamMode"]:checked').value,
            darkTheme: darkThemeToggle.checked
        };

        await Storage.saveSettings(newSettings);

        // Show feedback
        statusMsg.style.opacity = '1';
        setTimeout(() => {
            statusMsg.style.opacity = '0';
        }, 2000);
    });
});
