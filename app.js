class VoiceTransformer {
    constructor() {
        this.audioContext = null;
        this.microphone = null;
        this.analyser = null;
        this.currentEffect = 'none';
        this.activeNodes = [];
        this.outputGain = null;
        this.isRecording = false;

        // UI Elements
        this.toggleBtn = document.getElementById('toggle-mic');
        this.statusIndicator = document.getElementById('status-indicator');
        this.statusText = this.statusIndicator.querySelector('.status-text');
        this.canvas = document.getElementById('visualizer');
        this.ctx = this.canvas.getContext('2d');
        this.effectButtons = document.querySelectorAll('.effect-card');
        this.volumeSlider = document.getElementById('output-volume');

        // Bind events
        this.toggleBtn.addEventListener('click', () => this.toggleMicrophone());
        this.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));
        this.effectButtons.forEach(btn => {
            btn.addEventListener('click', () => this.setEffect(btn.dataset.effect));
        });

        // Initialize canvas size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        this.canvas.width = this.canvas.offsetWidth * window.devicePixelRatio;
        this.canvas.height = this.canvas.offsetHeight * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    async initAudio() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                }
            });

            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.microphone = this.audioContext.createMediaStreamSource(stream);

            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;

            this.outputGain = this.audioContext.createGain();
            this.outputGain.gain.value = this.volumeSlider.value;

            this.updateGraph();
            this.startVisualization();

            return true;
        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('Could not access microphone. Please ensure permissions are granted.');
            return false;
        }
    }

    async toggleMicrophone() {
        if (!this.audioContext) {
            const success = await this.initAudio();
            if (!success) return;
        }

        if (this.isRecording) {
            this.audioContext.suspend();
            this.toggleBtn.classList.remove('recording');
            this.toggleBtn.querySelector('.text').textContent = 'Start Microphone';
            this.statusIndicator.classList.remove('active');
            this.statusText.textContent = 'Microphone Paused';
        } else {
            this.audioContext.resume();
            this.toggleBtn.classList.add('recording');
            this.toggleBtn.querySelector('.text').textContent = 'Stop Microphone';
            this.statusIndicator.classList.add('active');
            this.statusText.textContent = 'Microphone Active';
        }
        this.isRecording = !this.isRecording;
    }

    setVolume(value) {
        if (this.outputGain && this.audioContext) {
            this.outputGain.gain.setTargetAtTime(value, this.audioContext.currentTime, 0.05);
        }
    }

    setEffect(effect) {
        this.currentEffect = effect;

        // Update UI
        this.effectButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.effect === effect);
        });

        if (this.audioContext && this.microphone) {
            this.updateGraph();
        }
    }

    clearNodes() {
        this.activeNodes.forEach(node => {
            node.disconnect();
        });
        this.activeNodes = [];
        this.microphone.disconnect();
    }

    updateGraph() {
        this.clearNodes();

        let input = this.microphone;
        let chain = [];

        switch (this.currentEffect) {
            case 'alien': {
                // Ring Modulation
                const osc = this.audioContext.createOscillator();
                const modulation = this.audioContext.createGain();
                osc.type = 'sine';
                osc.frequency.value = 30;
                osc.start();

                const ringGain = this.audioContext.createGain();
                ringGain.gain.value = 0.5;

                input.connect(ringGain);
                osc.connect(modulation.gain);
                ringGain.connect(modulation);

                chain = [ringGain, modulation, osc];
                input = modulation;
                break;
            }

            case 'robot': {
                // Distortion + Sawtooth modulation
                const dist = this.audioContext.createWaveShaper();
                dist.curve = this.makeDistortionCurve(400);

                const robotFilter = this.audioContext.createBiquadFilter();
                robotFilter.type = 'peaking';
                robotFilter.frequency.value = 1000;
                robotFilter.Q.value = 10;
                robotFilter.gain.value = 20;

                input.connect(dist);
                dist.connect(robotFilter);

                chain = [dist, robotFilter];
                input = robotFilter;
                break;
            }

            case 'chipmunk': {
                const hp = this.audioContext.createBiquadFilter();
                hp.type = 'highpass';
                hp.frequency.value = 800;

                const peak = this.audioContext.createBiquadFilter();
                peak.type = 'peaking';
                peak.frequency.value = 1500;
                peak.gain.value = 15;
                peak.Q.value = 1;

                input.connect(hp);
                hp.connect(peak);
                chain = [hp, peak];
                input = peak;
                break;
            }

            case 'monster': {
                const lp = this.audioContext.createBiquadFilter();
                lp.type = 'lowpass';
                lp.frequency.value = 400;

                const monsterDist = this.audioContext.createWaveShaper();
                monsterDist.curve = this.makeDistortionCurve(100);

                input.connect(lp);
                lp.connect(monsterDist);
                chain = [lp, monsterDist];
                input = monsterDist;
                break;
            }

            case 'telephone': {
                const bandpass = this.audioContext.createBiquadFilter();
                bandpass.type = 'bandpass';
                bandpass.frequency.value = 1500;
                bandpass.Q.value = 1.0;

                input.connect(bandpass);
                chain = [bandpass];
                input = bandpass;
                break;
            }
        }

        // Connect chain and analyser
        input.connect(this.analyser);
        this.analyser.connect(this.outputGain);
        this.outputGain.connect(this.audioContext.destination);

        // Keep track of nodes to disconnect later
        this.activeNodes = chain;
    }

    makeDistortionCurve(amount) {
        const k = typeof amount === 'number' ? amount : 50;
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < n_samples; ++i) {
            const x = (i * 2) / n_samples - 1;
            curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
        }
        return curve;
    }

    startVisualization() {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            requestAnimationFrame(draw);

            this.analyser.getByteTimeDomainData(dataArray);

            const width = this.canvas.width / window.devicePixelRatio;
            const height = this.canvas.height / window.devicePixelRatio;

            this.ctx.clearRect(0, 0, width, height);
            this.ctx.lineWidth = 3;

            // Create gradient
            const gradient = this.ctx.createLinearGradient(0, 0, width, 0);
            gradient.addColorStop(0, '#7c4dff');
            gradient.addColorStop(0.5, '#00e676');
            gradient.addColorStop(1, '#ff5252');

            this.ctx.strokeStyle = gradient;
            this.ctx.beginPath();

            const sliceWidth = width / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * (height / 2);

                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }

                x += sliceWidth;
            }

            this.ctx.lineTo(width, height / 2);
            this.ctx.stroke();
        };

        draw();
    }
}

// Initialize the app
window.addEventListener('DOMContentLoaded', () => {
    window.voiceTransformer = new VoiceTransformer();
});
