// Utility functions for audio effects

// Create a bit crusher wave shaper curve
function createBitCrusherCurve(bits = 4) {
    const samples = 65536;
    const curve = new Float32Array(samples);
    const step = Math.pow(0.5, bits);

    for (let i = 0; i < samples; i++) {
        const x = (i / samples) * 2 - 1;
        curve[i] = step * Math.floor(x / step + 0.5);
    }

    return curve;
}

// Create a distortion curve
function createDistortionCurve(amount = 50) {
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;

    for (let i = 0; i < samples; i++) {
        const x = (i * 2 / samples) - 1;
        curve[i] = (3 + amount) * x * 20 * deg / (Math.PI + amount * Math.abs(x));
    }

    return curve;
}

// Create a simple reverb impulse response
function createReverbImpulseResponse(audioContext, duration = 2, decay = 2) {
    const sampleRate = audioContext.sampleRate;
    const length = sampleRate * duration;
    const impulse = audioContext.createBuffer(2, length, sampleRate);
    const left = impulse.getChannelData(0);
    const right = impulse.getChannelData(1);

    for (let i = 0; i < length; i++) {
        const n = length - i;
        left[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
        right[i] = (Math.random() * 2 - 1) * Math.pow(n / length, decay);
    }

    return impulse;
}

// Simple pitch shifter using delay-based approach
// Note: This is a basic implementation. For better quality, use a library like Tone.js
class SimplePitchShifter {
    constructor(audioContext, pitchShift = 1.0) {
        this.audioContext = audioContext;
        this.pitchShift = pitchShift;

        // Create nodes
        this.input = audioContext.createGain();
        this.output = audioContext.createGain();

        // Using multiple delays for pseudo-pitch shifting
        this.delay1 = audioContext.createDelay();
        this.delay2 = audioContext.createDelay();

        this.delay1.delayTime.value = 0.02;
        this.delay2.delayTime.value = 0.02;

        // Oscillators for modulating delay time (creates pitch effect)
        this.lfo1 = audioContext.createOscillator();
        this.lfo2 = audioContext.createOscillator();

        this.lfo1Gain = audioContext.createGain();
        this.lfo2Gain = audioContext.createGain();

        // Set LFO parameters based on pitch shift
        const rate = 5 * (2 - pitchShift);
        this.lfo1.frequency.value = rate;
        this.lfo2.frequency.value = rate;

        this.lfo1Gain.gain.value = 0.005 * Math.abs(1 - pitchShift);
        this.lfo2Gain.gain.value = 0.005 * Math.abs(1 - pitchShift);

        // Connect LFOs
        this.lfo1.connect(this.lfo1Gain);
        this.lfo2.connect(this.lfo2Gain);
        this.lfo1Gain.connect(this.delay1.delayTime);
        this.lfo2Gain.connect(this.delay2.delayTime);

        // Mix wet/dry
        this.wetGain = audioContext.createGain();
        this.dryGain = audioContext.createGain();

        this.wetGain.gain.value = 0.7;
        this.dryGain.gain.value = 0.3;

        // Connect audio path
        this.input.connect(this.delay1);
        this.input.connect(this.delay2);
        this.input.connect(this.dryGain);

        this.delay1.connect(this.wetGain);
        this.delay2.connect(this.wetGain);

        this.wetGain.connect(this.output);
        this.dryGain.connect(this.output);

        // Start LFOs
        this.lfo1.start();
        this.lfo2.start();
    }

    disconnect() {
        this.lfo1.stop();
        this.lfo2.stop();
    }
}

// Base effect class for consistency
class BaseEffect {
    constructor(audioContext) {
        this.audioContext = audioContext;
        this.input = audioContext.createGain();
        this.output = audioContext.createGain();
        this.isActive = false;
    }

    connect(destination) {
        this.output.connect(destination);
    }

    disconnect() {
        // Override in subclasses to clean up oscillators, etc.
    }

    start() {
        this.isActive = true;
    }

    stop() {
        this.isActive = false;
    }
}
