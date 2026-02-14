const fs = require('fs');
const path = require('path');

// Load source files
const utilsCode = fs.readFileSync(path.join(__dirname, '../js/utils.js'), 'utf8');
const robotCode = fs.readFileSync(path.join(__dirname, '../js/effects/robot.js'), 'utf8');
const telephoneCode = fs.readFileSync(path.join(__dirname, '../js/effects/telephone.js'), 'utf8');
const chipmunkCode = fs.readFileSync(path.join(__dirname, '../js/effects/chipmunk.js'), 'utf8');
const monsterCode = fs.readFileSync(path.join(__dirname, '../js/effects/monster.js'), 'utf8');
const alienCode = fs.readFileSync(path.join(__dirname, '../js/effects/alien.js'), 'utf8');

// Execute and expose classes globally
Function('global', utilsCode + `
  global.createBitCrusherCurve = createBitCrusherCurve;
  global.createDistortionCurve = createDistortionCurve;
  global.createReverbImpulseResponse = createReverbImpulseResponse;
  global.SimplePitchShifter = SimplePitchShifter;
  global.BaseEffect = BaseEffect;
`)(global);

Function('global', robotCode + `
  global.RobotEffect = RobotEffect;
`)(global);

Function('global', telephoneCode + `
  global.TelephoneEffect = TelephoneEffect;
`)(global);

Function('global', chipmunkCode + `
  global.ChipmunkEffect = ChipmunkEffect;
`)(global);

Function('global', monsterCode + `
  global.MonsterEffect = MonsterEffect;
`)(global);

Function('global', alienCode + `
  global.AlienEffect = AlienEffect;
`)(global);

