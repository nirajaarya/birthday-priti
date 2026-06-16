/* ==================== CONFIGURATION & STATE ==================== */
const CONFIG = {
  musicUrl: "https://assets.mixkit.co/music/preview/mixkit-happy-birthday-jazz-instrumental-2260.mp3",
  sparkleUrl: "https://assets.mixkit.co/sfx/preview/mixkit-magical-sparkle-199.wav",
  successUrl: "https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3"
};

const STATE = {
  musicPlaying: false,
  isAudioInitialized: false,
  gatePassed: 0,
  statsAnimated: false,
  letterTyped: false
};

// Web Audio API Context for Fallback Synthesizer
let audioCtx = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

/* ==================== FALLBACK SYNTHESIZER SOUNDS ==================== */
function playSynthSound(type) {
  try {
    initAudioContext();
    if (!audioCtx) return;
    
    // Resume context if suspended (browser autoplay security)
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    
    if (type === 'click') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } 
    else if (type === 'escape') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, now);
      osc.frequency.linearRampToValueAtTime(200, now + 0.15);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    else if (type === 'sparkle') {
      const freqs = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
      freqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        gain.gain.setValueAtTime(0, now + idx * 0.05);
        gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.05 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.3);
      });
    }
    else if (type === 'success') {
      const chords = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      chords.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 2, now + 0.4);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.06, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      });
    }
    else if (type === 'blow') {
      // Synthesize white noise wind blowing
      const bufferSize = audioCtx.sampleRate * 0.6; // 0.6 seconds
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.5);
      
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      
      noise.start(now);
      noise.stop(now + 0.6);
    }
    else if (type === 'slice') {
      // Synthesize swoosh slice sound
      const bufferSize = audioCtx.sampleRate * 0.25;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(5000, now);
      filter.frequency.exponentialRampToValueAtTime(800, now + 0.2);
      
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      
      noise.start(now);
      noise.stop(now + 0.25);
    }
    else if (type === 'horn') {
      // Party Horn dual sawtooth synth
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      
      osc1.frequency.setValueAtTime(293.66, now); // D4
      osc2.frequency.setValueAtTime(296.66, now); // slightly detuned
      
      // Pitch drop
      osc1.frequency.linearRampToValueAtTime(146.83, now + 0.6); // D3
      osc2.frequency.linearRampToValueAtTime(149.83, now + 0.6);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.7);
      osc2.stop(now + 0.7);
    }
    else if (type === 'applause') {
      // Create crowd cheering sound by blending white noise bursts and voices
      const freqs = [329.63, 392.00, 523.25, 659.25]; // E4, G4, C5, E5
      freqs.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        osc.frequency.linearRampToValueAtTime(freq + Math.random() * 40 - 20, now + 1.2);
        
        gain.gain.setValueAtTime(0, now + idx * 0.05);
        gain.gain.linearRampToValueAtTime(0.04, now + idx * 0.05 + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + 1.25);
      });
      
      // Add clapping noise pulses
      const clapCount = 20;
      for (let i = 0; i < clapCount; i++) {
        const clapTime = now + Math.random() * 1.0;
        const bufferSize = audioCtx.sampleRate * 0.05;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < bufferSize; j++) {
          data[j] = Math.random() * 2 - 1;
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1000, clapTime);
        
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.05, clapTime);
        gain.gain.exponentialRampToValueAtTime(0.001, clapTime + 0.04);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        
        noise.start(clapTime);
        noise.stop(clapTime + 0.05);
      }
    }
  } catch (e) {
    console.warn("Synthesizer sound block failed: ", e);
  }
}

/* ==================== BACKGROUND MUSIC PLAYER ==================== */
const audioPlayer = new Audio();
audioPlayer.src = CONFIG.musicUrl;
audioPlayer.loop = true;
audioPlayer.volume = 0.20;

const sparkleAudio = new Audio();
sparkleAudio.src = CONFIG.sparkleUrl;
sparkleAudio.volume = 0.4;

const successAudio = new Audio();
successAudio.src = CONFIG.successUrl;
successAudio.volume = 0.5;

function playSoundEffect(effect) {
  if (effect === 'sparkle') {
    sparkleAudio.play().catch(() => playSynthSound('sparkle'));
  } else if (effect === 'success') {
    successAudio.play().catch(() => playSynthSound('success'));
  }
}

function initMusic() {
  if (STATE.isAudioInitialized) return;
  STATE.isAudioInitialized = true;
  
  // Try loading and playing audio
  audioPlayer.play()
    .then(() => {
      STATE.musicPlaying = true;
      updateAudioButtonState();
    })
    .catch((err) => {
      console.log("Music autoplay prevented, waiting for user click.", err);
      STATE.musicPlaying = false;
      updateAudioButtonState();
    });
}

function toggleMusic() {
  initAudioContext();
  if (!STATE.isAudioInitialized) {
    initMusic();
    return;
  }

  if (STATE.musicPlaying) {
    audioPlayer.pause();
    STATE.musicPlaying = false;
  } else {
    audioPlayer.play().then(() => {
      STATE.musicPlaying = true;
    }).catch(e => {
      console.warn("Failed to toggle play: ", e);
      // Play soft synth drone as fallback if background audio completely blocked
      playSynthSound('success');
    });
  }
  updateAudioButtonState();
}

function updateAudioButtonState() {
  const btn = document.getElementById('audio-toggle-btn');
  const container = document.getElementById('audio-control-container');
  
  if (STATE.gatePassed >= 3) {
    container.classList.remove('hidden');
  }

  if (STATE.musicPlaying) {
    btn.classList.remove('muted');
    btn.querySelector('i').className = "fas fa-music animated-pulse";
  } else {
    btn.classList.add('muted');
    btn.querySelector('i').className = "fas fa-volume-xmark";
  }
}

