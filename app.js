/* ==========================================================================
   CUSTOMIZE YOUR SURPRISE HERE
   Edit the names, notes, and final message below to make it 100% yours!
   ========================================================================== */
const LOVE_CONFIG = {
  recipientName: "My Love",
  senderName: "Yours",
  jarNotes: [
    "Every time you laugh, my whole day gets instantly better.",
    "I love the way your eyes light up when you talk about things you care about.",
    "Even on busy or quiet days, you are still my favorite thought.",
    "Thank you for being so patient, warm, and wonderfully you.",
    "I notice all the little things you do, and I appreciate every single one.",
    "You make ordinary moments feel like my favorite memories.",
    "No matter how tired I am, talking to you always feels like home.",
    "I am so lucky that I get to love you."
  ],
  flipNotes: [
    {
      icon: "☀️",
      title: "Your Smile",
      message: "It is genuinely my favorite sight in the world. It fixes my mood in seconds."
    },
    {
      icon: "💝",
      title: "How You Care",
      message: "The way you care about the people around you makes me admire you more every day."
    },
    {
      icon: "☕",
      title: "Our Quiet Moments",
      message: "Even doing nothing at all with you beats doing anything with anyone else."
    },
    {
      icon: "✨",
      title: "Your Little Quirks",
      message: "Every tiny habit and expression you have is something I secretly adore."
    },
    {
      icon: "🌙",
      title: "Late Night Talks",
      message: "I could stay up talking to you about everything and nothing and never get bored."
    },
    {
      icon: "💌",
      title: "My Promise",
      message: "I want to keep making things for you and showing you how loved you are."
    }
  ],
  scratchSecret: "Good for 1 giant hug, forehead kisses & your favorite treat!",
  finalMessage: "I love you so much.",
  finalLetter:
    "Thank you for being you, for making every ordinary day feel warmer, and for letting me love you. This little page is just a tiny piece of how much you mean to me."
};

/* ==========================================================================
   STATE & GENTLE SOUND
   ========================================================================== */
const state = {
  soundEnabled: true,
  lastJarIndex: 0
};

let audioCtx = null;

function playTone(freq, duration = 0.16, type = "sine", volume = 0.06) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors on restricted browsers
  }
}

function playCelebrationChord() {
  [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
    setTimeout(() => playTone(n, 0.35, "triangle", 0.07), idx * 95);
  });
}

function speakCartoonLove() {
  if (!state.soundEnabled || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("I love you so much!");
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) =>
      /en/i.test(v.lang) && /(samantha|zira|google|female|aria|jenny)/i.test(v.name)
    ) || voices.find((v) => /en/i.test(v.lang));
    if (preferred) utterance.voice = preferred;
    utterance.pitch = 1.85;
    utterance.rate = 1.05;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors on unsupported browsers
  }
}

function applyPersonalization() {
  document.querySelectorAll("[data-recipient]").forEach((el) => {
    el.textContent = LOVE_CONFIG.recipientName;
  });
  document.querySelectorAll("[data-sender]").forEach((el) => {
    el.textContent = LOVE_CONFIG.senderName;
  });
  const finaleTitle = document.getElementById("finale-title");
  const finaleLetter = document.getElementById("finale-letter");
  const scratchText = document.getElementById("scratch-secret-text");
  if (finaleTitle) finaleTitle.textContent = LOVE_CONFIG.finalMessage;
  if (finaleLetter) finaleLetter.textContent = LOVE_CONFIG.finalLetter;
  if (scratchText) scratchText.textContent = LOVE_CONFIG.scratchSecret;
}

/* ==========================================================================
   AMBIENT FLOATING HEARTS + BURST PARTICLES CANVAS
   ========================================================================== */
const canvas = document.getElementById("hearts-canvas");
const ctx = canvas.getContext("2d");
const particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function createParticle(x, y, isBurst = false) {
  const colors = ["#e85d75", "#f28498", "#d4a359", "#ff9ebb", "#c93b56"];
  return {
    x: x ?? Math.random() * canvas.width,
    y: y ?? canvas.height + 20,
    size: isBurst ? 10 + Math.random() * 12 : 8 + Math.random() * 10,
    vx: isBurst ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 0.6,
    vy: isBurst ? -(2 + Math.random() * 5) : -(0.45 + Math.random() * 0.85),
    alpha: isBurst ? 1 : 0.18 + Math.random() * 0.25,
    decay: isBurst ? 0.015 : 0.0005,
    color: colors[Math.floor(Math.random() * colors.length)],
    wobble: Math.random() * Math.PI * 2
  };
}

