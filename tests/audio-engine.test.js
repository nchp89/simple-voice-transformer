const fs = require('fs');
const path = require('path');

// Load source files
const utilsCode = fs.readFileSync(path.join(__dirname, '../js/utils.js'), 'utf8');
const audioEngineCode = fs.readFileSync(path.join(__dirname, '../js/audio-engine.js'), 'utf8');

// Execute and expose classes globally
// This wraps the code to assign classes to global object
Function('global', 'AudioContext', 'navigator', 'window', utilsCode + `
  global.createBitCrusherCurve = createBitCrusherCurve;
  global.createDistortionCurve = createDistortionCurve;
  global.createReverbImpulseResponse = createReverbImpulseResponse;
  global.SimplePitchShifter = SimplePitchShifter;
  global.BaseEffect = BaseEffect;
`)(global, global.AudioContext, global.navigator, global);

Function('global', 'AudioContext', 'navigator', 'window', audioEngineCode + `
  global.AudioEngine = AudioEngine;
`)(global, global.AudioContext, global.navigator, global);

// Mock effects
global.AlienEffect = class { constructor() { this.input = {}; this.output = {}; } start() {} stop() {} disconnect() {} };
global.RobotEffect = class { constructor() { this.input = {}; this.output = {}; } start() {} stop() {} disconnect() {} };
global.ChipmunkEffect = class { constructor() { this.input = {}; this.output = {}; } start() {} stop() {} disconnect() {} };
global.MonsterEffect = class { constructor() { this.input = {}; this.output = {}; } start() {} stop() {} disconnect() {} };
global.TelephoneEffect = class { constructor() { this.input = {}; this.output = {}; } start() {} stop() {} disconnect() {} };

describe('AudioEngine', () => {
  let audioEngine;

  beforeEach(() => {
    audioEngine = new AudioEngine();
    jest.clearAllMocks();
  });

  afterEach(() => {
    if (audioEngine && audioEngine.isRunning) {
      audioEngine.stop();
    }
  });

  describe('constructor', () => {
    test('should initialize with default values', () => {
      expect(audioEngine.audioContext).toBeNull();
      expect(audioEngine.microphone).toBeNull();
      expect(audioEngine.isRunning).toBe(false);
      expect(audioEngine.currentEffectName).toBe('none');
    });

    test('should have all effect placeholders', () => {
      expect(audioEngine.effects).toHaveProperty('none');
      expect(audioEngine.effects).toHaveProperty('alien');
      expect(audioEngine.effects).toHaveProperty('robot');
      expect(audioEngine.effects).toHaveProperty('chipmunk');
      expect(audioEngine.effects).toHaveProperty('monster');
      expect(audioEngine.effects).toHaveProperty('telephone');
    });
  });

  describe('initialize', () => {
    test('should successfully initialize audio engine', async () => {
      const result = await audioEngine.initialize();

      expect(result).toBe(true);
      expect(audioEngine.isRunning).toBe(true);
      expect(audioEngine.audioContext).toBeDefined();
      expect(audioEngine.microphone).toBeDefined();
      expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled();
    });

    test('should create all audio nodes', async () => {
      await audioEngine.initialize();

      expect(audioEngine.microphoneSource).toBeDefined();
      expect(audioEngine.inputGain).toBeDefined();
      expect(audioEngine.outputGain).toBeDefined();
      expect(audioEngine.analyser).toBeDefined();
    });

    test('should configure analyser correctly', async () => {
      await audioEngine.initialize();

      expect(audioEngine.analyser.fftSize).toBe(2048);
      expect(audioEngine.analyser.smoothingTimeConstant).toBe(0.75);
      expect(audioEngine.analyser.minDecibels).toBe(-90);
      expect(audioEngine.analyser.maxDecibels).toBe(-10);
    });

    test('should set initial gain values', async () => {
      await audioEngine.initialize();

      expect(audioEngine.inputGain.gain.value).toBe(2.5);
      expect(audioEngine.outputGain.gain.value).toBe(0.8);
    });

    test('should initialize all effects', async () => {
      await audioEngine.initialize();

      expect(audioEngine.effects.alien).toBeDefined();
      expect(audioEngine.effects.robot).toBeDefined();
      expect(audioEngine.effects.chipmunk).toBeDefined();
      expect(audioEngine.effects.monster).toBeDefined();
      expect(audioEngine.effects.telephone).toBeDefined();
    });
  });

  describe('switchEffect', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should switch to alien effect', () => {
      audioEngine.switchEffect('alien');

      expect(audioEngine.currentEffectName).toBe('alien');
      expect(audioEngine.currentEffect).toBe(audioEngine.effects.alien);
    });

    test('should switch to robot effect', () => {
      audioEngine.switchEffect('robot');

      expect(audioEngine.currentEffectName).toBe('robot');
      expect(audioEngine.currentEffect).toBe(audioEngine.effects.robot);
    });

    test('should adjust output gain for "none" effect', () => {
      audioEngine.switchEffect('none');

      expect(audioEngine.outputGain.gain.value).toBe(0.3);
    });

    test('should adjust output gain for other effects', () => {
      audioEngine.switchEffect('alien');

      expect(audioEngine.outputGain.gain.value).toBe(0.8);
    });

    test('should not switch if engine is not running', () => {
      audioEngine.isRunning = false;
      const currentEffect = audioEngine.currentEffectName;

      audioEngine.switchEffect('alien');

      expect(audioEngine.currentEffectName).toBe(currentEffect);
    });
  });

  describe('setInputVolume', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should set input volume', () => {
      audioEngine.setInputVolume(1.5);
      expect(audioEngine.inputGain.gain.value).toBe(1.5);
    });

    test('should handle zero volume', () => {
      audioEngine.setInputVolume(0);
      expect(audioEngine.inputGain.gain.value).toBe(0);
    });

    test('should handle high volume', () => {
      audioEngine.setInputVolume(5);
      expect(audioEngine.inputGain.gain.value).toBe(5);
    });
  });

  describe('setOutputVolume', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should set output volume', () => {
      audioEngine.setOutputVolume(0.5);
      expect(audioEngine.outputGain.gain.value).toBe(0.5);
    });

    test('should handle zero volume', () => {
      audioEngine.setOutputVolume(0);
      expect(audioEngine.outputGain.gain.value).toBe(0);
    });
  });

  describe('getAnalyser', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should return analyser node', () => {
      const analyser = audioEngine.getAnalyser();
      expect(analyser).toBe(audioEngine.analyser);
    });
  });

  describe('stop', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should stop the audio engine', () => {
      audioEngine.stop();

      expect(audioEngine.isRunning).toBe(false);
      expect(audioEngine.audioContext.state).toBe('closed');
    });

    test('should stop microphone tracks', () => {
      const track = audioEngine.microphone.getAudioTracks()[0];
      audioEngine.stop();

      expect(track.stop).toHaveBeenCalled();
    });

    test('should handle stop when not running', () => {
      audioEngine.stop();
      audioEngine.stop(); // Call again

      expect(audioEngine.isRunning).toBe(false);
    });
  });

  describe('resume', () => {
    beforeEach(async () => {
      await audioEngine.initialize();
    });

    test('should resume suspended audio context', () => {
      audioEngine.audioContext.state = 'suspended';
      audioEngine.resume();

      expect(audioEngine.audioContext.state).toBe('running');
    });
  });
});
