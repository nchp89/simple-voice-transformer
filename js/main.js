// Main application entry point
let audioEngine = null;
let visualizer = null;

// DOM elements
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const statusDiv = document.getElementById('status');
const effectButtons = document.querySelectorAll('.effect-btn');
const inputVolumeSlider = document.getElementById('input-volume');
const outputVolumeSlider = document.getElementById('output-volume');
const inputVolumeValue = document.getElementById('input-volume-value');
const outputVolumeValue = document.getElementById('output-volume-value');
const canvas = document.getElementById('visualizer');

// Initialize the app
function initialize() {
    console.log('Voice Transformer initialized');

    // Set up event listeners
    startBtn.addEventListener('click', startApp);
    stopBtn.addEventListener('click', stopApp);

    // Effect button listeners
    effectButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const effect = btn.dataset.effect;
            switchEffect(effect);
        });
    });

    // Volume control listeners
    inputVolumeSlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        if (audioEngine) {
            audioEngine.setInputVolume(value);
        }
        inputVolumeValue.textContent = Math.round(value * 100) + '%';
    });

    outputVolumeSlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        if (audioEngine) {
            audioEngine.setOutputVolume(value);
        }
        outputVolumeValue.textContent = Math.round(value * 100) + '%';
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key >= '0' && e.key <= '5') {
            const effects = ['none', 'alien', 'robot', 'chipmunk', 'monster', 'telephone'];
            const index = parseInt(e.key);
            if (index < effects.length && audioEngine && audioEngine.isRunning) {
                switchEffect(effects[index]);
            }
        }
    });
}

async function startApp() {
    try {
        updateStatus('Requesting microphone access...');
        startBtn.disabled = true;

        // Create audio engine
        audioEngine = new AudioEngine();
        await audioEngine.initialize();

        // Create visualizer
        visualizer = new Visualizer(canvas, audioEngine.getAnalyser());
        visualizer.start();

        // Start audio level monitoring for debugging
        startAudioLevelMonitoring();

        // Update UI
        startBtn.disabled = true;
        stopBtn.disabled = false;
        updateStatus('Running! Speak into your microphone');

        // Enable effect buttons
        effectButtons.forEach(btn => btn.disabled = false);

        console.log('App started successfully');
        console.log('🎤 Speak into your AirPods microphone to test');
    } catch (error) {
        console.error('Failed to start app:', error);

        let errorMessage = 'Failed to start: ';
        if (error.name === 'NotAllowedError') {
            errorMessage += 'Microphone permission denied';
        } else if (error.name === 'NotFoundError') {
            errorMessage += 'No microphone found';
        } else {
            errorMessage += error.message;
        }

        updateStatus(errorMessage);
        startBtn.disabled = false;
    }
}

// Monitor audio levels for debugging
let audioMonitorInterval = null;
function startAudioLevelMonitoring() {
    if (audioMonitorInterval) {
        clearInterval(audioMonitorInterval);
    }

    const analyser = audioEngine.getAnalyser();
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    audioMonitorInterval = setInterval(() => {
        analyser.getByteFrequencyData(dataArray);

        // Calculate average level
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        const percentage = Math.round((average / 255) * 100);

        // Show in status if there's significant audio
        if (percentage > 5) {
            updateStatus(`🎤 Audio detected! Level: ${percentage}% - Active: ${audioEngine.currentEffectName}`);
        }
    }, 500);
}

function stopAudioLevelMonitoring() {
    if (audioMonitorInterval) {
        clearInterval(audioMonitorInterval);
        audioMonitorInterval = null;
    }
}

function stopApp() {
    // Stop audio level monitoring
    stopAudioLevelMonitoring();

    if (audioEngine) {
        audioEngine.stop();
        audioEngine = null;
    }

    if (visualizer) {
        visualizer.stop();
        visualizer = null;
    }

    // Update UI
    startBtn.disabled = false;
    stopBtn.disabled = true;
    updateStatus('Stopped. Click "Start" to begin');

    // Disable effect buttons
    effectButtons.forEach(btn => btn.disabled = true);

    // Reset to "none" effect
    switchEffect('none', true);

    console.log('App stopped');
}

function switchEffect(effectName, skipAudioEngine = false) {
    // Update audio engine
    if (audioEngine && audioEngine.isRunning && !skipAudioEngine) {
        audioEngine.switchEffect(effectName);
    }

    // Update UI - remove active class from all buttons
    effectButtons.forEach(btn => {
        btn.classList.remove('active');
    });

    // Add active class to selected button
    const selectedBtn = document.querySelector(`[data-effect="${effectName}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('active');
    }

    // Update status
    const effectNames = {
        'none': 'No effect',
        'alien': 'Alien effect',
        'robot': 'Evil Robot effect',
        'chipmunk': 'Chipmunk effect',
        'monster': 'Deep Monster effect',
        'telephone': 'Telephone effect'
    };

    if (audioEngine && audioEngine.isRunning) {
        updateStatus(`Active: ${effectNames[effectName] || effectName}`);
    }
}

function updateStatus(message) {
    statusDiv.textContent = message;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}