/* ==================== PARTICLE & FIREWORK ENGINES ==================== */

// Ambient Particles Canvas (Stars, Hearts, Sparkles)
const ambientCanvas = document.getElementById('ambient-particles');
const ambientCtx = ambientCanvas.getContext('2d');

let particles = [];
function resizeAmbientCanvas() {
  ambientCanvas.width = window.innerWidth;
  ambientCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeAmbientCanvas);
resizeAmbientCanvas();

class AmbientParticle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = Math.random() * ambientCanvas.width;
    this.y = ambientCanvas.height + Math.random() * 50;
    this.speedY = -(Math.random() * 0.8 + 0.4);
    this.speedX = Math.random() * 0.4 - 0.2;
    this.size = Math.random() * 6 + 4;
    this.alpha = Math.random() * 0.5 + 0.2;
    
    // Choose particle type: 0 = Sparkle/Star, 1 = Heart, 2 = Lavender Orb
    this.type = Math.floor(Math.random() * 3);
    this.color = this.type === 1 
      ? `rgba(255, 101, 163, ${this.alpha})` // Pink
      : this.type === 2 
        ? `rgba(188, 169, 230, ${this.alpha})` // Lavender
        : `rgba(255, 215, 0, ${this.alpha})`; // Gold
  }

  update() {
    this.y += this.speedY;
    this.x += this.speedX;
    
    // Fade out near top
    if (this.y < 100) {
      this.alpha -= 0.005;
    }
    
    if (this.y < 0 || this.alpha <= 0) {
      this.reset();
    }
  }

  draw() {
    ambientCtx.save();
    ambientCtx.globalAlpha = this.alpha;
    ambientCtx.fillStyle = this.color;
    
    if (this.type === 1) {
      // Draw Heart
      ambientCtx.beginPath();
      const topCurveHeight = this.size * 0.3;
      ambientCtx.moveTo(this.x, this.y + topCurveHeight);
      ambientCtx.bezierCurveTo(
        this.x - this.size / 2, this.y - topCurveHeight, 
        this.x - this.size, this.y + topCurveHeight, 
        this.x, this.y + this.size
      );
      ambientCtx.bezierCurveTo(
        this.x + this.size, this.y + topCurveHeight, 
        this.x + this.size / 2, this.y - topCurveHeight, 
        this.x, this.y + topCurveHeight
      );
      ambientCtx.fill();
    } 
    else if (this.type === 0) {
      // Draw 4-point Sparkle/Star
      ambientCtx.beginPath();
      ambientCtx.moveTo(this.x, this.y - this.size);
      ambientCtx.quadraticCurveTo(this.x, this.y, this.x + this.size, this.y);
      ambientCtx.quadraticCurveTo(this.x, this.y, this.x, this.y + this.size);
      ambientCtx.quadraticCurveTo(this.x, this.y, this.x - this.size, this.y);
      ambientCtx.quadraticCurveTo(this.x, this.y, this.x, this.y - this.size);
      ambientCtx.fill();
    } 
    else {
      // Draw Soft Circle
      ambientCtx.beginPath();
      ambientCtx.arc(this.x, this.y, this.size / 2, 0, Math.PI * 2);
      ambientCtx.fill();
    }
    ambientCtx.restore();
  }
}

function initAmbientParticles() {
  const count = window.innerWidth < 600 ? 30 : 70;
  for (let i = 0; i < count; i++) {
    particles.push(new AmbientParticle());
  }
}

function animateAmbientParticles() {
  ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateAmbientParticles);
}

// Start ambient particles background
initAmbientParticles();
animateAmbientParticles();


// Fireworks Canvas Engine
const fwCanvas = document.getElementById('fireworks-canvas');
const fwCtx = fwCanvas.getContext('2d');

let fwParticles = [];
function resizeFwCanvas() {
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeFwCanvas);
resizeFwCanvas();

class FireworkParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = Math.random() * 3 + 1;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 6 + 2;
    this.friction = 0.95;
    this.gravity = 0.12;
    this.alpha = 1;
    this.decay = Math.random() * 0.015 + 0.01;
  }

  update() {
    this.speed *= this.friction;
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed + this.gravity;
    this.alpha -= this.decay;
  }

  draw() {
    fwCtx.save();
    fwCtx.globalAlpha = this.alpha;
    fwCtx.beginPath();
    fwCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    fwCtx.fillStyle = this.color;
    fwCtx.shadowBlur = 10;
    fwCtx.shadowColor = this.color;
    fwCtx.fill();
    fwCtx.restore();
  }
}

function triggerFireworkExplosion(x, y) {
  const colors = ['#ff65a3', '#ffd700', '#bca9e6', '#ffffff', '#ff85b7', '#ffda79'];
  const baseColor = colors[Math.floor(Math.random() * colors.length)];
  const pCount = Math.floor(Math.random() * 40) + 30;
  
  for (let i = 0; i < pCount; i++) {
    fwParticles.push(new FireworkParticle(x, y, baseColor));
  }
}

function launchRandomFireworks() {
  if (STATE.gatePassed < 3) return; // Only launch when welcome is triggered or main app runs
  
  // 15% chance to spawn a firework per frame
  if (Math.random() < 0.08) {
    const x = Math.random() * fwCanvas.width;
    const y = Math.random() * (fwCanvas.height * 0.6); // Upper 60% of viewport
    triggerFireworkExplosion(x, y);
    playSynthSound('click');
  }
}

function animateFireworks() {
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  
  // Filter out dead particles
  fwParticles = fwParticles.filter(p => p.alpha > 0);
  
  fwParticles.forEach(p => {
    p.update();
    p.draw();
  });
  
  launchRandomFireworks();
  requestAnimationFrame(animateFireworks);
}