describe('Effects', () => {
  let mockAudioContext;

  beforeEach(() => {
    mockAudioContext = new AudioContext();
  });

  describe('RobotEffect', () => {
    let effect;

    beforeEach(() => {
      effect = new RobotEffect(mockAudioContext);
    });

    afterEach(() => {
      effect.stop();
    });

    test('should create robot effect', () => {
      expect(effect).toBeInstanceOf(BaseEffect);
      expect(effect.audioContext).toBe(mockAudioContext);
    });

    test('should have input and output nodes', () => {
      expect(effect.input).toBeDefined();
      expect(effect.output).toBeDefined();
    });

    test('should create bit crusher', () => {
      expect(effect.bitCrusher).toBeDefined();
      expect(effect.bitCrusher.curve).toBeDefined();
    });

    test('should create ring modulator oscillator', () => {
      expect(effect.ringModOsc).toBeDefined();
      expect(effect.ringModOsc.type).toBe('square');
      expect(effect.ringModOsc.frequency.value).toBe(15);
    });

    test('should create bandpass filter', () => {
      expect(effect.bandpass).toBeDefined();
      expect(effect.bandpass.type).toBe('bandpass');
      expect(effect.bandpass.frequency.value).toBe(1500);
    });

    test('should create distortion', () => {
      expect(effect.distortion).toBeDefined();
      expect(effect.distortion.curve).toBeDefined();
    });

    test('should have output gain normalization', () => {
      expect(effect.outputGain).toBeDefined();
      expect(effect.outputGain.gain.value).toBe(0.5);
    });

    test('should start ring modulator on start', () => {
      effect.start();
      expect(effect.ringModOsc.started).toBe(true);
      expect(effect.isActive).toBe(true);
    });

    test('should stop ring modulator on stop', () => {
      effect.start();
      effect.stop();
      expect(effect.ringModOsc.stopped).toBe(true);
      expect(effect.isActive).toBe(false);
    });
  });

  describe('TelephoneEffect', () => {
    let effect;

    beforeEach(() => {
      effect = new TelephoneEffect(mockAudioContext);
    });

    test('should create telephone effect', () => {
      expect(effect).toBeInstanceOf(BaseEffect);
    });

    test('should have highpass filter at 300Hz', () => {
      expect(effect.highpass.type).toBe('highpass');
      expect(effect.highpass.frequency.value).toBe(300);
    });

    test('should have lowpass filter at 3400Hz', () => {
      expect(effect.lowpass.type).toBe('lowpass');
      expect(effect.lowpass.frequency.value).toBe(3400);
    });

    test('should have bandpass filter', () => {
      expect(effect.bandpass.type).toBe('bandpass');
      expect(effect.bandpass.frequency.value).toBe(1800);
    });

    test('should have output gain normalization', () => {
      expect(effect.outputGain.gain.value).toBe(0.5);
    });
  });

  describe('ChipmunkEffect', () => {
    let effect;

    beforeEach(() => {
      effect = new ChipmunkEffect(mockAudioContext);
    });

    afterEach(() => {
      effect.stop();
    });

    test('should create chipmunk effect', () => {
      expect(effect).toBeInstanceOf(BaseEffect);
    });

    test('should have pitch shifter', () => {
      expect(effect.pitchShifter).toBeDefined();
      expect(effect.pitchShifter.pitchShift).toBe(2.0);
    });

    test('should have ring modulator at 800Hz', () => {
      expect(effect.ringModOsc).toBeDefined();
      expect(effect.ringModOsc.frequency.value).toBe(800);
    });

    test('should have high-pass filter', () => {
      expect(effect.highpass.type).toBe('highpass');
      expect(effect.highpass.frequency.value).toBe(300);
    });

    test('should have resonance filters for squeaky character', () => {
      expect(effect.resonance1).toBeDefined();
      expect(effect.resonance1.frequency.value).toBe(2500);
      expect(effect.resonance2).toBeDefined();
      expect(effect.resonance2.frequency.value).toBe(4000);
    });

    test('should have output gain normalization', () => {
      expect(effect.outputGain.gain.value).toBe(0.4);
    });

    test('should start ring modulator on start', () => {
      effect.start();
      expect(effect.ringModOsc.started).toBe(true);
    });

    test('should stop ring modulator and pitch shifter on stop', () => {
      effect.start();
      effect.stop();
      expect(effect.ringModOsc.stopped).toBe(true);
    });
  });

  describe('MonsterEffect', () => {
    let effect;

    beforeEach(() => {
      effect = new MonsterEffect(mockAudioContext);
    });

    afterEach(() => {
      effect.stop();
    });

    test('should create monster effect', () => {
      expect(effect).toBeInstanceOf(BaseEffect);
    });

    test('should have pitch shifter for low pitch', () => {
      expect(effect.pitchShifter).toBeDefined();
      expect(effect.pitchShifter.pitchShift).toBe(0.6);
    });

    test('should have low-pass filter for deep sound', () => {
      expect(effect.lowpass.type).toBe('lowpass');
      expect(effect.lowpass.frequency.value).toBe(400);
    });

    test('should have bass boost', () => {
      expect(effect.bassBoost.type).toBe('lowshelf');
      expect(effect.bassBoost.gain.value).toBe(8);
    });

    test('should have reverb', () => {
      expect(effect.reverb).toBeDefined();
      expect(effect.reverb.buffer).toBeDefined();
    });

    test('should have dry/wet mix', () => {
      expect(effect.dryGain.gain.value).toBe(0.6);
      expect(effect.wetGain.gain.value).toBe(0.4);
    });

    test('should have output gain normalization', () => {
      expect(effect.outputGain.gain.value).toBe(0.6);
    });
  });

  describe('AlienEffect', () => {
    let effect;

    beforeEach(() => {
      effect = new AlienEffect(mockAudioContext);
    });

    afterEach(() => {
      effect.stop();
    });

    test('should create alien effect', () => {
      expect(effect).toBeInstanceOf(BaseEffect);
    });

    test('should have pitch shifter', () => {
      expect(effect.pitchShifter).toBeDefined();
      expect(effect.pitchShifter.pitchShift).toBe(1.3);
    });

    test('should have ring modulator', () => {
      expect(effect.ringModOsc).toBeDefined();
      expect(effect.ringModOsc.frequency.value).toBe(40);
    });

    test('should have LFO for modulation', () => {
      expect(effect.lfo).toBeDefined();
      expect(effect.lfo.frequency.value).toBe(0.5);
    });

    test('should have resonant filters', () => {
      expect(effect.resonance1.type).toBe('bandpass');
      expect(effect.resonance1.frequency.value).toBe(800);
      expect(effect.resonance2.type).toBe('bandpass');
      expect(effect.resonance2.frequency.value).toBe(1600);
    });

    test('should have reverb', () => {
      expect(effect.reverb).toBeDefined();
    });

    test('should have output gain boost', () => {
      expect(effect.outputGain.gain.value).toBe(1.2);
    });

    test('should start oscillators on start', () => {
      effect.start();
      expect(effect.ringModOsc.started).toBe(true);
      expect(effect.lfo.started).toBe(true);
    });

    test('should stop all oscillators on stop', () => {
      effect.start();
      effect.stop();
      expect(effect.ringModOsc.stopped).toBe(true);
      expect(effect.lfo.stopped).toBe(true);
    });
  });
});
