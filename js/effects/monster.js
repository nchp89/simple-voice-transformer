// Deep Monster Effect
// Uses pitch shifting down, low-pass filtering, and reverb

class MonsterEffect extends BaseEffect {
    constructor(audioContext) {
        super(audioContext);

        // Pitch shifter (shift down by ~0.6x)
        this.pitchShifter = new SimplePitchShifter(audioContext, 0.6);

        // Low-pass filter to make it deep and ominous
        this.lowpass = audioContext.createBiquadFilter();
        this.lowpass.type = 'lowpass';
        this.lowpass.frequency.value = 400;
        this.lowpass.Q.value = 1;

        // Bass boost
        this.bassBoost = audioContext.createBiquadFilter();
        this.bassBoost.type = 'lowshelf';
        this.bassBoost.frequency.value = 200;
        this.bassBoost.gain.value = 8; // dB boost

        // Reverb for atmospheric effect
        this.reverb = audioContext.createConvolver();
        this.reverb.buffer = createReverbImpulseResponse(audioContext, 2.5, 3);

        // Dry/wet mix for reverb
        this.dryGain = audioContext.createGain();
        this.wetGain = audioContext.createGain();
        this.dryGain.gain.value = 0.6;
        this.wetGain.gain.value = 0.4;

        this.reverbInput = audioContext.createGain();
        this.reverbOutput = audioContext.createGain();

        // Output gain for volume normalization
        this.outputGain = audioContext.createGain();
        this.outputGain.gain.value = 0.6;

        // Connect audio graph
        this.input.connect(this.pitchShifter.input);
        this.pitchShifter.output.connect(this.lowpass);
        this.lowpass.connect(this.bassBoost);
        this.bassBoost.connect(this.reverbInput);

        // Split for dry/wet
        this.reverbInput.connect(this.dryGain);
        this.reverbInput.connect(this.reverb);
        this.reverb.connect(this.wetGain);

        this.dryGain.connect(this.reverbOutput);
        this.wetGain.connect(this.reverbOutput);
        this.reverbOutput.connect(this.outputGain);
        this.outputGain.connect(this.output);
    }

    start() {
        super.start();
    }

    stop() {
        super.stop();
        this.pitchShifter.disconnect();
    }

    disconnect() {
        this.stop();
        super.disconnect();
    }
}
