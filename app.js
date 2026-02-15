document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const effectButtons = document.querySelectorAll('.effect-btn');
    const effectGrid = document.getElementById('effect-buttons');
    const canvas = document.getElementById('visualizer');
    const canvasCtx = canvas.getContext('2d');

    let audioContext;
    let microphoneStream;
    let inputSource;
    let outputGain;
    let analyser;
    let currentEffect = 'normal';
    let isRunning = false;
    let animationId;

    // Node references for effects
    let nodes = [];

    startBtn.addEventListener('click', toggleAudio);

    effectButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!isRunning) return;
            effectButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentEffect = e.target.getAttribute('data-effect');
            applyEffect(currentEffect);
        });
    });

    async function toggleAudio() {
        if (isRunning) {
            stopAudio();
        } else {
            await startAudio();
        }
    }

    async function startAudio() {
        try {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
            microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });

            inputSource = audioContext.createMediaStreamSource(microphoneStream);
            outputGain = audioContext.createGain();
            analyser = audioContext.createAnalyser();

            analyser.fftSize = 2048;

            // Connect graph: Input -> Effect (placeholder) -> Analyser -> Destination
            // We'll set up the effect chain in applyEffect
            applyEffect(currentEffect);

            visualize();

            startBtn.textContent = 'Stop Microphone';
            startBtn.classList.add('active'); // Add styling for active state if needed
            effectGrid.classList.remove('disabled');
            isRunning = true;
        } catch (err) {
            console.error('Error accessing microphone:', err);
            alert('Could not access microphone. Please ensure you have granted permission.');
        }
    }

    function stopAudio() {
        if (microphoneStream) {
            microphoneStream.getTracks().forEach(track => track.stop());
        }
        if (audioContext) {
            audioContext.close();
        }
        if (animationId) {
            cancelAnimationFrame(animationId);
        }

        // Clear visualization
        canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

        startBtn.textContent = 'Start Microphone';
        effectGrid.classList.add('disabled');
        isRunning = false;
    }

    function disconnectNodes() {
        if (inputSource) inputSource.disconnect();
        nodes.forEach(node => {
            if (node) node.disconnect();
            // Stop oscillators if they exist
            if (node.stop) {
                try { node.stop(); } catch (e) { }
            }
        });
        nodes = [];
    }

    function applyEffect(effect) {
        if (!audioContext) return;

        // Disconnect previous graph to rebuild
        disconnectNodes();

        // Check if inputSource is valid before connecting
        if (!inputSource) return;

        // Base connection: Input -> [Effect Chain] -> Analyser -> Destination
        // We will build the chain and store nodes in 'nodes' array for cleanup

        let lastNode = inputSource;

        switch (effect) {
            case 'normal':
                // Direct connection
                break;

            case 'robot':
                const robotHandles = createRingModulator(audioContext, inputSource);
                lastNode = robotHandles.output;
                nodes.push(robotHandles.osc, robotHandles.gain);
                break;

            case 'alien':
                const alienHandles = createVibrato(audioContext, inputSource);
                lastNode = alienHandles.output;
                nodes.push(alienHandles.delay, alienHandles.osc, alienHandles.oscGain);
                break;

            case 'scary':
                const scaryHandles = createScaryVoice(audioContext, inputSource);
                lastNode = scaryHandles.output;
                nodes.push(scaryHandles.distortion, scaryHandles.filter);
                break;

            case 'echo':
                const echoHandles = createEcho(audioContext, inputSource);
                lastNode = echoHandles.output;
                nodes.push(echoHandles.delay, echoHandles.feedback, echoHandles.mix);
                break;
        }

        // Final connection to Analyser -> Destination
        lastNode.connect(analyser);
        analyser.connect(audioContext.destination);
    }

    // --- Effect Implementation Helpers ---

    function createRingModulator(ctx, source) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 500;

        const gain = ctx.createGain();
        gain.gain.value = 0;

        source.connect(gain);
        osc.connect(gain.gain);
        osc.start();

        return { output: gain, osc, gain };
    }

    function createVibrato(ctx, source) {
        const delay = ctx.createDelay();
        delay.delayTime.value = 0.03;

        const osc = ctx.createOscillator();
        osc.frequency.value = 10;

        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.005;

        osc.connect(oscGain);
        oscGain.connect(delay.delayTime);

        source.connect(delay);
        osc.start();

        return { output: delay, delay, osc, oscGain };
    }

    function createScaryVoice(ctx, source) {
        const distortion = ctx.createWaveShaper();
        distortion.curve = makeDistortionCurve(400);
        distortion.oversample = '4x';

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 1000;

        source.connect(distortion);
        distortion.connect(filter);

        return { output: filter, distortion, filter };
    }

    function createEcho(ctx, source) {
        const delay = ctx.createDelay();
        delay.delayTime.value = 0.4;

        const feedback = ctx.createGain();
        feedback.gain.value = 0.4;

        const mix = ctx.createGain();

        source.connect(mix);
        source.connect(delay);
        delay.connect(mix);
        delay.connect(feedback);
        feedback.connect(delay);

        return { output: mix, delay, feedback, mix };
    }

    function makeDistortionCurve(amount) {
        const k = typeof amount === 'number' ? amount : 50;
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < n_samples; ++i) {
            const x = i * 2 / n_samples - 1;
            curve[i] = (3 + k) * x * 20 * deg / (Math.PI + k * Math.abs(x));
        }
        return curve;
    }

    // --- Visualization ---

    function visualize() {
        if (!isRunning) return;

        animationId = requestAnimationFrame(visualize);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        analyser.getByteTimeDomainData(dataArray);

        canvasCtx.fillStyle = '#1e1e1e';
        canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

        canvasCtx.lineWidth = 3;
        // Create gradient
        const gradient = canvasCtx.createLinearGradient(0, 0, canvas.width, 0);
        gradient.addColorStop(0, '#bb86fc');
        gradient.addColorStop(0.5, '#03dac6');
        gradient.addColorStop(1, '#bb86fc');
        canvasCtx.strokeStyle = gradient;

        canvasCtx.beginPath();

        const sliceWidth = canvas.width * 1.0 / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
            const v = dataArray[i] / 128.0;
            const y = v * canvas.height / 2;

            if (i === 0) {
                canvasCtx.moveTo(x, y);
            } else {
                canvasCtx.lineTo(x, y);
            }

            x += sliceWidth;
        }

        canvasCtx.lineTo(canvas.width, canvas.height / 2);
        canvasCtx.stroke();
    }
});
