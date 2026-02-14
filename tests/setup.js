// Mock Web Audio API for testing
class MockAudioNode {
  connect() { return this; }
  disconnect() { return this; }
}

class MockGainNode extends MockAudioNode {
  constructor() {
    super();
    this.gain = { value: 1.0 };
  }
}

class MockBiquadFilterNode extends MockAudioNode {
  constructor() {
    super();
    this.type = 'lowpass';
    this.frequency = { value: 350 };
    this.Q = { value: 1 };
    this.gain = { value: 0 };
  }
}

class MockOscillatorNode extends MockAudioNode {
  constructor() {
    super();
    this.type = 'sine';
    this.frequency = { value: 440 };
    this.started = false;
    this.stopped = false;
  }
  start() { this.started = true; }
  stop() { this.stopped = true; }
}

class MockWaveShaperNode extends MockAudioNode {
  constructor() {
    super();
    this.curve = null;
    this.oversample = 'none';
  }
}

class MockAnalyserNode extends MockAudioNode {
  constructor() {
    super();
    this.fftSize = 2048;
    this.frequencyBinCount = 1024;
    this.smoothingTimeConstant = 0.8;
    this.minDecibels = -100;
    this.maxDecibels = -30;
  }
  getByteTimeDomainData(array) {
    // Fill with mock data
    for (let i = 0; i < array.length; i++) {
      array[i] = 128 + Math.random() * 20;
    }
  }
  getByteFrequencyData(array) {
    // Fill with mock data
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.random() * 255;
    }
  }
}

class MockConvolverNode extends MockAudioNode {
  constructor() {
    super();
    this.buffer = null;
  }
}

class MockDelayNode extends MockAudioNode {
  constructor() {
    super();
    this.delayTime = { value: 0 };
  }
}

class MockMediaStreamSource extends MockAudioNode {}

class MockAudioBuffer {
  constructor(channels, length, sampleRate) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.channels = [];
    for (let i = 0; i < channels; i++) {
      this.channels.push(new Float32Array(length));
    }
  }
  getChannelData(channel) {
    return this.channels[channel];
  }
}

class MockAudioContext {
  constructor() {
    this.sampleRate = 48000;
    this.state = 'running';
    this.currentTime = 0;
    this.destination = new MockAudioNode();
  }

  createGain() { return new MockGainNode(); }
  createBiquadFilter() { return new MockBiquadFilterNode(); }
  createOscillator() { return new MockOscillatorNode(); }
  createWaveShaper() { return new MockWaveShaperNode(); }
  createAnalyser() { return new MockAnalyserNode(); }
  createConvolver() { return new MockConvolverNode(); }
  createDelay() { return new MockDelayNode(); }
  createMediaStreamSource() { return new MockMediaStreamSource(); }

  createBuffer(channels, length, sampleRate) {
    return new MockAudioBuffer(channels, length, sampleRate);
  }

  close() {
    this.state = 'closed';
    return Promise.resolve();
  }

  resume() {
    this.state = 'running';
    return Promise.resolve();
  }
}

// Mock getUserMedia - must be on both global and window for compatibility
const mockGetUserMedia = jest.fn(() => {
  const mockTrack = {
    label: 'Mock Microphone',
    stop: jest.fn(),
    getSettings: () => ({
      sampleRate: 48000,
      channelCount: 1,
      deviceId: 'mock-device-id'
    })
  };
  return Promise.resolve({
    getAudioTracks: () => [mockTrack],
    getTracks: () => [mockTrack]
  });
});

global.navigator = {
  mediaDevices: {
    getUserMedia: mockGetUserMedia
  }
};

// Also set on window (jsdom)
if (typeof window !== 'undefined') {
  window.navigator = global.navigator;
}

// Mock AudioContext
global.AudioContext = MockAudioContext;
global.webkitAudioContext = MockAudioContext;

// Mock requestAnimationFrame and cancelAnimationFrame
global.requestAnimationFrame = jest.fn((cb) => {
  setTimeout(cb, 16);
  return 1;
});
global.cancelAnimationFrame = jest.fn();

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn()
};