for (let i = 0; i < 16; i++) {
  particles.push(createParticle(Math.random() * window.innerWidth, Math.random() * window.innerHeight));
}

function spawnHeartBurst(x, y, count = 18) {
  for (let i = 0; i < count; i++) {
    particles.push(createParticle(x, y, true));
  }
}

function drawHeartShape(c, x, y, size, color, alpha) {
  c.save();
  c.globalAlpha = Math.max(0, alpha);
  c.fillStyle = color;
  c.translate(x, y);
  c.beginPath();
  const s = size * 0.5;
  c.moveTo(0, s * 0.4);
  c.bezierCurveTo(0, -s * 0.4, -s * 1.1, -s * 0.4, -s * 1.1, s * 0.3);
  c.bezierCurveTo(-s * 1.1, s * 0.95, 0, s * 1.3, 0, s * 1.65);
  c.bezierCurveTo(0, s * 1.3, s * 1.1, s * 0.95, s * 1.1, s * 0.3);
  c.bezierCurveTo(s * 1.1, -s * 0.4, 0, -s * 0.4, 0, s * 0.4);
  c.fill();
  c.restore();
}

function animateHearts() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (particles.length < 22 && Math.random() < 0.05) {
    particles.push(createParticle());
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.wobble += 0.03;
    p.x += p.vx + Math.sin(p.wobble) * 0.25;
    p.y += p.vy;
    p.alpha -= p.decay;
    drawHeartShape(ctx, p.x, p.y, p.size, p.color, p.alpha);
    if (p.alpha <= 0 || p.y < -40) particles.splice(i, 1);
  }
  requestAnimationFrame(animateHearts);
}
animateHearts();

/* ==========================================================================
   ENVELOPE & SOUND
   ========================================================================== */
function setupEnvelope() {
  const screen = document.getElementById("envelope-screen");
  const btn = document.getElementById("open-envelope-btn");
  if (!screen || !btn) return;

  btn.addEventListener("click", () => {
    btn.classList.add("opening");
    playCelebrationChord();
    const rect = btn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
    setTimeout(() => screen.classList.add("is-opened"), 620);
  });
}

function setupSoundToggle() {
  const btn = document.getElementById("sound-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    btn.textContent = state.soundEnabled ? "🔊" : "🔇";
    btn.title = state.soundEnabled ? "Sound: On" : "Sound: Off";
    if (state.soundEnabled) playTone(587.33, 0.14);
  });
}

/* ==========================================================================
   NOTE DRAWER
   ========================================================================== */
function setupLoveJar() {
  const drawBtn = document.getElementById("draw-jar-btn");
  const quoteEl = document.getElementById("jar-quote");
  const displayEl = document.getElementById("jar-note-display");
  if (!drawBtn || !quoteEl || !displayEl) return;

  drawBtn.addEventListener("click", (e) => {
    let idx;
    do {
      idx = Math.floor(Math.random() * LOVE_CONFIG.jarNotes.length);
    } while (idx === state.lastJarIndex && LOVE_CONFIG.jarNotes.length > 1);
    state.lastJarIndex = idx;

    quoteEl.textContent = `“${LOVE_CONFIG.jarNotes[idx]}”`;
    displayEl.classList.remove("pop");
    void displayEl.offsetWidth;
    displayEl.classList.add("pop");

    playTone(659.25, 0.16);
    if (e.clientX) spawnHeartBurst(e.clientX, e.clientY, 10);
  });
}

/* ==========================================================================
   FLIP NOTE CARDS
   ========================================================================== */