// Start fireworks rendering loop
animateFireworks();


/* ==================== VERIFICATION FLOW LOGIC ==================== */

// Step 1: Loading Timeline
document.addEventListener("DOMContentLoaded", () => {
  const loadProgress = document.getElementById("load-progress");
  const loadPct = document.getElementById("load-pct");
  
  let pct = 0;
  const interval = setInterval(() => {
    pct += Math.floor(Math.random() * 6) + 3;
    if (pct >= 100) {
      pct = 100;
      clearInterval(interval);
      setTimeout(() => {
        // Shift to Gate 1 card
        switchVerificationScreen("screen-loading", "screen-gate-1");
        playSynthSound('click');
      }, 500);
    }
    loadProgress.style.width = `${pct}%`;
    loadPct.innerText = `${pct}%`;
  }, 100);
});

// Common Switch Function
function switchVerificationScreen(fromId, toId) {
  const fromCard = document.getElementById(fromId);
  const toCard = document.getElementById(toId);
  
  fromCard.classList.remove("active");
  
  setTimeout(() => {
    toCard.classList.add("active");
  }, 350);
}

// Gate 1 YES
document.getElementById("gate1-yes").addEventListener("click", () => {
  initMusic();
  switchVerificationScreen("screen-gate-1", "screen-gate-2");
  playSynthSound('click');
});

// Gate 1 NO
document.getElementById("gate1-no").addEventListener("click", () => {
  switchVerificationScreen("screen-gate-1", "screen-gate-1-no");
  playSynthSound('escape');
});

// Gate 1 NO back
document.getElementById("gate1-no-back").addEventListener("click", () => {
  switchVerificationScreen("screen-gate-1-no", "screen-gate-1");
  playSynthSound('click');
});


// Gate 2 YES
document.getElementById("gate2-yes").addEventListener("click", () => {
  switchVerificationScreen("screen-gate-2", "screen-gate-3");
  playSynthSound('click');
});

// Runaway Button Logic Helper
function setupRunawayBtn(btnId, containerId, toastId) {
  const btn = document.getElementById(btnId);
  const container = btn.closest(".runaway-container");
  const toast = document.getElementById(toastId);
  
  const runawayMessages = [
    "Nice try 😏",
    "System detected dishonesty 😂",
    "Access denied",
    "Doctor, please answer correctly ❤️",
    "Error 404: Cuteness mismatch!",
    "Are you sure? 🙄",
    "Our system tracks cute data, Priti!"
  ];

  function escapeButton(e) {
    playSynthSound('escape');
    
    // Get container dimensions
    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    
    // Calculate boundaries relative to container (defensive on small screen sizes)
    const maxX = Math.max(cRect.width - bRect.width - 20, 40);
    const maxY = Math.max(cRect.height - bRect.height - 20, 40);
    
    // Pick random position
    let newX = Math.random() * maxX + 10;
    let newY = Math.random() * maxY + 10;
    
    // Ensure it's not directly under the cursor
    const mouseX = e.clientX ? (e.clientX - cRect.left) : (cRect.width / 2);
    const mouseY = e.clientY ? (e.clientY - cRect.top) : (cRect.height / 2);
    
    if (Math.abs(newX - mouseX) < 80 && Math.abs(newY - mouseY) < 80) {
      newX = (newX + 120) % maxX;
      newY = (newY + 80) % maxY;
    }
    
    // Apply position
    btn.style.position = "absolute";
    btn.style.left = `${newX}px`;
    btn.style.top = `${newY}px`;
    
    // Bounce & Rotation
    const randomRot = Math.random() * 40 - 20; // -20deg to 20deg
    btn.style.transform = `rotate(${randomRot}deg) scale(0.95)`;
    
    // Show toast message
    toast.innerText = runawayMessages[Math.floor(Math.random() * runawayMessages.length)];
    toast.classList.add("show");
    
    setTimeout(() => {
      toast.classList.remove("show");
    }, 1500);
  }

  // Escape on hover (desktop)
  btn.addEventListener("mousemove", escapeButton);
  btn.addEventListener("mouseenter", escapeButton);
  
  // Escape on touch/click (mobile)
  btn.addEventListener("touchstart", (e) => {
    e.preventDefault();
    escapeButton(e.touches[0]);
  });
  
  btn.addEventListener("click", (e) => {
    e.preventDefault();
  });
}

// Setup Runaway Buttons
setupRunawayBtn("gate2-no", "screen-gate-2", "gate2-toast");
setupRunawayBtn("gate3-no", "screen-gate-3", "gate3-toast");


// Gate 3 Correct Choice -> Dramatic Verification Sequence
document.getElementById("gate3-yes").addEventListener("click", () => {
  switchVerificationScreen("screen-gate-3", "screen-gate-verifying");
  triggerDramaticVerification();
});

function triggerDramaticVerification() {
  const bar = document.getElementById("verify-progress");
  const pct = document.getElementById("verify-pct");
  const title = document.getElementById("verify-status-title");
  
  const steps = [
    document.getElementById("step-1"),
    document.getElementById("step-2"),
    document.getElementById("step-3"),
    document.getElementById("step-4"),
    document.getElementById("step-5")
  ];
  
  let progress = 0;
  let currentStepIdx = 0;
  
  // Update UI steps
  steps.forEach(s => s.classList.add("pending"));
  steps[0].classList.remove("pending");
  steps[0].classList.add("active");
  
  const interval = setInterval(() => {
    progress += 1;
    bar.style.width = `${progress}%`;
    pct.innerText = `${progress}%`;
    
    // Stagger step statuses based on percentage
    if (progress === 20) {
      markStepDone(steps[0]);
      markStepActive(steps[1]);
    } else if (progress === 40) {
      markStepDone(steps[1]);
      markStepActive(steps[2]);
    } else if (progress === 60) {
      markStepDone(steps[2]);
      markStepActive(steps[3]);
    } else if (progress === 80) {
      markStepDone(steps[3]);
      markStepActive(steps[4]);
    } else if (progress === 100) {
      markStepDone(steps[4]);
      clearInterval(interval);
      
      // Success triggers!
      title.innerText = "Identity Confirmed!";
      playSoundEffect('success');
      
      // Confetti burst
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 }
      });
      
      setTimeout(() => {
        switchVerificationScreen("screen-gate-verifying", "screen-gate-welcome");
      }, 1000);
    }
  }, 45); // Takes approx 4.5 seconds
}

