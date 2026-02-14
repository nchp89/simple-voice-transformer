// Evil Robot Effect
// Uses bit crushing, ring modulation, and bandpass filtering

class RobotEffect extends BaseEffect {
    constructor(audioContext) {
        super(audioContext);

        // Create bit crusher
        this.bitCrusher = audioContext.createWaveShaper();
        this.bitCrusher.curve = createBitCrusherCurve(4);
        this.bitCrusher.oversample = 'none';

        // Create ring modulator (oscillator for amplitude modulation)
        this.ringModOsc = audioContext.createOscillator();
        this.ringModOsc.type = 'square';
        this.ringModOsc.frequency.value = 15; // Hz

        this.ringModGain = audioContext.createGain();
        this.ringModGain.gain.value = 0.7;

        // Bandpass filter to make it sound "tinny"
        this.bandpass = audioContext.createBiquadFilter();
        this.bandpass.type = 'bandpass';
        this.bandpass.frequency.value = 1500;
        this.bandpass.Q.value = 2;

        // Additional distortion
        this.distortion = audioContext.createWaveShaper();
        this.distortion.curve = createDistortionCurve(30);

        // Low pass to smooth harsh edges
        this.lowpass = audioContext.createBiquadFilter();
        this.lowpass.type = 'lowpass';
        this.lowpass.frequency.value = 3000;

        // Output gain for volume normalization
        this.outputGain = audioContext.createGain();
        this.outputGain.gain.value = 0.5;

        // Connect audio graph
        this.input.connect(this.bitCrusher);
        this.bitCrusher.connect(this.bandpass);
        this.bandpass.connect(this.ringModGain);
        this.ringModGain.connect(this.distortion);
        this.distortion.connect(this.lowpass);
        this.lowpass.connect(this.outputGain);
        this.outputGain.connect(this.output);

        // Connect ring modulator
        this.ringModOsc.connect(this.ringModGain.gain);
    }

    start() {
        super.start();
        this.ringModOsc.start(this.audioContext.currentTime);
    }

    stop() {
        super.stop();
        if (this.isActive) {
            try {
                this.ringModOsc.stop();
            } catch (e) {
                // Oscillator might already be stopped
            }
        }
    }

    disconnect() {
        this.stop();
        super.disconnect();
    }
}
