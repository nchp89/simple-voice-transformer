# Voice Transformer

A real-time voice transformation web application that captures audio from your microphone and applies fun audio effects with colorful visualizations.

## Features

- **Real-time Voice Effects:**
  - 👽 **Alien** - High-pitched modulated voice with ring modulation and reverb
  - 🤖 **Robot** - Distorted robotic voice with bit crushing and filters
  - 🐿️ **Chipmunk** - Super high-pitched squeaky voice
  - 👹 **Monster** - Deep, ominous voice with heavy reverb
  - 📞 **Telephone** - Vintage telephone/radio quality effect

- **Colorful Audio Visualization** - Real-time waveform display with rainbow colors
- **Volume Controls** - Adjust input and output levels
- **Simple Interface** - Easy-to-use buttons and controls
- **Keyboard Shortcuts** - Press 0-5 to quickly switch effects

## Requirements

- Modern web browser (Chrome, Safari, Firefox, or Edge)
- Microphone access
- Headphones (recommended to prevent feedback)

## Installation

No installation required! This is a pure web application.

1. Clone or download this repository
2. Open `index.html` in your web browser
3. That's it!

### Running with a Local Server (Optional)

For the best experience, you can run a local web server:

**Using Python:**
```bash
cd simple-voice-transformer
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

**Using Node.js (npx):**
```bash
cd simple-voice-transformer
npx vite
```

## Usage

1. **Start the App:**
   - Click the green "START" button
   - Grant microphone permission when prompted

2. **Select an Effect:**
   - Click any effect button (None, Alien, Robot, Chipmunk, Monster, Telephone)
   - Or use keyboard shortcuts (0-5)

3. **Adjust Volume:**
   - Use the Input Volume slider to control microphone sensitivity
   - Use the Output Volume slider to control speaker output

4. **Enjoy!**
   - Speak into your microphone to hear your transformed voice
   - Watch the colorful visualization respond to your voice

5. **Stop the App:**
   - Click the red "STOP" button when finished

## Keyboard Shortcuts

- `0` - None (no effect)
- `1` - Alien
- `2` - Robot
- `3` - Chipmunk
- `4` - Monster
- `5` - Telephone

## Technical Details

### Technology Stack

- **HTML5** - Structure
- **CSS3** - Styling with gradients and animations
- **Vanilla JavaScript (ES6+)** - Core functionality
- **Web Audio API** - Real-time audio processing
- **Canvas API** - Visualization

### Audio Processing

Each effect uses different Web Audio API nodes:

- **Alien**: Ring modulation, pitch shifting, resonant filters, reverb
- **Robot**: Bit crushing (WaveShaper), ring modulation, bandpass filter
- **Chipmunk**: Pitch shifting up, high-pass filter, resonance boost
- **Monster**: Pitch shifting down, low-pass filter, bass boost, reverb
- **Telephone**: Aggressive bandpass filter (300-3400 Hz), mild distortion

### Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome | ✅ Excellent |
| Edge | ✅ Excellent |
| Firefox | ✅ Good |
| Safari | ✅ Good (some autoplay quirks) |

**Note:** Works best in Chrome/Edge on macOS.

## Important Notes

⚠️ **Use Headphones!** - Without headphones, the microphone will pick up the speaker output and create a feedback loop.

⚠️ **Microphone Permission** - The app requires microphone access. Grant permission when prompted by your browser.

⚠️ **HTTPS Not Required for Localhost** - The app works on `http://localhost` during development, but will require HTTPS if hosted online.

## Project Structure

```
simple-voice-transformer/
├── index.html              # Main HTML file
├── css/
│   └── styles.css         # Styling and animations
├── js/
│   ├── main.js            # Entry point and UI logic
│   ├── audio-engine.js    # Core audio processing
│   ├── visualizer.js      # Canvas visualization
│   ├── utils.js           # Helper functions
│   └── effects/
│       ├── alien.js       # Alien effect
│       ├── robot.js       # Robot effect
│       ├── chipmunk.js    # Chipmunk effect
│       ├── monster.js     # Monster effect
│       └── telephone.js   # Telephone effect
└── README.md              # This file
```

## Troubleshooting

**No sound?**
- Check that your microphone is connected and working
- Check volume sliders (both should be above 0)
- Make sure you granted microphone permission
- Try refreshing the page

**Feedback/echo?**
- Use headphones instead of speakers
- Lower the output volume
- Move microphone away from speakers

**Effect not working?**
- Make sure you clicked "Start" first
- Check browser console for errors
- Try a different browser (Chrome recommended)

**Latency issues?**
- Close other applications using audio
- Try reducing input/output volume
- Use Chrome for best performance

## Running Tests

The project includes a comprehensive test suite using Jest.

### Install Dependencies

```bash
npm install
```

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

### Test Coverage

The test suite covers:
- **Audio Engine** - Initialization, effect switching, volume control
- **Effects** - All 5 voice effects (Robot, Telephone, Chipmunk, Monster, Alien)
- **Visualizer** - Canvas rendering, waveform/frequency display
- **Utilities** - Bit crushing, distortion, reverb, pitch shifting

Current test coverage targets:
- Branches: 60%
- Functions: 70%
- Lines: 70%
- Statements: 70%

### Test Files

```
tests/
├── setup.js              # Mock Web Audio API
├── audio-engine.test.js  # Audio engine tests
├── effects.test.js       # Voice effects tests
├── visualizer.test.js    # Visualization tests
└── utils.test.js         # Utility functions tests
```

## Future Enhancements

Potential features for future versions:
- [ ] Recording and download transformed audio
- [ ] More effects (reverb-only, echo, gender swap, autotune)
- [ ] Effect intensity sliders
- [ ] Different visualization styles (circular spectrum, bars)
- [ ] Save/load effect presets
- [ ] Multiple effects simultaneously

## Credits

Built with Web Audio API and Canvas API.

## License

MIT License - Feel free to use and modify!
