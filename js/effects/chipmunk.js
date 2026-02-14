// Chipmunk Effect
// Uses aggressive pitch shifting, ring modulation, and filtering for squeaky effect

class ChipmunkEffect extends BaseEffect {
    constructor(audioContext) {
        super(audioContext);

        // More aggressive pitch shifter
        this.pitchShifter = new SimplePitchShifter(audioContext, 2.0);

        // Ring modulator for high-frequency character
        this.ringModOsc = audioContext.createOscillator();
        this.ringModOsc.type = 'sine';
        this.ringModOsc.frequency.value = 800; // High frequency modulation

        this.ringModGain = audioContext.createGain();
        this.ringModGain.gain.value = 0.5;

        // High-pass filter to remove low frequencies
        this.highpass = audioContext.createBiquadFilter();
        this.highpass.type = 'highpass';
        this.highpass.frequency.value = 300;
        this.highpass.Q.value = 1;

        // Strong resonance for squeaky character
        this.resonance1 = audioContext.createBiquadFilter();
        this.resonance1.type = 'peaking';
        this.resonance1.frequency.value = 2500;
        this.resonance1.Q.value = 5;
        this.resonance1.gain.value = 10; // Strong boost

        this.resonance2 = audioContext.createBiquadFilter();
        this.resonance2.type = 'peaking';
        this.resonance2.frequency.value = 4000;
        this.resonance2.Q.value = 3;
        this.resonance2.gain.value = 8;

        // Output gain for volume normalization
        this.outputGain = audioContext.createGain();
        this.outputGain.gain.value = 0.4; // Normalize volume

        // Connect ring modulator
        this.ringModOsc.connect(this.ringModGain.gain);

        // Connect audio graph
        this.input.connect(this.pitchShifter.input);
        this.pitchShifter.output.connect(this.ringModGain);
        this.ringModGain.connect(this.highpass);
        this.highpass.connect(this.resonance1);
        this.resonance1.connect(this.resonance2);
        this.resonance2.connect(this.outputGain);
        this.outputGain.connect(this.output);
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
                this.pitchShifter.disconnect();
            } catch (e) {
                // Already stopped
            }
        }
    }

    disconnect() {
        this.stop();
        super.disconnect();
    }
}