function markStepDone(element) {
  element.classList.remove("active");
  element.classList.add("done");
  element.querySelector("i").className = "fa-solid fa-circle-check";
  playSynthSound('click');
}

function markStepActive(element) {
  element.classList.remove("pending");
  element.classList.add("active");
}

// Enter the main universe
document.getElementById("btn-enter-universe").addEventListener("click", () => {
  // Hide Verification Overlay
  const overlay = document.getElementById("verification-overlay");
  
  // Play dramatic exit animation
  gsap.to(overlay, {
    opacity: 0,
    scale: 1.1,
    duration: 0.8,
    ease: "power2.inOut",
    onComplete: () => {
      overlay.style.display = "none";
      STATE.gatePassed = 3;
      
      // Reveal main app
      const mainApp = document.getElementById("birthday-app");
      mainApp.classList.remove("hidden");
      
      // Display and sync music state
      updateAudioButtonState();
      
      // Double Confetti Rain
      confetti({ particleCount: 100, spread: 60, origin: { x: 0.2, y: 0.5 } });
      confetti({ particleCount: 100, spread: 60, origin: { x: 0.8, y: 0.5 } });
      
      // Initialize GSAP scroll animations
      initScrollAnimations();
    }
  });
});

// Audio button toggle event listener
document.getElementById("audio-toggle-btn").addEventListener("click", toggleMusic);


/* ==================== GSAP SCROLL & STORY ANIMATIONS ==================== */

function initTextAnimations() {
  const targets = document.querySelectorAll(".animate-char-split");
  targets.forEach(target => {
    const text = target.textContent.trim();
    target.innerHTML = "";
    // Wrap each letter in a span
    for (let char of text) {
      const span = document.createElement("span");
      span.textContent = char === " " ? "\u00A0" : char;
      span.style.display = "inline-block";
      span.style.opacity = "0";
      span.style.transform = "translateY(40px) rotateX(-90deg) scale(0.8)";
      span.style.transformOrigin = "center bottom";
      target.appendChild(span);
    }
    
    // Trigger animation on scroll
    gsap.to(target.querySelectorAll("span"), {
      scrollTrigger: {
        trigger: target,
        start: "top 85%",
        toggleActions: "play none none reverse"
      },
      opacity: 1,
      y: 0,
      rotateX: 0,
      scale: 1,
      stagger: 0.04,
      duration: 0.8,
      ease: "back.out(1.8)"
    });
  });
}

function initScrollAnimations() {
  // Register ScrollTrigger
  gsap.registerPlugin(ScrollTrigger);
  
  // 0. Character-splitting animations for titles
  initTextAnimations();
  
  // 1. Hero stack items staggered entrance
  gsap.from(".photo-card", {
    y: 100,
    opacity: 0,
    rotation: 0,
    stagger: 0.2,
    duration: 1.2,
    ease: "back.out(1.5)"
  });
  
  // 2. Stories scroll transitions (fade, slide up/side)
  const sections = ["#healing", "#pediatrician", "#angel", "#queen"];
  
  sections.forEach((secId) => {
    const section = document.querySelector(secId);
    if (!section) return;
    
    const leftBlock = section.querySelector(".left-reveal");
    const rightBlock = section.querySelector(".right-reveal");
    
    // Left reveal timeline
    gsap.to(leftBlock, {
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
        end: "top 25%",
        toggleActions: "play none none reverse"
      },
      x: 0,
      opacity: 1,
      duration: 0.8,
      ease: "power2.out"
    });
    
    // Right reveal timeline
    gsap.to(rightBlock, {
      scrollTrigger: {
        trigger: section,
        start: "top 75%",
        end: "top 25%",
        toggleActions: "play none none reverse"
      },
      x: 0,
      opacity: 1,
      duration: 0.8,
      ease: "power2.out",
      delay: 0.15
    });
  });

  // 3. Scrapbook Polaroid entrance
  gsap.from(".scrapbook-item", {
    scrollTrigger: {
      trigger: "#scrapbook",
      start: "top 70%",
    },
    scale: 0.6,
    opacity: 0,
    y: 80,
    rotation: () => Math.random() * 40 - 20,
    stagger: 0.15,
    duration: 0.9,
    ease: "back.out(1.2)"
  });

  // 4. Statistics Counters Increment
  ScrollTrigger.create({
    trigger: "#statistics",
    start: "top 70%",
    onEnter: animateStats
  });

  // 5. Letter reveal inside the night sky
  ScrollTrigger.create({
    trigger: "#night-sky",
    start: "top 60%",
    onEnter: startLetterTyping
  });
}


