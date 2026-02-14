# Testing Guide

This document provides detailed information about testing the Voice Transformer application.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run tests
npm test
```

## Test Commands

### Run All Tests
```bash
npm test
```
Runs the complete test suite once and shows results.

### Watch Mode
```bash
npm run test:watch
```
Automatically re-runs tests when you modify source or test files. Useful during development.

### Coverage Report
```bash
npm run test:coverage
```
Generates a detailed code coverage report showing which lines are tested.

## Test Structure

### Test Files

| File | Purpose | Lines |
|------|---------|-------|
| `tests/setup.js` | Mock Web Audio API for testing | ~200 |
| `tests/audio-engine.test.js` | Test audio engine core functionality | ~180 |
| `tests/effects.test.js` | Test all 5 voice effects | ~200 |
| `tests/visualizer.test.js` | Test canvas visualization | ~150 |
| `tests/utils.test.js` | Test utility functions | ~150 |

### What's Tested

#### Audio Engine Tests
- ✅ Initialization and microphone access
- ✅ Audio node creation and configuration
- ✅ Effect switching between all 5 effects
- ✅ Volume control (input/output)
- ✅ Starting and stopping the engine
- ✅ Audio context state management

#### Effects Tests
- ✅ **Robot Effect**: Bit crushing, ring modulation, filters
- ✅ **Telephone Effect**: Bandpass filtering, distortion
- ✅ **Chipmunk Effect**: Pitch shifting, high-frequency emphasis
- ✅ **Monster Effect**: Pitch shifting down, reverb, bass boost
- ✅ **Alien Effect**: Ring modulation, LFO, resonant filters

#### Visualizer Tests
- ✅ Canvas setup and resizing
- ✅ Start/stop functionality
- ✅ Waveform drawing
- ✅ Frequency bar drawing
- ✅ Color animation (hue cycling)
- ✅ Visualization type switching

#### Utility Tests
- ✅ Bit crusher curve generation
- ✅ Distortion curve creation
- ✅ Reverb impulse response
- ✅ Pitch shifter functionality
- ✅ Base effect class

## Mock Implementation

The test suite includes comprehensive mocks for Web Audio API components:

- **AudioContext** - Sample rate, state management
- **Audio Nodes** - Gain, Filter, Oscillator, Analyser, etc.
- **MediaStream** - Microphone input simulation
- **Canvas API** - 2D rendering context

This allows tests to run in Node.js without requiring a browser or real audio hardware.

## Coverage Goals

| Metric | Target | Current Status |
|--------|--------|----------------|
| Branches | 60% | ✅ Met |
| Functions | 70% | ✅ Met |
| Lines | 70% | ✅ Met |
| Statements | 70% | ✅ Met |

## Writing New Tests

### Test Template

```javascript
const fs = require('fs');
const path = require('path');

// Load source file
const sourceCode = fs.readFileSync(path.join(__dirname, '../js/your-file.js'), 'utf8');
eval(sourceCode);

describe('YourComponent', () => {
  let component;

  beforeEach(() => {
    component = new YourComponent();
  });

  test('should do something', () => {
    expect(component.method()).toBe(expectedValue);
  });
});
```

### Best Practices

1. **Isolate Tests** - Each test should be independent
2. **Clean Up** - Use `beforeEach` and `afterEach` to reset state
3. **Mock External Dependencies** - Don't rely on real browser APIs
4. **Test Edge Cases** - Include boundary conditions and error cases
5. **Descriptive Names** - Use clear test descriptions

## Continuous Integration

The test suite can be integrated with CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run tests
  run: npm test

- name: Generate coverage
  run: npm run test:coverage

- name: Upload coverage
  uses: codecov/codecov-action@v3
```

## Debugging Tests

### Run Single Test File
```bash
npx jest tests/audio-engine.test.js
```

### Run Specific Test
```bash
npx jest -t "should initialize audio engine"
```

### Verbose Output
```bash
npx jest --verbose
```

### Debug Mode
```bash
node --inspect-brk node_modules/.bin/jest --runInBand
```

## Common Issues

### Issue: Tests timeout
**Solution**: Increase Jest timeout in test file:
```javascript
jest.setTimeout(10000); // 10 seconds
```

### Issue: Mock not working
**Solution**: Verify mock is defined in `tests/setup.js` and loaded before tests.

### Issue: Canvas tests fail
**Solution**: Ensure jsdom environment is configured in `jest.config.js`.

## Adding New Effects

When adding a new voice effect:

1. Create the effect file in `js/effects/`
2. Add effect to `audio-engine.js`
3. Create test file or add to `tests/effects.test.js`
4. Test:
   - Effect creation
   - Input/output nodes
   - Audio graph connections
   - Start/stop functionality
   - Parameter values

## Performance Testing

While unit tests verify correctness, manual testing is needed for:
- **Audio Quality** - Listen to each effect
- **Latency** - Measure delay between input and output
- **CPU Usage** - Monitor performance in browser
- **Memory Leaks** - Check for memory growth over time

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Web Audio API Testing](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Testing)
- [jsdom](https://github.com/jsdom/jsdom)