function renderFlipNotes() {
  const grid = document.getElementById("notes-grid");
  if (!grid) return;
  grid.innerHTML = "";

  LOVE_CONFIG.flipNotes.forEach((note) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "note-card";
    card.setAttribute("aria-pressed", "false");
    card.innerHTML = `
      <div class="note-card-inner">
        <div class="note-face note-front">
          <span class="note-front-icon">${note.icon}</span>
          <span class="note-front-title">${note.title}</span>
          <span class="note-front-tap">Tap to read ♥</span>
        </div>
        <div class="note-face note-back">
          <p class="note-back-text">${note.message}</p>
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      playTone(flipped ? 587.33 : 440, 0.14);
    });

    grid.appendChild(card);
  });
}

/* ==========================================================================
   CATCH 8 HEARTS MINI-GAME
   ========================================================================== */
function setupCatchGame() {
  const arena = document.getElementById("catch-arena");
  const overlay = document.getElementById("catch-overlay");
  const startBtn = document.getElementById("start-catch-btn");
  const statusEl = document.getElementById("catch-status");
  if (!arena || !overlay || !startBtn || !statusEl) return;

  const targetGoal = 8;
  const cuteWords = ["Sweet!", "Mine!", "Cutie!", "Always!", "Yours!", "Adore you!"];
  const heartIcons = ["💖", "💗", "💘", "💝", "❤️"];
  let score = 0;
  let spawnInterval = null;
  let active = false;

  function spawnTarget() {
    if (!active) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "floating-target";
    btn.textContent = heartIcons[Math.floor(Math.random() * heartIcons.length)];

    const maxLeft = Math.max(20, arena.clientWidth - 56);
    btn.style.left = `${10 + Math.random() * (maxLeft - 10)}px`;
    btn.style.top = `${arena.clientHeight}px`;

    let y = arena.clientHeight;
    const speed = 1.4 + Math.random() * 1.3;

    const moveTimer = setInterval(() => {
      if (!active || !btn.isConnected) {
        clearInterval(moveTimer);
        return;
      }
      y -= speed;
      btn.style.top = `${y}px`;
      if (y < -52) {
        clearInterval(moveTimer);
        btn.remove();
      }
    }, 20);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!active) return;
      clearInterval(moveTimer);

      const word = document.createElement("span");
      word.className = "catch-pop-word";
      word.textContent = cuteWords[Math.floor(Math.random() * cuteWords.length)];
      word.style.left = btn.style.left;
      word.style.top = btn.style.top;
      arena.appendChild(word);
      setTimeout(() => word.remove(), 800);

      btn.remove();
      score += 1;
      statusEl.textContent = `${score} / ${targetGoal} ♥`;
      playTone(520 + score * 38, 0.12);

      if (score >= targetGoal) finishCatchGame();
    });

    arena.appendChild(btn);
  }

  function finishCatchGame() {
    active = false;
    clearInterval(spawnInterval);
    arena.querySelectorAll(".floating-target").forEach((el) => el.remove());
    statusEl.textContent = "Done! ♥";
    statusEl.classList.add("is-done");
    playCelebrationChord();

    overlay.innerHTML = `
      <div>
        <p class="handwritten" style="font-size:1.6rem;margin-bottom:0.6rem;">You caught them all! ♥</p>
        <button id="replay-catch-btn" class="btn btn-secondary btn-sm">Play Again</button>
      </div>
    `;
    overlay.classList.remove("hidden");
    document.getElementById("replay-catch-btn")?.addEventListener("click", startCatchGame);
  }

  function startCatchGame() {
    score = 0;
    active = true;
    statusEl.textContent = `0 / ${targetGoal} ♥`;
    statusEl.classList.remove("is-done");
    overlay.classList.add("hidden");
    arena.querySelectorAll(".floating-target").forEach((el) => el.remove());

    clearInterval(spawnInterval);
    spawnTarget();
    spawnInterval = setInterval(spawnTarget, 680);
  }

  startBtn.addEventListener("click", startCatchGame);
}

/* ==========================================================================
   DIGITAL SCRATCH-OFF CARD
   ========================================================================== */
function setupScratchCard() {
  const scratchCanvas = document.getElementById("scratch-canvas");
  const resetBtn = document.getElementById("reset-scratch-btn");
  if (!scratchCanvas) return;

  const sc = scratchCanvas.getContext("2d", { willReadFrequently: true });
  let isDrawing = false;
  let revealed = false;

  function drawFoil() {
    revealed = false;
    scratchCanvas.classList.remove("is-revealed");
    sc.globalCompositeOperation = "source-over";
    const grad = sc.createLinearGradient(0, 0, scratchCanvas.width, scratchCanvas.height);
    grad.addColorStop(0, "#f6b2c0");
    grad.addColorStop(0.5, "#e87e95");
    grad.addColorStop(1, "#f4a3b5");
    sc.fillStyle = grad;
    sc.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);

    // Subtle polka-dot foil texture
    sc.fillStyle = "rgba(255, 255, 255, 0.25)";
    for (let x = 18; x < scratchCanvas.width; x += 28) {
      for (let y = 18; y < scratchCanvas.height; y += 28) {
        sc.beginPath();
        sc.arc(x, y, 3, 0, Math.PI * 2);
        sc.fill();
      }
    }

    sc.fillStyle = "#ffffff";
    sc.font = "700 20px 'Plus Jakarta Sans', sans-serif";
    sc.textAlign = "center";
    sc.textBaseline = "middle";
    sc.fillText("✨ Scratch here ♥ ✨", scratchCanvas.width / 2, scratchCanvas.height / 2);
  }

  function getPos(e) {
    const rect = scratchCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * scratchCanvas.width,
      y: ((clientY - rect.top) / rect.height) * scratchCanvas.height
    };
  }

  function scratchAt(e) {
    if (!isDrawing || revealed) return;
    const { x, y } = getPos(e);
    sc.globalCompositeOperation = "destination-out";
    sc.beginPath();
    sc.arc(x, y, 22, 0, Math.PI * 2);
    sc.fill();
  }

  function checkRevealProgress() {
    if (revealed) return;
    const pixels = sc.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    // Sample every 16th pixel for fast mobile performance
    for (let i = 3; i < pixels.length; i += 64) {
      if (pixels[i] === 0) cleared += 1;
    }
    const totalSampled = pixels.length / 64;
    if (cleared / totalSampled > 0.48) {
      revealed = true;
      scratchCanvas.classList.add("is-revealed");
      playCelebrationChord();
      const rect = scratchCanvas.getBoundingClientRect();
      spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
    }
  }

  scratchCanvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    scratchCanvas.setPointerCapture(e.pointerId);
    scratchAt(e);
  });
  scratchCanvas.addEventListener("pointermove", scratchAt);
  scratchCanvas.addEventListener("pointerup", () => {
    isDrawing = false;
    checkRevealProgress();
  });
  scratchCanvas.addEventListener("pointercancel", () => {
    isDrawing = false;
  });

  resetBtn?.addEventListener("click", () => {
    drawFoil();
    playTone(523.25, 0.12);
  });

  drawFoil();
}

/* ==========================================================================
   PLAYFUL RUNAWAY "NO" QUESTION
   ========================================================================== */
function setupRunawayQuestion() {
  const arena = document.getElementById("question-arena");
  const yesBtn = document.getElementById("yes-btn");
  const noBtn = document.getElementById("no-btn");
  const subEl = document.getElementById("question-sub");
  if (!arena || !yesBtn || !noBtn || !subEl) return;

  const noPrompts = [
    "Are you sure? 🥺",
    "Nice try! 😜",
    "Wrong button! ♥",
    "Haha nope!",
    "Just tap Yes! 💖"
  ];
  let dodges = 0;

  function dodge(e) {
    e.preventDefault();
    dodges += 1;
    playTone(392, 0.08);

    const maxX = Math.max(10, arena.clientWidth - noBtn.offsetWidth - 16);
    const maxY = Math.max(10, arena.clientHeight - noBtn.offsetHeight - 16);
    noBtn.style.position = "absolute";
    noBtn.style.left = `${8 + Math.random() * maxX}px`;
    noBtn.style.top = `${8 + Math.random() * maxY}px`;
    noBtn.textContent = noPrompts[dodges % noPrompts.length];

    const scale = Math.min(1.45, 1 + dodges * 0.08);
    yesBtn.style.transform = `scale(${scale})`;
  }

  noBtn.addEventListener("pointerenter", dodge);
  noBtn.addEventListener("click", dodge);

  yesBtn.addEventListener("click", (e) => {
    playCelebrationChord();
    spawnHeartBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 28);
    subEl.textContent = "Hehe I knew it! You mean the world to me too ♥";
    noBtn.style.display = "none";
    yesBtn.style.transform = "scale(1.06)";
    yesBtn.textContent = "Forever My Favorite 💖";
  });
}

/* ==========================================================================
   FINAL 3x3 HEART PUZZLE
   ========================================================================== */
function drawHeartArtwork(targetCanvas) {
  const c = targetCanvas.getContext("2d");
  const w = targetCanvas.width;
  const h = targetCanvas.height;

  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#fff1f4");
  bg.addColorStop(0.5, "#ffe0e8");
  bg.addColorStop(1, "#ffd3df");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);

  c.fillStyle = "rgba(212, 163, 89, 0.18)";
  c.beginPath();
  c.arc(0, 0, w * 0.22, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(w, h, w * 0.22, 0, Math.PI * 2);
  c.fill();

  c.fillStyle = "rgba(232, 93, 117, 0.14)";
  c.beginPath();
  c.arc(w, 0, w * 0.16, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(0, h, w * 0.16, 0, Math.PI * 2);
  c.fill();

  const halo = c.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.44);
  halo.addColorStop(0, "rgba(255, 255, 255, 0.9)");
  halo.addColorStop(1, "rgba(255, 255, 255, 0)");
  c.fillStyle = halo;
  c.fillRect(0, 0, w, h);

  c.save();
  c.translate(w / 2, h * 0.34);
  const s = w * 0.24;
  const heartGrad = c.createLinearGradient(-s, -s, s, s * 1.8);
  heartGrad.addColorStop(0, "#ff758f");
  heartGrad.addColorStop(0.55, "#e85d75");
  heartGrad.addColorStop(1, "#c93b56");

  c.shadowColor = "rgba(201, 59, 86, 0.35)";
  c.shadowBlur = w * 0.06;
  c.shadowOffsetY = w * 0.025;
  c.fillStyle = heartGrad;

  c.beginPath();
  c.moveTo(0, s * 0.35);
  c.bezierCurveTo(0, -s * 0.45, -s * 1.25, -s * 0.45, -s * 1.25, s * 0.35);
  c.bezierCurveTo(-s * 1.25, s * 1.05, 0, s * 1.48, 0, s * 1.85);
  c.bezierCurveTo(0, s * 1.48, s * 1.25, s * 1.05, s * 1.25, s * 0.35);
  c.bezierCurveTo(s * 1.25, -s * 0.45, 0, -s * 0.45, 0, s * 0.35);
  c.fill();

  c.shadowColor = "transparent";
  c.fillStyle = "rgba(255, 255, 255, 0.32)";
  c.beginPath();
  c.ellipse(-s * 0.52, s * 0.16, s * 0.24, s * 0.13, -0.55, 0, Math.PI * 2);
  c.fill();
  c.restore();

  const sparkles = [
    [0.2, 0.22, 0.032],
    [0.82, 0.24, 0.028],
    [0.18, 0.78, 0.026],
    [0.82, 0.76, 0.034]
  ];
  c.fillStyle = "#d4a359";
  sparkles.forEach(([rx, ry, rs]) => {
    const sx = w * rx;
    const sy = h * ry;
    const r = w * rs;
    c.beginPath();
    c.moveTo(sx, sy - r);
    c.quadraticCurveTo(sx, sy, sx + r, sy);
    c.quadraticCurveTo(sx, sy, sx, sy + r);
    c.quadraticCurveTo(sx, sy, sx - r, sy);
    c.quadraticCurveTo(sx, sy, sx, sy - r);
    c.fill();
  });
}

function setupFinalPuzzle() {
  const board = document.getElementById("puzzle-board");
  const previewCanvas = document.getElementById("puzzle-preview-canvas");
  const shuffleBtn = document.getElementById("puzzle-shuffle-btn");
  const modal = document.getElementById("finale-modal");
  const closeModalBtn = document.getElementById("close-finale-btn");
  const replayBtn = document.getElementById("replay-puzzle-btn");
  const hugBtn = document.getElementById("send-hug-btn");
  const coupleSvg = document.querySelector(".couple-svg");
  if (!board || !previewCanvas) return;

  drawHeartArtwork(previewCanvas);

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = 360;
  sourceCanvas.height = 360;
  drawHeartArtwork(sourceCanvas);

  let order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let selectedIndex = null;
  let solved = false;

  function shuffleOrder() {
    order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    // Perform 5 random swaps so the puzzle is fun and solvable in ~4-5 taps on mobile
    for (let s = 0; s < 5; s++) {
      const a = Math.floor(Math.random() * 9);
      let b = Math.floor(Math.random() * 9);
      while (b === a) b = Math.floor(Math.random() * 9);
      [order[a], order[b]] = [order[b], order[a]];
    }
    if (order.every((v, i) => v === i)) {
      [order[0], order[8]] = [order[8], order[0]];
    }
    selectedIndex = null;
    solved = false;
    board.classList.remove("is-solved");
    renderBoard();
  }

  function renderBoard() {
    board.innerHTML = "";
    const tileSize = 120;

    order.forEach((pieceIndex, slotIndex) => {
      const tileBtn = document.createElement("button");
      tileBtn.type = "button";
      tileBtn.className = "puzzle-tile";
      if (selectedIndex === slotIndex) tileBtn.classList.add("selected");
      tileBtn.setAttribute("aria-label", `Puzzle tile ${slotIndex + 1}`);

      const tileCanvas = document.createElement("canvas");
      tileCanvas.width = tileSize;
      tileCanvas.height = tileSize;
      const tc = tileCanvas.getContext("2d");

      const sx = (pieceIndex % 3) * tileSize;
      const sy = Math.floor(pieceIndex / 3) * tileSize;
      tc.drawImage(sourceCanvas, sx, sy, tileSize, tileSize, 0, 0, tileSize, tileSize);

      tileBtn.appendChild(tileCanvas);
      tileBtn.addEventListener("click", () => handleTileClick(slotIndex));
      board.appendChild(tileBtn);
    });
  }

  function handleTileClick(slotIndex) {
    if (solved) return;

    if (selectedIndex === null) {
      selectedIndex = slotIndex;
      playTone(523.25, 0.09);
      renderBoard();
      return;
    }

    if (selectedIndex === slotIndex) {
      selectedIndex = null;
      renderBoard();
      return;
    }

    const temp = order[selectedIndex];
    order[selectedIndex] = order[slotIndex];
    order[slotIndex] = temp;
    selectedIndex = null;
    playTone(622.25, 0.11);
    renderBoard();

    if (order.every((val, idx) => val === idx)) onPuzzleSolved();
  }

  function onPuzzleSolved() {
    solved = true;
    board.classList.add("is-solved");
    playCelebrationChord();
    speakCartoonLove();

    spawnHeartBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, 42);
    setTimeout(() => {
      spawnHeartBurst(window.innerWidth * 0.3, window.innerHeight * 0.5, 25);
      spawnHeartBurst(window.innerWidth * 0.7, window.innerHeight * 0.5, 25);
    }, 260);

    setTimeout(() => {
      if (modal) modal.hidden = false;
    }, 520);
  }

  shuffleBtn?.addEventListener("click", () => {
    shuffleOrder();
    playTone(440, 0.1);
  });

  closeModalBtn?.addEventListener("click", () => {
    if (modal) modal.hidden = true;
  });

  replayBtn?.addEventListener("click", () => {
    if (modal) modal.hidden = true;
    shuffleOrder();
  });

  hugBtn?.addEventListener("click", () => {
    playCelebrationChord();
    speakCartoonLove();
    spawnHeartBurst(window.innerWidth * 0.5, window.innerHeight * 0.42, 48);
    if (coupleSvg) {
      coupleSvg.classList.remove("is-hugging");
      void coupleSvg.offsetWidth;
      coupleSvg.classList.add("is-hugging");
    }
    hugBtn.textContent = "Warm Hug Sent! 🤗♥";
  });

  shuffleOrder();
}

/* ==========================================================================
   INITIALIZE
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  applyPersonalization();
  setupEnvelope();
  setupSoundToggle();
  setupLoveJar();
  renderFlipNotes();
  setupCatchGame();
  setupScratchCard();
  setupRunawayQuestion();
  setupFinalPuzzle();
});