/* ==================== SCIENTIFIC STATS COUNTER ==================== */
function animateStats() {
  if (STATE.statsAnimated) return;
  STATE.statsAnimated = true;
  
  const cards = document.querySelectorAll(".stat-card");
  
  cards.forEach(card => {
    const target = parseFloat(card.getAttribute("data-target"));
    const suffix = card.getAttribute("data-suffix");
    const numEl = card.querySelector(".stat-number");
    
    let current = 0;
    const duration = 2.5; // seconds
    const fps = 60;
    const totalFrames = duration * fps;
    let frame = 0;
    
    const step = () => {
      frame++;
      const progress = frame / totalFrames;
      // Ease out quad
      const easedProgress = 1 - (1 - progress) * (1 - progress);
      current = Math.floor(easedProgress * target);
      
      // Format strings based on layout
      if (target === 100000 || target === 999999) {
        numEl.innerText = current.toLocaleString() + suffix;
      } else {
        numEl.innerText = current + suffix;
      }
      
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      } else {
        if (target === 999) {
          numEl.innerHTML = "∞ <span style='font-size:1.5rem'>%</span>";
        } else {
          numEl.innerText = target.toLocaleString() + suffix;
        }
      }
    };
    
    step();
  });
}


/* ==================== SKY SURPRISE TYPING EFFECT ==================== */
const bdayLetter = `Dear Dr. Priti Singh,

May your life be filled with happiness, love, laughter, success, beautiful memories, and endless smiles.

Thank you for making little hearts smile every day.

Happy Birthday ❤️`;

function startLetterTyping() {
  if (STATE.letterTyped) return;
  STATE.letterTyped = true;
  
  const skyLetter = document.getElementById("sky-letter");
  skyLetter.innerHTML = ''; // Clear text
  
  let i = 0;
  
  function typeChar() {
    if (i < bdayLetter.length) {
      const char = bdayLetter.charAt(i);
      
      if (char === '\n') {
        skyLetter.innerHTML += '<br>';
      } else if (char === '❤️') {
        skyLetter.innerHTML += '<span class="heart-word">❤️</span>';
      } else {
        skyLetter.innerHTML += char;
      }
      
      // Play a soft sound on keystroke occasionally to create a cozy feeling
      if (i % 6 === 0) {
        playSynthSound('click');
      }
      
      i++;
      setTimeout(typeChar, Math.random() * 20 + 35); // Typing speed
    } else {
      // Add a final pulsing heart cursor
      skyLetter.innerHTML += '<span class="cursor-blink"></span>';
      // Fire double confetti
      confetti({ particleCount: 40, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 40, angle: 120, spread: 55, origin: { x: 1 } });
    }
  }
  
  // Introduce small buffer delay
  setTimeout(typeChar, 500);
}


/* ==================== FINALE SURPRISE MODAL LOGIC ==================== */

const modal = document.getElementById("surprise-modal");
const chibiCartoon = document.getElementById("chibi-cartoon");
const danceBtn = document.getElementById("btn-chibi-dance");
const cutAgainBtn = document.getElementById("btn-chibi-cut-again");

let chibiDancing = false;
let danceBeatInterval = null;
let danceConfettiInterval = null;
let noteSpawnInterval = null;

// Open Modal
document.getElementById("btn-final-surprise").addEventListener("click", () => {
  modal.classList.remove("hidden");
  playSoundEffect('sparkle');
  
  // Fire confetti rain
  const end = Date.now() + (2.5 * 1000);
  const colors = ['#bb0000', '#ffffff', '#ff65a3', '#ffd700'];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
});

// Close Modal
document.getElementById("close-modal").addEventListener("click", () => {
  modal.classList.add("hidden");
  playSynthSound('click');
  stopDancing();
});

// Chibi Dance Button Trigger
danceBtn.addEventListener("click", () => {
  if (!chibiDancing) {
    startDancing();
  } else {
    stopDancing();
  }
});

function startDancing() {
  chibiDancing = true;
  chibiCartoon.className = "chibi-character dancing-cartoon";
  danceBtn.innerHTML = '<i class="fa-solid fa-hand-heart"></i> STOP DANCING 🛑';
  
  // Start particle notes
  startNoteSpawning();
  
  // Start confetti showers
  startDanceConfetti();
  
  // Start synthesized dance synthesizer drum beat loops
  startDanceSynthesizer();
}

function stopDancing() {
  chibiDancing = false;
  chibiCartoon.className = "chibi-character float-anim";
  danceBtn.innerHTML = '<i class="fa-solid fa-person-dancing"></i> DANCE 💃';
  
  if (danceBeatInterval) {
    clearInterval(danceBeatInterval);
    danceBeatInterval = null;
  }
  if (danceConfettiInterval) {
    clearInterval(danceConfettiInterval);
    danceConfettiInterval = null;
  }
  if (noteSpawnInterval) {
    clearInterval(noteSpawnInterval);
    noteSpawnInterval = null;
  }
}

// Spawning music notes float
function startNoteSpawning() {
  const box = document.getElementById("music-notes-box");
  const notesList = ['🎶', '🎵', '🎼', '💖', '⭐', '✨'];
  noteSpawnInterval = setInterval(() => {
    if (!chibiDancing) return;
    const note = document.createElement("div");
    note.className = "floating-music-note";
    note.innerText = notesList[Math.floor(Math.random() * notesList.length)];
    
    note.style.left = "50%";
    note.style.top = "50%";
    
    const dx = (Math.random() * 160 - 80) + "px";
    const dy = -(Math.random() * 140 + 40) + "px";
    note.style.setProperty("--dx", dx);
    note.style.setProperty("--dy", dy);
    
    box.appendChild(note);
    setTimeout(() => note.remove(), 2000);
  }, 250);
}

// Spawning confetti while dancing
function startDanceConfetti() {
  danceConfettiInterval = setInterval(() => {
    if (!chibiDancing) return;
    confetti({
      particleCount: 12,
      angle: Math.random() < 0.5 ? 60 : 120,
      spread: 45,
      origin: { x: Math.random() < 0.5 ? 0.15 : 0.85, y: 0.7 }
    });
  }, 700);
}

