// Visualizer - Colorful audio visualization using Canvas
class Visualizer {
    constructor(canvasElement, analyser) {
        this.canvas = canvasElement;
        this.ctx = this.canvas.getContext('2d');
        this.analyser = analyser;
        this.animationId = null;
        this.isRunning = false;

        // Set canvas size
        this.resize();
        window.addEventListener('resize', () => this.resize());

        // Visualization settings
        this.visualizationType = 'waveform'; // 'waveform' or 'frequency'
        this.hue = 0; // For rainbow effect
    }

    resize() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.draw();
    }

    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.clear();
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Draw a nice background
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    draw() {
        if (!this.isRunning) return;

        this.animationId = requestAnimationFrame(() => this.draw());

        if (this.visualizationType === 'frequency') {
            this.drawFrequencyBars();
        } else {
            this.drawWaveform();
        }

        // Cycle through rainbow colors
        this.hue = (this.hue + 0.5) % 360;
    }

    drawWaveform() {
        const bufferLength = this.analyser.fftSize;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteTimeDomainData(dataArray);

        // Clear with dark background
        this.ctx.fillStyle = 'rgba(26, 26, 46, 0.2)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw waveform
        this.ctx.lineWidth = 3;
        this.ctx.strokeStyle = `hsl(${this.hue}, 80%, 60%)`;
        this.ctx.beginPath();

        const sliceWidth = this.canvas.width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = (v * this.canvas.height) / 2;

            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }

            x += sliceWidth;
        }

        this.ctx.lineTo(this.canvas.width, this.canvas.height / 2);
        this.ctx.stroke();

        // Add glow effect
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = `hsl(${this.hue}, 80%, 60%)`;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
    }

    drawFrequencyBars() {
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        this.analyser.getByteFrequencyData(dataArray);

        // Clear with dark background
        this.ctx.fillStyle = 'rgba(26, 26, 46, 0.3)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw frequency bars
        const barWidth = (this.canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const barHeight = (dataArray[i] / 255) * this.canvas.height * 0.8;

            // Create gradient for each bar
            const hueShift = (i / bufferLength) * 120 + this.hue;
            const gradient = this.ctx.createLinearGradient(0, this.canvas.height, 0, this.canvas.height - barHeight);
            gradient.addColorStop(0, `hsl(${hueShift % 360}, 80%, 60%)`);
            gradient.addColorStop(1, `hsl(${(hueShift + 60) % 360}, 80%, 70%)`);

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x, this.canvas.height - barHeight, barWidth, barHeight);

            x += barWidth + 1;
        }
    }

    setVisualizationType(type) {
        this.visualizationType = type;
    }
}
