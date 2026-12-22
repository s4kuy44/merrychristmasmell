let envelopeOpened = false;
let microphoneSetupStarted = false;

function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    gsap.to(".envelope .flap", { rotationX: 180, duration: 0.5, ease: "power2.inOut" });
    setTimeout(() => {
        gsap.to(".envelope", { opacity: 0, scale: 0.5, duration: 0.5, onComplete: () => {
            document.querySelector(".envelope").style.display = "none";
            document.querySelector(".card").style.display = "block";
            gsap.from(".card", { scale: 0.5, opacity: 0, duration: 0.5, ease: "back.out(1.7)" });
            revealMessage();
        }});
    }, 800);
    document.getElementById("birthdayMusic").play().catch(() => {
        setMusicStatus("Couldn't start automatically. Press play above to start the music.");
    });
}

function setMusicStatus(message) {
    const status = document.getElementById("musicStatus");
    status.textContent = message;
    status.hidden = !message;
}

function setupMusicPlayer() {
    const music = document.getElementById("birthdayMusic");
    const toggle = document.getElementById("musicToggle");
    const toggleIcon = document.getElementById("musicToggleIcon");
    const progress = document.getElementById("musicProgress");
    const currentTime = document.getElementById("musicCurrentTime");
    const duration = document.getElementById("musicDuration");

    function updatePlaybackDisplay() {
        const total = Number.isFinite(music.duration) ? music.duration : 0;
        const elapsed = music.currentTime || 0;
        currentTime.textContent = formatMusicTime(elapsed);
        duration.textContent = formatMusicTime(total);
        progress.max = String(total);
        progress.value = String(elapsed);
        progress.disabled = total === 0;
        progress.style.setProperty("--progress", `${total ? (elapsed / total) * 100 : 0}%`);
        const isPlaying = !music.paused && !music.ended;
        toggleIcon.textContent = isPlaying ? "Ⅱ" : "▶";
        toggle.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
    }

    toggle.addEventListener("click", () => {
        if (music.paused) {
            music.play().catch(() => {
                setMusicStatus("Couldn't start playback. Check birthday-song.mp3.");
            });
        } else {
            music.pause();
        }
    });

    progress.addEventListener("input", () => {
        music.currentTime = Number(progress.value);
        updatePlaybackDisplay();
    });

    ["loadedmetadata", "timeupdate", "play", "pause", "ended"].forEach(eventName => {
        music.addEventListener(eventName, updatePlaybackDisplay);
    });
    music.addEventListener("playing", () => setMusicStatus(""));
    music.addEventListener("error", () => {
        setMusicStatus("Couldn't load birthday-song.mp3. Make sure the file is next to index.html.");
    });
    updatePlaybackDisplay();
}

function formatMusicTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = String(Math.floor(seconds % 60)).padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
}

function startSnowfall() {
    const snowfall = document.getElementById("snowfall");
    if (!snowfall) return;

    const fragment = document.createDocumentFragment();
    const flakeCount = window.innerWidth < 520 ? 50 : 80;

    for (let i = 0; i < flakeCount; i++) {
        const flake = document.createElement("span");
        flake.className = "snowflake";
        flake.textContent = i % 3 === 0 ? "❄" : "●";
        flake.style.setProperty("--snow-left", `${Math.random() * 100}%`);
        flake.style.setProperty("--snow-size", `${Math.random() * 10 + 7}px`);
        flake.style.setProperty("--snow-opacity", `${Math.random() * 0.55 + 0.45}`);
        flake.style.setProperty("--snow-duration", `${Math.random() * 9 + 8}s`);
        flake.style.setProperty("--snow-delay", `${Math.random() * -17}s`);
        const drift = Math.random() * 80 - 40;
        flake.style.setProperty("--snow-drift", `${drift}px`);
        flake.style.setProperty("--snow-drift-back", `${drift * -0.5}px`);
        fragment.appendChild(flake);
    }

    snowfall.appendChild(fragment);
}

function revealMessage() {
    startConfetti();
    startFireworks();
}

function startConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
    const confettiParticles = [];
    class Confetti {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = -Math.random() * canvas.height;
            this.size = Math.random() * 10 + 5;
            this.speedY = Math.random() * 3 + 2;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 10 - 5;
            const pastelColors = [
                "#F7C7D9",
                "#BCDFF2",
                "#D9C7ED",
                "#FBE7A5",
                "#BFE3CA",
                "#FFD2C2",
                "#F3BAD4"
            ];
            this.color = pastelColors[Math.floor(Math.random() * pastelColors.length)];
            this.shape = Math.random() > 0.5 ? 'circle' : 'square'; 
            this.gravity = 0.05;
            this.wind = Math.random() * 0.1 - 0.05;
        }
        update() {
            this.y += this.speedY;
            this.x += this.wind;
            this.speedY += this.gravity;
            this.rotation += this.rotationSpeed;
            if (this.y > canvas.height) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
                this.speedY = Math.random() * 3 + 2;
            }
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation * Math.PI / 180);
            if (this.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            }
            ctx.restore();
        }
    }
    for (let i = 0; i < 200; i++) {
        confettiParticles.push(new Confetti());
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiParticles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
}