// Drum Machine and melody synthesizer loop for dancing chibi
function startDanceSynthesizer() {
  initAudioContext();
  const tempo = 128; // BPM
  const stepDuration = 60 / tempo / 2; // eighth notes
  let beatStep = 0;
  
  danceBeatInterval = setInterval(() => {
    if (!chibiDancing) {
      clearInterval(danceBeatInterval);
      danceBeatInterval = null;
      return;
    }
    const now = audioCtx.currentTime;
    
    // Kick drum on beats 1 and 3 (step 0, 4, 8, 12)
    if (beatStep % 4 === 0) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.12);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    
    // Hi-hat on offbeats (step 2, 6, 10, 14)
    if (beatStep % 4 === 2) {
      const bufferSize = audioCtx.sampleRate * 0.04;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for(let i=0; i<bufferSize; i++) data[i] = Math.random()*2-1;
      
      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(9000, now);
      
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start(now);
      src.stop(now + 0.04);
    }
    
    // Snare clap on beats 2 and 4 (step 4, 12)
    if (beatStep % 8 === 4) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    
    // Upbeat cute arpeggio melody notes
    if (beatStep % 2 === 0) {
      const scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]; // C major pentatonic
      const note = scale[(beatStep + 2) % scale.length];
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }
    
    beatStep = (beatStep + 1) % 16;
  }, stepDuration * 1000);
}

// Cut Cake Again Action
cutAgainBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
  stopDancing();
  
  // Reset Cake Cutting state variables
  candlesBlown = false;
  cakeCut = false;
  
  // Restore Cake wrapper classes
  const cakeWrapper = document.getElementById("ceremony-cake-wrapper");
  cakeWrapper.classList.remove("sliced");
  
  // Relight all candles
  document.querySelectorAll(".ceremony-candle").forEach(c => {
    c.classList.remove("blown");
    c.classList.add("active-candle");
  });
  
  // Restore controls buttons
  document.getElementById("btn-activate-mic").classList.remove("hidden");
  document.getElementById("btn-blow-fallback").classList.remove("hidden");
  document.getElementById("btn-cut-fallback").classList.add("hidden");
  document.getElementById("btn-cut-fallback").innerText = "Cut Cake 🍰";
  document.getElementById("btn-cut-fallback").className = "magic-btn btn-gold hidden";
  
  // Update status text
  const micLight = document.getElementById("mic-status-light");
  const micText = document.getElementById("mic-status-text");
  micLight.className = "status-light";
  micText.innerText = "Microphone: Disabled (Click to activate voice blow)";
  
  // Clear canvases
  const sparklerCanvas = document.getElementById('sparkler-canvas');
  const sparklerCtx = sparklerCanvas.getContext('2d');
  sparklerCtx.clearRect(0, 0, sparklerCanvas.width, sparklerCanvas.height);
  
  playSoundEffect('sparkle');
  
  // Smooth scroll back to cake ceremony stage
  setTimeout(() => {
    window.scrollTo({
      top: document.getElementById("cake-ceremony").offsetTop,
      behavior: 'smooth'
    });
  }, 300);
});

// Interactive Pediatric Toy Box clicks
document.querySelectorAll(".toy-item").forEach(toy => {
  toy.addEventListener("click", () => {
    const message = toy.getAttribute("data-bubble");
    playSynthSound('sparkle');
    
    // Create animated pop toast near toy item
    const toast = document.createElement("div");
    toast.className = "glass-panel";
    toast.style.position = "absolute";
    toast.style.bottom = "110%";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%) translateY(10px)";
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.4s ease, transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
    toast.style.background = "rgba(255, 255, 255, 0.95)";
    toast.style.color = "var(--color-pink-dark)";
    toast.style.padding = "0.75rem 1rem";
    toast.style.fontSize = "0.85rem";
    toast.style.fontWeight = "600";
    toast.style.borderRadius = "12px";
    toast.style.width = "180px";
    toast.style.textAlign = "center";
    toast.style.boxShadow = "0 8px 25px rgba(255, 101, 163, 0.15)";
    toast.style.border = "1.5px solid var(--color-pink-light)";
    toast.style.pointerEvents = "none";
    toast.style.zIndex = "1000";
    toast.innerText = message;
    
    toy.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateX(-50%) translateY(0)";
    }, 50);
    
    // Remove after delay
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(-50%) translateY(-10px)";
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  });
});

/* ==================== MAGICAL CAKE CEREMONY INTERACTIVE LOGIC ==================== */
let candlesBlown = false;
let cakeCut = false;
let micStream = null;
let micInterval = null;

