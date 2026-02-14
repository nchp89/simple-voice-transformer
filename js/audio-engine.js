// Audio Engine - Core audio processing and routing
class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.microphone = null;
        this.microphoneSource = null;
        this.inputGain = null;
        this.outputGain = null;
        this.analyser = null;
        this.currentEffect = null;
        this.currentEffectName = 'none';
        this.isRunning = false;

        // Effect instances will be stored here
        this.effects = {
            none: null,
            alien: null,
            robot: null,
            chipmunk: null,
            monster: null,
            telephone: null
        };
    }

    async initialize() {
        try {
            // Create AudioContext with optimal settings
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
                latencyHint: 'interactive',
                sampleRate: 48000
            });

            console.log('AudioContext created:', {
                sampleRate: this.audioContext.sampleRate,
                state: this.audioContext.state
            });

            // Request microphone access with better constraints for AirPods
            this.microphone = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: true,  // Enable AGC for Bluetooth devices
                    sampleRate: { ideal: 48000 },
                    channelCount: { ideal: 1 },
                    latency: { ideal: 0.01 }
                }
            });

            // Log the audio track info
            const audioTrack = this.microphone.getAudioTracks()[0];
            const settings = audioTrack.getSettings();
            console.log('Microphone connected:', {
                label: audioTrack.label,
                sampleRate: settings.sampleRate,
                channelCount: settings.channelCount,
                deviceId: settings.deviceId
            });

            // Create audio nodes
            this.microphoneSource = this.audioContext.createMediaStreamSource(this.microphone);
            this.inputGain = this.audioContext.createGain();
            this.outputGain = this.audioContext.createGain();
            this.analyser = this.audioContext.createAnalyser();

            // Configure analyser for better visualization
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.75;
            this.analyser.minDecibels = -90;
            this.analyser.maxDecibels = -10;

            // Set initial gain values - higher for AirPods
            this.inputGain.gain.value = 2.5;  // Boost input for Bluetooth mics
            this.outputGain.gain.value = 0.8;

            // Initialize effects
            this.initializeEffects();

            // Connect basic audio graph (passthrough by default)
            this.connectAudioGraph();

            // Resume context if suspended (Safari requirement)
            if (this.audioContext.state === 'suspended') {
                await this.audioContext.resume();
            }

            this.isRunning = true;
            console.log('Audio engine initialized successfully');
            return true;
        } catch (error) {
            console.error('Failed to initialize audio:', error);
            throw error;
        }
    }

    initializeEffects() {
        // Initialize all effect instances
        if (typeof AlienEffect !== 'undefined') {
            this.effects.alien = new AlienEffect(this.audioContext);
        }
        if (typeof RobotEffect !== 'undefined') {
            this.effects.robot = new RobotEffect(this.audioContext);
        }
        if (typeof ChipmunkEffect !== 'undefined') {
            this.effects.chipmunk = new ChipmunkEffect(this.audioContext);
        }
        if (typeof MonsterEffect !== 'undefined') {
            this.effects.monster = new MonsterEffect(this.audioContext);
        }
        if (typeof TelephoneEffect !== 'undefined') {
            this.effects.telephone = new TelephoneEffect(this.audioContext);
        }
    }

    connectAudioGraph() {
        // Disconnect everything first
        this.disconnectCurrentEffect();

        // Basic chain: mic → inputGain → effect → outputGain → analyser → speakers
        this.microphoneSource.connect(this.inputGain);

        if (this.currentEffect && this.currentEffectName !== 'none') {
            // Connect through effect
            this.inputGain.connect(this.currentEffect.input);
            this.currentEffect.output.connect(this.outputGain);
        } else {
            // Direct passthrough (no effect)
            this.inputGain.connect(this.outputGain);
        }

        // Connect to analyser and destination
        this.outputGain.connect(this.analyser);
        this.analyser.connect(this.audioContext.destination);
    }

    disconnectCurrentEffect() {
        try {
            // Disconnect all nodes safely
            if (this.currentEffect && this.currentEffectName !== 'none') {
                this.currentEffect.disconnect();
            }

            if (this.inputGain) {
                this.inputGain.disconnect();
            }

            if (this.outputGain) {
                this.outputGain.disconnect();
            }

            if (this.analyser) {
                this.analyser.disconnect();
            }
        } catch (e) {
            // Ignore disconnect errors
        }
    }

    switchEffect(effectName) {
        if (!this.isRunning) return;

        // Stop current effect
        if (this.currentEffect && this.currentEffect.stop) {
            this.currentEffect.stop();
        }

        // Get new effect
        this.currentEffectName = effectName;
        this.currentEffect = this.effects[effectName];

        // Adjust main output gain for volume normalization
        // "None" effect is direct passthrough, so reduce volume to match effects
        if (effectName === 'none') {
            this.outputGain.gain.value = 0.3;
        } else {
            this.outputGain.gain.value = 0.8;
        }

        // Reconnect audio graph with new effect
        this.connectAudioGraph();

        // Start new effect
        if (this.currentEffect && this.currentEffect.start) {
            this.currentEffect.start();
        }

        console.log(`Switched to effect: ${effectName}`);
    }

    setInputVolume(value) {
        if (this.inputGain) {
            this.inputGain.gain.value = value;
        }
    }

    setOutputVolume(value) {
        if (this.outputGain) {
            this.outputGain.gain.value = value;
        }
    }

    getAnalyser() {
        return this.analyser;
    }

    stop() {
        if (!this.isRunning) return;

        // Stop current effect
        if (this.currentEffect && this.currentEffect.stop) {
            this.currentEffect.stop();
        }

        // Disconnect all
        this.disconnectCurrentEffect();

        // Stop microphone
        if (this.microphone) {
            this.microphone.getTracks().forEach(track => track.stop());
        }

        // Close audio context
        if (this.audioContext) {
            this.audioContext.close();
        }

        this.isRunning = false;
        console.log('Audio engine stopped');
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}
