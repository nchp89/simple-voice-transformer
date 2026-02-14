const fs = require('fs');
const path = require('path');

// Load visualizer source file
const visualizerCode = fs.readFileSync(path.join(__dirname, '../js/visualizer.js'), 'utf8');

// Execute and expose class globally
Function('global', visualizerCode + `
  global.Visualizer = Visualizer;
`)(global);

describe('Visualizer', () => {
  let canvas;
  let ctx;
  let analyser;
  let visualizer;

  beforeEach(() => {
    // Create mock canvas
    canvas = {
      width: 800,
      height: 200,
      getContext: jest.fn(() => ctx),
      getBoundingClientRect: jest.fn(() => ({
        width: 800,
        height: 200
      }))
    };

    // Create mock context
    ctx = {
      clearRect: jest.fn(),
      fillRect: jest.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      shadowBlur: 0,
      shadowColor: '',
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      stroke: jest.fn(),
      createLinearGradient: jest.fn(() => ({
        addColorStop: jest.fn()
      }))
    };

    // Create mock analyser
    const mockAudioContext = new AudioContext();
    analyser = mockAudioContext.createAnalyser();

    visualizer = new Visualizer(canvas, analyser);
  });

  afterEach(() => {
    if (visualizer && visualizer.isRunning) {
      visualizer.stop();
    }
  });

  describe('constructor', () => {
    test('should initialize with canvas and analyser', () => {
      expect(visualizer.canvas).toBe(canvas);
      expect(visualizer.analyser).toBe(analyser);
      expect(visualizer.ctx).toBe(ctx);
    });

    test('should start with isRunning false', () => {
      expect(visualizer.isRunning).toBe(false);
    });

    test('should initialize with waveform visualization type', () => {
      expect(visualizer.visualizationType).toBe('waveform');
    });

    test('should initialize hue at 0', () => {
      expect(visualizer.hue).toBe(0);
    });

    test('should set canvas dimensions', () => {
      expect(canvas.width).toBe(800);
      expect(canvas.height).toBe(200);
    });
  });

  describe('resize', () => {
    test('should update canvas dimensions', () => {
      canvas.getBoundingClientRect = jest.fn(() => ({
        width: 1024,
        height: 300
      }));

      visualizer.resize();

      expect(canvas.width).toBe(1024);
      expect(canvas.height).toBe(300);
    });
  });

  describe('start', () => {
    test('should set isRunning to true', () => {
      visualizer.start();
      expect(visualizer.isRunning).toBe(true);
    });

    test('should not start if already running', () => {
      visualizer.start();
      const firstAnimationId = visualizer.animationId;
      visualizer.start();
      expect(visualizer.animationId).toBe(firstAnimationId);
    });
  });

  describe('stop', () => {
    test('should set isRunning to false', () => {
      visualizer.start();
      visualizer.stop();
      expect(visualizer.isRunning).toBe(false);
    });

    test('should cancel animation frame', () => {
      visualizer.start();
      visualizer.stop();
      expect(global.cancelAnimationFrame).toHaveBeenCalled();
    });

    test('should clear canvas', () => {
      visualizer.start();
      visualizer.stop();
      expect(ctx.clearRect).toHaveBeenCalled();
    });
  });

  describe('clear', () => {
    test('should clear entire canvas', () => {
      visualizer.clear();
      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, canvas.width, canvas.height);
    });

    test('should draw background', () => {
      visualizer.clear();
      expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, canvas.width, canvas.height);
      expect(ctx.fillStyle).toBe('#1a1a2e');
    });
  });

  describe('draw', () => {
    test('should increment hue', () => {
      const initialHue = visualizer.hue;
      visualizer.start();

      // Simulate one animation frame
      jest.advanceTimersByTime(16);

      expect(visualizer.hue).toBeGreaterThan(initialHue);
    });

    test('should wrap hue at 360', () => {
      visualizer.hue = 359.6;
      visualizer.start();

      // Simulate one animation frame
      jest.advanceTimersByTime(16);

      expect(visualizer.hue).toBeLessThan(360);
    });

    test('should not draw when stopped', () => {
      visualizer.isRunning = false;
      visualizer.draw();

      expect(global.requestAnimationFrame).not.toHaveBeenCalled();
    });
  });

  describe('drawWaveform', () => {
    test('should draw to canvas', () => {
      visualizer.drawWaveform();

      expect(ctx.beginPath).toHaveBeenCalled();
      expect(ctx.stroke).toHaveBeenCalled();
    });

    test('should use colorful stroke', () => {
      visualizer.hue = 180;
      visualizer.drawWaveform();

      expect(ctx.strokeStyle).toMatch(/hsl\(/);
    });

    test('should set line width', () => {
      visualizer.drawWaveform();
      expect(ctx.lineWidth).toBe(3);
    });
  });

  describe('drawFrequencyBars', () => {
    test('should draw bars to canvas', () => {
      visualizer.drawFrequencyBars();

      expect(ctx.fillRect).toHaveBeenCalled();
    });

    test('should create gradients for bars', () => {
      visualizer.drawFrequencyBars();

      expect(ctx.createLinearGradient).toHaveBeenCalled();
    });
  });

  describe('setVisualizationType', () => {
    test('should set visualization type to frequency', () => {
      visualizer.setVisualizationType('frequency');
      expect(visualizer.visualizationType).toBe('frequency');
    });

    test('should set visualization type to waveform', () => {
      visualizer.setVisualizationType('frequency');
      visualizer.setVisualizationType('waveform');
      expect(visualizer.visualizationType).toBe('waveform');
    });
  });
});