// Happy Birthday Melody Synthesizer player
function playHappyBirthdayMelody() {
  initAudioContext();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  
  // Note frequencies (C4=261.63, D4=293.66, E4=329.63, F4=349.23, G4=392.00, A4=440.00, Bb4=466.16, B4=493.88, C5=523.25)
  const notes = [
    {f: 261.63, d: 0.3}, {f: 261.63, d: 0.1}, {f: 293.66, d: 0.4}, {f: 261.63, d: 0.4}, {f: 349.23, d: 0.4}, {f: 329.63, d: 0.8}, // Happy Birthday to You
    {f: 261.63, d: 0.3}, {f: 261.63, d: 0.1}, {f: 293.66, d: 0.4}, {f: 261.63, d: 0.4}, {f: 392.00, d: 0.4}, {f: 349.23, d: 0.8}, // Happy Birthday to You
    {f: 261.63, d: 0.3}, {f: 261.63, d: 0.1}, {f: 523.25, d: 0.4}, {f: 440.00, d: 0.4}, {f: 349.23, d: 0.4}, {f: 329.63, d: 0.4}, {f: 293.66, d: 0.8}, // Happy Birthday Dear Priti
    {f: 466.16, d: 0.3}, {f: 466.16, d: 0.1}, {f: 440.00, d: 0.4}, {f: 349.23, d: 0.4}, {f: 392.00, d: 0.4}, {f: 349.23, d: 0.8}  // Happy Birthday to You
  ];
  
  let time = now;
  notes.forEach(note => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    // Cozy vibraphone tone: combine triangle and sine waves
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.f, time);
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.08, time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, time + note.d - 0.02);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(time);
    osc.stop(time + note.d);
    
    // Play tiny sub-harmonic sine for depth
    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(note.f / 2, time);
    subGain.gain.setValueAtTime(0, time);
    subGain.gain.linearRampToValueAtTime(0.04, time + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.001, time + note.d - 0.02);
    
    subOsc.connect(subGain);
    subGain.connect(audioCtx.destination);
    subOsc.start(time);
    subOsc.stop(time + note.d);
    
    time += note.d + 0.05; // gap between notes
  });
}

// Sparkler Particle Canvas animation
const sparklerCanvas = document.getElementById('sparkler-canvas');
const sparklerCtx = sparklerCanvas.getContext('2d');
let sparklerParticles = [];
let sparklersActive = false;

function resizeSparklerCanvas() {
  const rect = sparklerCanvas.getBoundingClientRect();
  sparklerCanvas.width = rect.width;
  sparklerCanvas.height = rect.height;
}
window.addEventListener('resize', resizeSparklerCanvas);
setTimeout(resizeSparklerCanvas, 1000); // Trigger after DOM load settled

class SparklerParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 3.5 + 0.5;
    const speed = Math.random() * 4 + 1.5;
    const angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.gravity = 0.08;
    this.alpha = 1;
    this.decay = Math.random() * 0.02 + 0.015;
    this.color = Math.random() < 0.6 ? '#ffd700' : (Math.random() < 0.5 ? '#ff65a3' : '#ffffff');
  }
  
  update() {
    this.x += this.vx;
    this.vy += this.gravity;
    this.y += this.vy;
    this.alpha -= this.decay;
  }
  
  draw() {
    sparklerCtx.save();
    sparklerCtx.globalAlpha = this.alpha;
    sparklerCtx.beginPath();
    sparklerCtx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    sparklerCtx.fillStyle = this.color;
    sparklerCtx.shadowBlur = 8;
    sparklerCtx.shadowColor = this.color;
    sparklerCtx.fill();
    sparklerCtx.restore();
  }
}

function triggerSparklerBurst(x, y) {
  const count = window.innerWidth < 600 ? 8 : 15;
  for (let i = 0; i < count; i++) {
    sparklerParticles.push(new SparklerParticle(x, y));
  }
}

function animateSparklers() {
  sparklerCtx.clearRect(0, 0, sparklerCanvas.width, sparklerCanvas.height);
  sparklerParticles = sparklerParticles.filter(p => p.alpha > 0);
  
  sparklerParticles.forEach(p => {
    p.update();
    p.draw();
  });
  
  if (sparklersActive || sparklerParticles.length > 0) {
    requestAnimationFrame(animateSparklers);
  }
}

// Microphone audio level breath detection
const activateMicBtn = document.getElementById("btn-activate-mic");
const micLight = document.getElementById("mic-status-light");
const micText = document.getElementById("mic-status-text");

activateMicBtn.addEventListener("click", () => {
  initAudioContext();
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(stream => {
        micStream = stream;
        
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        micLight.className = "status-light active";
        micLight.classList.add("connected");
        micText.innerText = "Microphone: Active! Blow into your mic now 🌬️";
        activateMicBtn.classList.add("hidden");
        
        let consecFrames = 0;
        
        micInterval = setInterval(() => {
          if (candlesBlown) {
            clearInterval(micInterval);
            return;
          }
          
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
          }
          const average = sum / bufferLength;
          
          // Threshold level (average audio amplitude > 65 denotes blowing near mic)
          if (average > 65) {
            consecFrames++;
            if (consecFrames >= 6) { // approx 150ms of steady sound
              blowOutCandles();
              clearInterval(micInterval);
            }
          } else {
            consecFrames = 0;
          }
        }, 25);
        
        playSoundEffect('sparkle');
      })
      .catch(err => {
        console.warn("Microphone access denied or error: ", err);
        micText.innerText = "Microphone: Permission Denied. Use the button below!";
        micLight.className = "status-light";
      });
  } else {
    micText.innerText = "Microphone: Unsupported. Use the button below!";
  }
});

// Fallback blow button
const blowFallbackBtn = document.getElementById("btn-blow-fallback");
blowFallbackBtn.addEventListener("click", blowOutCandles);

function blowOutCandles() {
  if (candlesBlown) return;
  candlesBlown = true;
  
  // Close mic stream
  if (micStream) {
    micStream.getTracks().forEach(track => track.stop());
  }
  if (micInterval) clearInterval(micInterval);
  
  // Add blown class to candles (extinguishes flames and spawns smoke)
  document.querySelectorAll(".ceremony-candle").forEach(c => {
    c.classList.add("blown");
    c.classList.remove("active-candle");
  });
  
  // Play blow sound
  playSynthSound('blow');
  
  // Update UI status
  micLight.className = "status-light";
  micText.innerText = "Candles blown! Make a wish and slice the cake!";
  
  confetti({
    particleCount: 50,
    spread: 60,
    origin: { y: 0.7 }
  });
  
  // Activate slicing guide
  resizeSparklerCanvas();
  document.getElementById("slice-guideline").classList.add("active");
  blowFallbackBtn.classList.add("hidden");
  activateMicBtn.classList.add("hidden");
  
  // Show cut button fallback (for touchpads/mobile screen taps)
  const cutFallbackBtn = document.getElementById("btn-cut-fallback");
  cutFallbackBtn.classList.remove("hidden");
}

