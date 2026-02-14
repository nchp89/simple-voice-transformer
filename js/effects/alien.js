// Alien Effect
// Uses ring modulation, pitch shifting, resonant filters, and reverb

class AlienEffect extends BaseEffect {
    constructor(audioContext) {
        super(audioContext);

        // Pitch shifter (shift up slightly)
        this.pitchShifter = new SimplePitchShifter(audioContext, 1.3);

        // Ring modulator oscillator
        this.ringModOsc = audioContext.createOscillator();
        this.ringModOsc.type = 'sine';
        this.ringModOsc.frequency.value = 40; // Hz

        // LFO to modulate ring mod frequency (makes it more alien)
        this.lfo = audioContext.createOscillator();
        this.lfo.type = 'sine';
        this.lfo.frequency.value = 0.5; // Hz

        this.lfoGain = audioContext.createGain();
        this.lfoGain.gain.value = 20; // Modulation depth

        // Ring modulation gain
        this.ringModGain = audioContext.createGain();
        this.ringModGain.gain.value = 0.5;

        // Resonant bandpass for "alien" character
        this.resonance1 = audioContext.createBiquadFilter();
        this.resonance1.type = 'bandpass';
        this.resonance1.frequency.value = 800;
        this.resonance1.Q.value = 5;

        this.resonance2 = audioContext.createBiquadFilter();
        this.resonance2.type = 'bandpass';
        this.resonance2.frequency.value = 1600;
        this.resonance2.Q.value = 5;

        // Reverb for spaceship/echo effect
        this.reverb = audioContext.createConvolver();
        this.reverb.buffer = createReverbImpulseResponse(audioContext, 1.5, 2);

        // Dry/wet mix
        this.dryGain = audioContext.createGain();
        this.wetGain = audioContext.createGain();
        this.dryGain.gain.value = 0.5;
        this.wetGain.gain.value = 0.5;

        this.mixNode = audioContext.createGain();

        // Output gain for volume normalization (boost for alien)
        this.outputGain = audioContext.createGain();
        this.outputGain.gain.value = 1.2;

        // Connect LFO to ring mod frequency
        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.ringModOsc.frequency);

        // Connect ring modulator
        this.ringModOsc.connect(this.ringModGain.gain);

        // Connect audio graph
        this.input.connect(this.pitchShifter.input);
        this.pitchShifter.output.connect(this.ringModGain);
        this.ringModGain.connect(this.resonance1);
        this.resonance1.connect(this.resonance2);

        // Split for reverb
        this.resonance2.connect(this.dryGain);
        this.resonance2.connect(this.reverb);
        this.reverb.connect(this.wetGain);

        this.dryGain.connect(this.mixNode);
        this.wetGain.connect(this.mixNode);
        this.mixNode.connect(this.outputGain);
        this.outputGain.connect(this.output);
    }

    start() {
        super.start();
        this.ringModOsc.start(this.audioContext.currentTime);
        this.lfo.start(this.audioContext.currentTime);
    }

    stop() {
        super.stop();
        if (this.isActive) {
            try {
                this.ringModOsc.stop();
                this.lfo.stop();
                this.pitchShifter.disconnect();
            } catch (e) {
                // Oscillators might already be stopped
            }
        }
    }

    disconnect() {
        this.stop();
        super.disconnect();
    }
}
