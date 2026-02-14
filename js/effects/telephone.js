// Telephone/Vintage Radio Effect
// Uses aggressive bandpass filtering and distortion

class TelephoneEffect extends BaseEffect {
    constructor(audioContext) {
        super(audioContext);

        // High-pass filter (remove low frequencies)
        this.highpass = audioContext.createBiquadFilter();
        this.highpass.type = 'highpass';
        this.highpass.frequency.value = 300;
        this.highpass.Q.value = 1;

        // Low-pass filter (remove high frequencies)
        this.lowpass = audioContext.createBiquadFilter();
        this.lowpass.type = 'lowpass';
        this.lowpass.frequency.value = 3400;
        this.lowpass.Q.value = 1;

        // Bandpass for characteristic "tinny" sound
        this.bandpass = audioContext.createBiquadFilter();
        this.bandpass.type = 'bandpass';
        this.bandpass.frequency.value = 1800;
        this.bandpass.Q.value = 3;

        // Mild distortion for crackle
        this.distortion = audioContext.createWaveShaper();
        this.distortion.curve = createDistortionCurve(20);

        // Compression effect using wave shaper
        this.compressor = audioContext.createWaveShaper();
        this.compressor.curve = this.createCompressionCurve();

        // Output gain for volume normalization
        this.outputGain = audioContext.createGain();
        this.outputGain.gain.value = 0.5;

        // Connect audio graph
        this.input.connect(this.highpass);
        this.highpass.connect(this.lowpass);
        this.lowpass.connect(this.bandpass);
        this.bandpass.connect(this.distortion);
        this.distortion.connect(this.compressor);
        this.compressor.connect(this.outputGain);
        this.outputGain.connect(this.output);
    }

    createCompressionCurve() {
        const samples = 1024;
        const curve = new Float32Array(samples);

        for (let i = 0; i < samples; i++) {
            const x = (i / samples) * 2 - 1;
            // Soft compression
            curve[i] = Math.sign(x) * Math.tanh(Math.abs(x) * 2) * 0.8;
        }

        return curve;
    }

    start() {
        super.start();
    }

    stop() {
        super.stop();
    }
}