// Slice cake ceremony handler
const cakeWrapper = document.getElementById("ceremony-cake-wrapper");
const knife = document.getElementById("golden-knife");
const cutFallbackBtn = document.getElementById("btn-cut-fallback");

let isDraggingKnife = false;

// Knife movement inside workspace
cakeWrapper.addEventListener("mousemove", (e) => {
  if (!candlesBlown || cakeCut) return;
  
  // Unhide knife
  knife.classList.remove("hidden");
  knife.style.left = `${e.clientX}px`;
  knife.style.top = `${e.clientY}px`;
});

cakeWrapper.addEventListener("mouseleave", () => {
  knife.classList.add("hidden");
});

// Track slicing drags
let startY = 0;
let lastBurstTime = 0;

cakeWrapper.addEventListener("mousedown", (e) => {
  if (!candlesBlown || cakeCut) return;
  isDraggingKnife = true;
  startY = e.clientY - cakeWrapper.getBoundingClientRect().top;
});

cakeWrapper.addEventListener("mousemove", (e) => {
  if (!isDraggingKnife || !candlesBlown || cakeCut) return;
  
  const rect = cakeWrapper.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  // Check if cursor is close to vertical slice line (X center +- 35px)
  const centerX = rect.width / 2;
  
  if (Math.abs(x - centerX) < 35) {
    // Spawn sparklers trail
    const now = Date.now();
    if (now - lastBurstTime > 30) {
      if (!sparklersActive) {
        sparklersActive = true;
        animateSparklers();
      }
      triggerSparklerBurst(x, y);
      lastBurstTime = now;
      playSynthSound('click');
    }
    
    // Trigger slice if they drag from top portion down to bottom portion
    if (startY < rect.height * 0.35 && y > rect.height * 0.65) {
      sliceTheCake();
    }
  }
});

window.addEventListener("mouseup", () => {
  isDraggingKnife = false;
});

// Touch controls for mobile
cakeWrapper.addEventListener("touchstart", (e) => {
  if (!candlesBlown || cakeCut) return;
  isDraggingKnife = true;
  const rect = cakeWrapper.getBoundingClientRect();
  startY = e.touches[0].clientY - rect.top;
  
  // Show knife indicator
  knife.classList.remove("hidden");
  knife.style.left = `${e.touches[0].clientX}px`;
  knife.style.top = `${e.touches[0].clientY}px`;
});

cakeWrapper.addEventListener("touchmove", (e) => {
  if (!isDraggingKnife || !candlesBlown || cakeCut) return;
  
  const rect = cakeWrapper.getBoundingClientRect();
  const touch = e.touches[0];
  const x = touch.clientX - rect.left;
  const y = touch.clientY - rect.top;
  
  knife.style.left = `${touch.clientX}px`;
  knife.style.top = `${touch.clientY}px`;
  
  const centerX = rect.width / 2;
  
  if (Math.abs(x - centerX) < 40) {
    const now = Date.now();
    if (now - lastBurstTime > 30) {
      if (!sparklersActive) {
        sparklersActive = true;
        animateSparklers();
      }
      triggerSparklerBurst(x, y);
      lastBurstTime = now;
      playSynthSound('click');
    }
    
    if (startY < rect.height * 0.4 && y > rect.height * 0.65) {
      sliceTheCake();
    }
  }
});

cakeWrapper.addEventListener("touchend", () => {
  isDraggingKnife = false;
  knife.classList.add("hidden");
});

// Fallback click cut button
cutFallbackBtn.addEventListener("click", () => {
  if (!candlesBlown || cakeCut) return;
  sliceTheCake();
});

function sliceTheCake() {
  if (cakeCut) return;
  cakeCut = true;
  isDraggingKnife = false;
  
  // Add sliced class to trigger CSS visual split
  cakeWrapper.classList.add("sliced");
  
  // Play synthesized slice, horn, and applause sounds
  playSynthSound('slice');
  
  setTimeout(() => {
    playSynthSound('horn');
    playSynthSound('applause');
    playHappyBirthdayMelody();
  }, 100);
  
  // Hide overlays
  document.getElementById("slice-guideline").classList.remove("active");
  knife.classList.add("hidden");
  cutFallbackBtn.innerText = "Cake Sliced! 🍰";
  cutFallbackBtn.classList.remove("btn-gold");
  cutFallbackBtn.classList.add("btn-outline");
  
  // Run loops of sparkler cascades down the slice line
  if (!sparklersActive) {
    sparklersActive = true;
    animateSparklers();
  }
  
  const rect = cakeWrapper.getBoundingClientRect();
  const centerX = rect.width / 2;
  
  let cascadeFrame = 0;
  const cascadeInterval = setInterval(() => {
    cascadeFrame++;
    const progressY = (cascadeFrame / 20) * rect.height;
    triggerSparklerBurst(centerX, progressY);
    
    if (cascadeFrame >= 20) {
      clearInterval(cascadeInterval);
    }
  }, 40);
  
  // Big confetti shower
  const end = Date.now() + (4 * 1000);
  (function frame() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#ff65a3', '#ffd700', '#ffffff']
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#ff65a3', '#ffd700', '#ffffff']
    });
    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
  
  // Smooth scroll to Finale section after 5 seconds
  setTimeout(() => {
    // Attempt window scroll trigger
    window.scrollTo({
      top: document.getElementById("finale").offsetTop,
      behavior: 'smooth'
    });
  }, 4500);
}