function startFireworks() {
    function createFirework() {
        const firework = document.createElement('div');
        firework.classList.add('firework');
        firework.style.left = `${Math.random() * 100}vw`;
        firework.style.top = `${Math.random() * 100}vh`;
        firework.style.animationDelay = `${Math.random() * 2}s`;
        document.getElementById('fireworksContainer').appendChild(firework);
        setTimeout(() => firework.remove(), 1000);
    }
    setInterval(createFirework, 500);
}

function showTab(tabId) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelector(`.tab[onclick="showTab('${tabId}')"]`).classList.add('active');
    document.getElementById(tabId).classList.add('active');
    if (tabId === "cake") setupMicrophone();
}

function setCakeStatus(message) {
    const status = document.getElementById("cakeStatus");
    status.textContent = message;
    status.hidden = !message;
}

// Microphone setup to blow out the candle
function setupMicrophone() {
    if (microphoneSetupStarted) return;
    microphoneSetupStarted = true;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !AudioContextClass) {
        microphoneSetupStarted = false;
        setCakeStatus("Microphone access isn't available here. Open this page on localhost or HTTPS in a browser that supports microphones.");
        return;
    }

    const audioContext = new AudioContextClass();
    setCakeStatus("Waiting for microphone permission...");
    audioContext.resume()
        .then(() => navigator.mediaDevices.getUserMedia({ audio: true }))
        .then(stream => {
            setCakeStatus("Listening! Blow toward your microphone to put out the candles.");
            const analyser = audioContext.createAnalyser();
            const microphone = audioContext.createMediaStreamSource(stream);
            microphone.connect(analyser);
            analyser.fftSize = 1024;
            analyser.smoothingTimeConstant = 0;
            const bufferLength = analyser.fftSize;
            const dataArray = new Uint8Array(bufferLength);
            let calibrationFrames = 0;
            let noiseFloor = 0;
            let loudFrames = 0;

            function detectBlow() {
                if (!document.getElementById("cake").classList.contains("active")) {
                    loudFrames = 0;
                    requestAnimationFrame(detectBlow);
                    return;
                }
                analyser.getByteTimeDomainData(dataArray);
                let squareSum = 0;
                for (let i = 0; i < bufferLength; i++) {
                    const sample = dataArray[i] - 128;
                    squareSum += sample * sample;
                }
                const level = Math.sqrt(squareSum / bufferLength);
                if (calibrationFrames < 30) {
                    noiseFloor += (level - noiseFloor) / (calibrationFrames + 1);
                    calibrationFrames++;
                    requestAnimationFrame(detectBlow);
                    return;
                }

                const blowThreshold = Math.max(8, noiseFloor * 1.35 + 3);
                loudFrames = level > blowThreshold ? loudFrames + 1 : 0;
                if (loudFrames >= 5) {
                    document.querySelectorAll('.candle').forEach(candle => candle.classList.add("is-out"));
                    document.getElementById("wishMessage").hidden = false;
                    setCakeStatus("");
                    stream.getTracks().forEach(track => track.stop());
                    audioContext.close().catch(error => console.error("Audio context cleanup failed:", error));
                    return;
                }
                requestAnimationFrame(detectBlow);
            }
            detectBlow();
        })
        .catch(error => {
            microphoneSetupStarted = false;
            console.error("Microphone setup failed:", error);
            if (error.name === "NotAllowedError" || error.name === "SecurityError") {
                setCakeStatus("Microphone access was blocked. Allow it in your browser's site settings, then select Cake again.");
            } else if (error.name === "NotFoundError") {
                setCakeStatus("No microphone was found. Connect a microphone, then select Cake again.");
            } else {
                setCakeStatus("Couldn't start the microphone. Check its permissions and select Cake again.");
            }
            audioContext.close().catch(closeError => console.error("Audio context cleanup failed:", closeError));
        });
}

document.addEventListener('DOMContentLoaded', () => {
    setupMusicPlayer();
    startSnowfall();

    const giftButton = document.getElementById("christmasGift");
    const giftReveal = document.getElementById("christmasGiftReveal");
    const giftPrompt = document.getElementById("christmasGiftPrompt");

    giftButton.addEventListener("click", () => {
        const isOpen = giftButton.classList.toggle("is-open");
        giftButton.setAttribute("aria-expanded", String(isOpen));
        giftButton.setAttribute("aria-label", isOpen ? "Close your Christmas gift" : "Open your Christmas gift");
        giftPrompt.textContent = isOpen ? "Tap to close!" : "Tap to open!";

        if (isOpen) {
            window.setTimeout(() => {
                if (!giftButton.classList.contains("is-open")) return;
                giftReveal.hidden = false;
                window.requestAnimationFrame(() => giftReveal.classList.add("is-visible"));
            }, 280);
        } else {
            giftReveal.classList.remove("is-visible");
            giftReveal.hidden = true;
        }
    });
});