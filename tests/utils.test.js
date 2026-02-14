const fs = require('fs');
const path = require('path');

// Load utils source file
const utilsCode = fs.readFileSync(path.join(__dirname, '../js/utils.js'), 'utf8');

// Execute and expose classes globally
Function('global', utilsCode + `
  global.createBitCrusherCurve = createBitCrusherCurve;
  global.createDistortionCurve = createDistortionCurve;
  global.createReverbImpulseResponse = createReverbImpulseResponse;
  global.SimplePitchShifter = SimplePitchShifter;
  global.BaseEffect = BaseEffect;
`)(global);

describe('Utility Functions', () => {
  describe('createBitCrusherCurve', () => {
    test('should create a Float32Array', () => {
      const curve = createBitCrusherCurve(4);
      expect(curve).toBeInstanceOf(Float32Array);
    });

    test('should create curve with correct length', () => {
      const curve = createBitCrusherCurve(4);
      expect(curve.length).toBe(65536);
    });

    test('should create different curves for different bit depths', () => {
      const curve4 = createBitCrusherCurve(4);
      const curve8 = createBitCrusherCurve(8);

      // Check that curves are different
      let different = false;
      for (let i = 0; i < 100; i++) {
        if (curve4[i] !== curve8[i]) {
          different = true;
          break;
        }
      }
      expect(different).toBe(true);
    });

    test('should create values within range', () => {
      const curve = createBitCrusherCurve(4);

      for (let i = 0; i < curve.length; i++) {
        expect(curve[i]).toBeGreaterThanOrEqual(-1);
        expect(curve[i]).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('createDistortionCurve', () => {
    test('should create a Float32Array', () => {
      const curve = createDistortionCurve(50);
      expect(curve).toBeInstanceOf(Float32Array);
    });

    test('should create curve with correct length', () => {
      const curve = createDistortionCurve(50);
      expect(curve.length).toBe(44100);
    });

    test('should create different curves for different amounts', () => {
      const curve20 = createDistortionCurve(20);
      const curve100 = createDistortionCurve(100);

      // Check that curves are different
      expect(curve20[1000]).not.toBe(curve100[1000]);
    });
  });

  describe('createReverbImpulseResponse', () => {
    let mockAudioContext;

    beforeEach(() => {
      mockAudioContext = new AudioContext();
    });

    test('should create an AudioBuffer', () => {
      const buffer = createReverbImpulseResponse(mockAudioContext, 2, 2);
      expect(buffer).toBeDefined();
      expect(buffer.numberOfChannels).toBe(2);
    });

    test('should create buffer with correct duration', () => {
      const duration = 2;
      const buffer = createReverbImpulseResponse(mockAudioContext, duration, 2);
      const expectedLength = mockAudioContext.sampleRate * duration;
      expect(buffer.length).toBe(expectedLength);
    });

    test('should create buffer with correct sample rate', () => {
      const buffer = createReverbImpulseResponse(mockAudioContext, 2, 2);
      expect(buffer.sampleRate).toBe(mockAudioContext.sampleRate);
    });

    test('should create stereo buffer', () => {
      const buffer = createReverbImpulseResponse(mockAudioContext, 2, 2);
      expect(buffer.numberOfChannels).toBe(2);
    });

    test('should fill buffer with random decay data', () => {
      const buffer = createReverbImpulseResponse(mockAudioContext, 1, 2);
      const leftChannel = buffer.getChannelData(0);
      const rightChannel = buffer.getChannelData(1);

      // Check that channels have data
      let hasNonZeroLeft = false;
      let hasNonZeroRight = false;

      for (let i = 0; i < 100; i++) {
        if (leftChannel[i] !== 0) hasNonZeroLeft = true;
        if (rightChannel[i] !== 0) hasNonZeroRight = true;
      }

      expect(hasNonZeroLeft).toBe(true);
      expect(hasNonZeroRight).toBe(true);
    });
  });

  describe('SimplePitchShifter', () => {
    let mockAudioContext;
    let pitchShifter;

    beforeEach(() => {
      mockAudioContext = new AudioContext();
    });

    afterEach(() => {
      if (pitchShifter) {
        pitchShifter.disconnect();
      }
    });

    test('should create pitch shifter with default pitch', () => {
      pitchShifter = new SimplePitchShifter(mockAudioContext);
      expect(pitchShifter).toBeDefined();
      expect(pitchShifter.pitchShift).toBe(1.0);
    });

    test('should create pitch shifter with custom pitch', () => {
      pitchShifter = new SimplePitchShifter(mockAudioContext, 1.5);
      expect(pitchShifter.pitchShift).toBe(1.5);
    });

    test('should have input and output nodes', () => {
      pitchShifter = new SimplePitchShifter(mockAudioContext, 1.0);
      expect(pitchShifter.input).toBeDefined();
      expect(pitchShifter.output).toBeDefined();
    });

    test('should start LFOs', () => {
      pitchShifter = new SimplePitchShifter(mockAudioContext, 1.5);
      expect(pitchShifter.lfo1.started).toBe(true);
      expect(pitchShifter.lfo2.started).toBe(true);
    });

    test('should stop LFOs on disconnect', () => {
      pitchShifter = new SimplePitchShifter(mockAudioContext, 1.5);
      pitchShifter.disconnect();
      expect(pitchShifter.lfo1.stopped).toBe(true);
      expect(pitchShifter.lfo2.stopped).toBe(true);
    });
  });

  describe('BaseEffect', () => {
    let mockAudioContext;
    let effect;

    beforeEach(() => {
      mockAudioContext = new AudioContext();
      effect = new BaseEffect(mockAudioContext);
    });

    test('should create base effect with audio context', () => {
      expect(effect.audioContext).toBe(mockAudioContext);
    });

    test('should have input and output nodes', () => {
      expect(effect.input).toBeDefined();
      expect(effect.output).toBeDefined();
    });

    test('should start with isActive false', () => {
      expect(effect.isActive).toBe(false);
    });

    test('should set isActive on start', () => {
      effect.start();
      expect(effect.isActive).toBe(true);
    });

    test('should set isActive on stop', () => {
      effect.start();
      effect.stop();
      expect(effect.isActive).toBe(false);
    });

    test('should connect to destination', () => {
      const destination = mockAudioContext.createGain();
      effect.connect(destination);
      // Just verify it doesn't throw
      expect(true).toBe(true);
    });
  });
});
