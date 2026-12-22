
/* ==========================================
   ANSHVERSE — LEVELS OF US
   Six-world playable platform game
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (!canvas || !ctx) {
  console.error("ANSHVERSE: Game canvas not found.");
} else {

const W = canvas.width;
const H = canvas.height;

const WORLD_LENGTH = 2450;
const GRAVITY = 0.62;
const SPEED = 4.5;
const JUMP = -12.5;

const progressKey = "anshverseCompleted";

let completedWorlds = Number(localStorage.getItem(progressKey)) || 0;
completedWorlds = Math.max(0, Math.min(6, completedWorlds));

let level = 0;
let frame = 0;
let camera = 0;
let coins = 0;
let lives = 3;
let invulnerable = 0;
let gameRunning = false;
let completed = false;
let animationId = null;
let countdown = 30;
let countdownActive = false;
let lastCountdownFrame = 0;

let platforms = [];
let hazards = [];
let collectibles = [];
let particles = [];

const keys = {
  left: false,
  right: false,
  jump: false
};

const worlds = [
  {
    name: "THE DISTANCE",
    subtitle: "Every mile brings us closer.",
    sky: "#2b1c30",
    ground: "#754154",
    accent: "#ffb5c4"
  },
  {
    name: "BAD NETWORK",
    subtitle: "Even bad signals cannot stop us.",
    sky: "#142c3b",
    ground: "#31566b",
    accent: "#9be8f5"
  },
  {
    name: "THE WAITING GAME",
    subtitle: "Some things are worth waiting for.",
    sky: "#171b38",
    ground: "#51446f",
    accent: "#e5c6ff"
  },
  {
    name: "OVERTHINKING VALLEY",
    subtitle: "Not every thought deserves your attention.",
    sky: "#252039",
    ground: "#55466d",
    accent: "#d7b8ff"
  },
  {
    name: "THE COUNTDOWN",
    subtitle: "The days are numbered.",
    sky: "#3b2630",
    ground: "#87503f",
    accent: "#ffd2a3"
  },
  {
    name: "THE WAY HOME",
    subtitle: "The best destination is each other.",
    sky: "#411a30",
    ground: "#96364c",
    accent: "#ffb5c4"
  }
];

const player = {
  x: 60,
  y: 250,
  w: 30,
  h: 42,
  vx: 0,
  vy: 0,
  grounded: false,
  facing: 1,
  walk: 0
};

/* ==========================================
   CAMPAIGN AND WORLD UNLOCKING
========================================== */

function updateCampaign() {
  completedWorlds = Number(localStorage.getItem(progressKey)) || 0;

  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");

  if (progressText) {
    progressText.textContent = completedWorlds + " / 6 WORLDS COMPLETED";
  }

  if (progressFill) {
    progressFill.style.width = (completedWorlds / 6 * 100) + "%";
  }

  for (let i = 1; i <= 6; i++) {
    const card = document.getElementById("worldCard" + i);
    const status = document.getElementById("worldStatus" + i);

    const unlocked = i <= completedWorlds + 1;
    const done = i <= completedWorlds;

    if (card) {
      card.classList.toggle("locked", !unlocked);
      card.classList.toggle("completed", done);
    }

    if (status) {
      status.textContent = done
        ? "COMPLETED ✓"
        : unlocked
          ? "PLAY WORLD →"
          : "LOCKED 🔒";
    }
  }
}

/* ==========================================
   START, RESTART AND EXIT
========================================== */

function startWorld(number) {
  number = Number(number);

  if (number < 1 || number > 6) return;

  if (number > completedWorlds + 1) {
    showMessage("Complete the previous world to unlock this one!");
    return;
  }

  level = number;
  createLevel();

  gameRunning = true;
  completed = false;

  const name = document.getElementById("worldName");
  if (name) name.textContent = worlds[level - 1].name;

  showMessage(worlds[level - 1].subtitle);

  const gameFrame = document.getElementById("gameFrame");
  if (gameFrame) {
    gameFrame.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  updateHUD();
  draw();
}

function startGame(number) {
  startWorld(number || 1);
}

function restartLevel() {
  if (!level) level = 1;
  startWorld(level);
}

function exitGame() {
  gameRunning = false;
  completed = false;

  keys.left = false;
  keys.right = false;
  keys.jump = false;

  showMessage("Choose a world to begin your journey.");
  updateCampaign();

  if (level) draw();
}

function showMessage(message) {
  const element = document.getElementById("gameMessage");
  if (element) element.textContent = message;
}

/* ==========================================
   LEVEL CREATION
========================================== */

function createLevel() {
  frame = 0;
  camera = 0;
  coins = 0;
  lives = 3;
  invulnerable = 0;
  completed = false;

  countdown = 30;
  countdownActive = false;
  lastCountdownFrame = 0;

  player.x = 60;
  player.y = 250;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.facing = 1;
  player.walk = 0;

  particles = [];
  hazards = [];
  collectibles = [];

  const layouts = {
    1: [
      [0,370,370],[450,330,170],[700,285,170],
      [960,340,180],[1230,290,180],[1510,340,170],
      [1770,280,180],[2040,330,410]
    ],
    2: [
      [0,370,350],[430,330,170],[690,285,170],
      [950,340,180],[1220,290,170],[1480,330,180],
      [1750,280,180],[2030,330,420]
    ],
    3: [
      [0,370,350],[430,330,170],[690,285,170],
      [950,340,180],[1220,290,170],[1480,330,180],
      [1750,280,180],[2030,330,420]
    ],
    4: [
      [0,370,350],[430,330,170],[690,285,170],
      [950,340,180],[1220,290,170],[1480,330,180],
      [1750,280,180],[2030,330,420]
    ],
    5: [
      [0,370,350],[430,330,170],[690,285,170],
      [950,340,180],[1220,290,170],[1480,330,180],
      [1750,280,180],[2030,330,420]
    ],
    6: [
      [0,370,350],[430,330,170],[690,285,170],
      [950,340,180],[1220,290,170],[1480,330,180],
      [1750,280,180],[2030,330,420]
    ]
  };

  platforms = layouts[level].map((p, i) => ({
    x: p[0],
    y: p[1],
    originalY: p[1],
    w: p[2],
    h: 18,
    phase: i * 45,
    moving: level === 3 && i > 0 && i < 7,
    disappearing: level === 3 && i % 2 === 0 && i > 1,
    visible: true
  }));

  // Floating hearts
  for (let i = 0; i < 17; i++) {
    collectibles.push({
      x: 250 + i * 130,
      y: 235 + Math.sin(i * 1.4) * 45,
      collected: false
    });
  }

  // Ground spikes
  for (let i = 0; i < 8; i++) {
    hazards.push({
      x: 530 + i * 240,
      y: 345,
      w: 30,
      h: 25,
      type: "spike",
      active: true
    });
  }

  // Bad network signals
  if (level === 2) {
    hazards = [];
    for (let i = 0; i < 9; i++) {
      hazards.push({
        x: 480 + i * 220,
        y: 245,
        w: 34,
        h: 34,
        type: "signal",
        phase: i * 40,
        active: true
      });
    }
  }

  // Moving clocks
  if (level === 3) {
    for (let i = 0; i < 5; i++) {
      hazards.push({
        x: 650 + i * 350,
        y: 220,
        w: 35,
        h: 35,
        type: "clock",
        phase: i * 45,
        active: true
      });
    }
  }

  // Shadow enemies
  if (level === 4) {
    for (let i = 0; i < 5; i++) {
      hazards.push({
        x: 750 + i * 330,
        y: 335,
        w: 34,
        h: 34,
        type: "shadow",
        phase: i * 40,
        active: true
      });
    }
  }

  // Trains
  if (level === 5) {
    for (let i = 0; i < 4; i++) {
      hazards.push({
        x: 700 + i * 440,
        y: 300,
        w: 75,
        h: 55,
        type: "train",
        phase: i * 60,
        active: true
      });
    }
  }

  // Final world
  if (level === 6) {
    for (let i = 0; i < 6; i++) {
      hazards.push({
        x: 520 + i * 300,
        y: 345,
        w: 30,
        h: 25,
        type: "spike",
        active: true
      });
    }
  }

  updateHUD();
}

/* ==========================================
   GAME PHYSICS
========================================== */

function update() {
  if (!gameRunning || completed) return;

  frame++;

  if (invulnerable > 0) invulnerable--;

  const previousY = player.y;
  const previousBottom = previousY + player.h;

  // Horizontal movement
  player.vx = 0;

  if (keys.left) {
    player.vx = -SPEED;
    player.facing = -1;
  }

  if (keys.right) {
    player.vx = SPEED;
    player.facing = 1;
  }

  player.x += player.vx;

  player.x = Math.max(0, Math.min(
    WORLD_LENGTH - player.w,
    player.x
  ));

  if (player.vx !== 0) {
    player.walk += 0.18;
  }

  // Jump only when standing on a platform
  if (keys.jump && player.grounded) {
    player.vy = JUMP;
    player.grounded = false;
  }

  player.vy += GRAVITY;
  player.vy = Math.min(player.vy, 14);

  player.y += player.vy;
  player.grounded = false;

  // World 3 countdown: reach the portal in time
  if (level === 3 && player.x > 1550 && !countdownActive) {
    countdownActive = true;
    lastCountdownFrame = frame;
    showMessage("30 SECONDS! REACH THE PORTAL!");
  }

  if (level === 3 && countdownActive && countdown > 0) {
    if (frame - lastCountdownFrame >= 60) {
      countdown--;
      lastCountdownFrame = frame;
    }

    if (countdown === 0) {
      showMessage("TIME'S UP! TRY THE FINAL SECTION AGAIN.");
      player.x = 1500;
      player.y = 200;
      player.vy = 0;
      player.vx = 0;
      countdown = 30;
      lastCountdownFrame = frame;
    }
  }

  // Moving and disappearing platforms
  platforms.forEach(p => {
    if (p.moving) {
      p.y = p.originalY + Math.sin(frame * 0.035 + p.phase) * 20;
    }

    p.visible = !p.disappearing ||
      Math.floor((frame + p.phase) / 70) % 2 === 0;

    if (!p.visible) return;

    const overlapsX =
      player.x + player.w > p.x &&
      player.x < p.x + p.w;

    const landing =
      player.vy >= 0 &&
      previousBottom <= p.y + 8 &&
      player.y + player.h >= p.y;

    if (overlapsX && landing) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  });

  // Falling off the level
  if (player.y > H + 80) {
    loseLife();
    return;
  }

  // Collect hearts
  collectibles.forEach(c => {
    if (c.collected) return;

    const dx = player.x + player.w / 2 - c.x;
    const dy = player.y + player.h / 2 - c.y;

    if (Math.hypot(dx, dy) < 28) {
      c.collected = true;
      coins++;
      createParticles(c.x, c.y, "#ffb4c3");
      updateHUD();
    }
  });

  // Hazards
  hazards.forEach(h => {
    if (!h.active) return;

    if (h.type === "signal") {
      h.y = 245 + Math.sin((frame + h.phase) * 0.045) * 65;
    }

    if (h.type === "clock") {
      h.y = 220 + Math.sin((frame + h.phase) * 0.04) * 45;
    }

    if (h.type === "shadow") {
      h.x += Math.sin((frame + h.phase) * 0.025) * 1.2;
    }

    if (h.type === "train") {
      h.x += Math.sin((frame + h.phase) * 0.025) * 2;
    }

    const hit =
      player.x + player.w - 5 > h.x &&
      player.x + 5 < h.x + h.w &&
      player.y + player.h - 4 > h.y &&
      player.y + 4 < h.y + h.h;

    if (!hit || invulnerable > 0) return;

    // Jump on enemies to defeat them
    if (
      (h.type === "shadow" || h.type === "train") &&
      player.vy > 0 &&
      previousBottom <= h.y + 12
    ) {
      h.active = false;
      player.y = h.y - player.h;
      player.vy = -8;
      createParticles(h.x, h.y, "#e8c4ff");
    } else {
      loseLife();
    }
  });

  if (!gameRunning) return;

  // Portal
  const portalX = WORLD_LENGTH - 145;
  const portalY = 260;

  const touchingPortal =
    player.x + player.w > portalX &&
    player.x < portalX + 65 &&
    player.y + player.h > portalY &&
    player.y < portalY + 110;

  if (touchingPortal) {
    completeLevel();
  }

  // Camera follows player
  camera = Math.max(0, Math.min(
    player.x - W * 0.35,
    WORLD_LENGTH - W
  ));

  updateParticles();
}

/* ==========================================
   LIVES AND CHECKPOINTS
========================================== */

function loseLife() {
  if (invulnerable > 0 || !gameRunning) return;

  lives--;
  updateHUD();

  if (lives <= 0) {
    gameRunning = false;
    showMessage("GAME OVER ❤️ PRESS RESTART TO TRY AGAIN.");
    return;
  }

  // Respawn on the nearest safe section
  player.x = Math.max(60, player.x - 180);
  player.y = 200;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;

  invulnerable = 100;

  showMessage("YOU FELL, BUT YOU'RE NOT OUT. KEEP GOING!");
}

/* ==========================================
   WORLD COMPLETION
========================================== */

function completeLevel() {
  if (completed) return;

  completed = true;
  gameRunning = false;

  if (level > completedWorlds) {
    completedWorlds = level;
    localStorage.setItem(progressKey, completedWorlds);
  }

  updateCampaign();

  const message = document.getElementById("gameMessage");

  if (level < 6) {
    if (message) {
      message.innerHTML =
        "WORLD COMPLETE! ❤️<br>" +
        "You collected " + coins + " hearts.<br>" +
        "<button onclick='startWorld(" + (level + 1) + ")'>NEXT WORLD →</button>";
    }
  } else {
    showFinalEnding();
  }

  draw();
}

function showFinalEnding() {
  const message = document.getElementById("gameMessage");

  if (message) {
    message.innerHTML =
      "❤️ YOU FOUND YOUR WAY ❤️<br>" +
      "LEVELS OF US: COMPLETE.<br>" +
      "The distance was the challenge. Finding each other was the reward.";
  }

  draw();
}

/* ==========================================
   HUD
========================================== */

function updateHUD() {
  const livesElement = document.getElementById("lives");
  const coinsElement = document.getElementById("coins");

  if (livesElement) livesElement.textContent = lives;
  if (coinsElement) coinsElement.textContent = coins;
}

/* ==========================================
   DRAWING
========================================== */

function draw() {
  if (!level) return;

  const theme = worlds[level - 1];

  ctx.clearRect(0, 0, W, H);

  drawBackground(theme);

  ctx.save();
  ctx.translate(-camera, 0);

  // Platforms
  platforms.forEach(p => {
    if (!p.visible) return;

    ctx.fillStyle = theme.ground;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 5);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.fillRect(p.x, p.y, p.w, 4);
  });

  // Hazards
  hazards.forEach(h => {
    if (h.active) drawHazard(h);
  });

  // Collectibles
  collectibles.forEach(c => {
    if (!c.collected) {
      drawHeart(
        c.x,
        c.y + Math.sin(frame * 0.06 + c.x) * 4,
        11
      );
    }
  });

  // Portal
  drawPortal(WORLD_LENGTH - 145, 260, theme);

  // Player
  if (invulnerable <= 0 || frame % 8 < 4) {
    drawAnsh();
  }

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = p.life / 30;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.restore();

  drawHUD(theme);

  if (level === 3) {
    ctx.fillStyle = "#fff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "right";

    ctx.fillText(
      countdownActive ? "TIME: " + countdown : "30 SECONDS",
      W - 20,
      28
    );
  }

  if (completed && level === 6) {
    drawFinalEnding();
  }
}

function drawBackground(theme) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, theme.sky);
  gradient.addColorStop(1, theme.ground);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Stars
  for (let i = 0; i < 65; i++) {
    const x = (i * 137 - camera * 0.15) % W;
    const y = (i * 67) % 240;

    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc(
      (x + W) % W,
      y,
      i % 3 === 0 ? 2 : 1,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Decorative clouds
  for (let i = 0; i < 7; i++) {
    const x = (i * 190 - camera * 0.25) % (W + 100);
    const cx = (x + W + 100) % (W + 100);
    const cy = 115 + i % 3 * 30;

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.arc(cx + 25, cy - 10, 25, 0, Math.PI * 2);
    ctx.arc(cx + 50, cy, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  if (level === 5) {
    ctx.fillStyle = "rgba(255,220,180,0.15)";
    ctx.fillRect(0, 385, W, 5);
    ctx.fillRect(0, 405, W, 5);
  }

  if (level === 6) {
    ctx.fillStyle = "rgba(255,180,160,0.12)";
    ctx.beginPath();
    ctx.arc(690, 250, 105, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHazard(h) {
  if (h.type === "signal") {
    ctx.font = "27px Arial";
    ctx.fillStyle = "#a9efff";
    ctx.fillText("📶", h.x, h.y + 25);
    return;
  }

  if (h.type === "clock") {
    ctx.fillStyle = "#e7d6ff";
    ctx.beginPath();
    ctx.arc(h.x + 17, h.y + 17, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#49345f";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(h.x + 17, h.y + 17);
    ctx.lineTo(h.x + 17, h.y + 7);
    ctx.moveTo(h.x + 17, h.y + 17);
    ctx.lineTo(h.x + 25, h.y + 21);
    ctx.stroke();
    return;
  }

  if (h.type === "shadow") {
    ctx.fillStyle = "#211a35";
    ctx.beginPath();
    ctx.ellipse(h.x + 17, h.y + 17, 18, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff9bb5";
    ctx.fillRect(h.x + 8, h.y + 11, 5, 4);
    ctx.fillRect(h.x + 22, h.y + 11, 5, 4);
    return;
  }

  if (h.type === "train") {
    ctx.fillStyle = "#d66c57";
    ctx.beginPath();
    ctx.roundRect(h.x, h.y, h.w, h.h, 8);
    ctx.fill();

    ctx.fillStyle = "#ffe3bd";
    ctx.fillRect(h.x + 10, h.y + 10, 15, 14);
    ctx.fillRect(h.x + 43, h.y + 10, 15, 14);
    return;
  }

  ctx.fillStyle = "#f4a3b4";
  ctx.beginPath();
  ctx.moveTo(h.x, h.y + h.h);
  ctx.lineTo(h.x + h.w / 2, h.y);
  ctx.lineTo(h.x + h.w, h.y + h.h);
  ctx.closePath();
  ctx.fill();
}

function drawHeart(x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 12, size / 12);

  ctx.fillStyle = "#ff9fb5";
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-17, -2, -10, -14, 0, -6);
  ctx.bezierCurveTo(10, -14, 17, -2, 0, 9);
  ctx.fill();

  ctx.restore();
}

function drawPortal(x, y, theme) {
  const pulse = Math.sin(frame * 0.07) * 4;

  ctx.save();

  ctx.shadowColor = theme.accent;
  ctx.shadowBlur = 20;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.ellipse(
    x + 32,
    y + 52,
    25 + pulse / 2,
    50 + pulse,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 52, 19, 43, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ==========================================
   ANSH CHARACTER
========================================== */

function drawAnsh() {
  const moving = Math.abs(player.vx) > 0;
  const bob = moving ? Math.sin(player.walk) * 2 : 0;

  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + bob);

  if (player.facing < 0) ctx.scale(-1, 1);

  const legMove = moving ? Math.sin(player.walk * 2) * 4 : 0;

  // Legs
  ctx.fillStyle = "#25202b";
  ctx.fillRect(-9, 29 + legMove, 7, 12);
  ctx.fillRect(2, 29 - legMove, 7, 12);

  // Shoes
  ctx.fillStyle = "#f0d6c6";
  ctx.fillRect(-11, 39 + legMove, 10, 4);
  ctx.fillRect(1, 39 - legMove, 10, 4);

  // Body
  ctx.fillStyle = "#7c263d";
  ctx.beginPath();
  ctx.roundRect(-12, 15, 24, 19, 6);
  ctx.fill();

  ctx.fillStyle = "#c85b72";
  ctx.fillRect(-3, 18, 6, 11);

  // Neck
  ctx.fillStyle = "#dca47f";
  ctx.fillRect(-4, 11, 8, 7);

  // Face
  ctx.fillStyle = "#e9b58f";
  ctx.beginPath();
  ctx.arc(0, 4, 12, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#211c20";
  ctx.beginPath();
  ctx.arc(0, 0, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -1, 5, 8);
  ctx.fillRect(7, -2, 5, 7);

  // Glasses
  ctx.strokeStyle = "#29232b";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(-5, 4, 5, 0, Math.PI * 2);
  ctx.arc(5, 4, 5, 0, Math.PI * 2);
  ctx.moveTo(0, 4);
  ctx.lineTo(0, 4);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = "#29232b";
  ctx.fillRect(-6, 3, 2, 3);
  ctx.fillRect(4, 3, 2, 3);

  // Smile
  ctx.strokeStyle = "#854d48";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(1, 8, 3, 0.1, 1.4);
  ctx.stroke();

  ctx.restore();
}

/* ==========================================
   PARTICLES
========================================== */

function createParticles(x, y, color) {
  for (let i = 0; i < 9; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5,
      life: 30,
      size: Math.random() * 4 + 2,
      color
    });
  }
}

function updateParticles() {
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
  });

  particles = particles.filter(p => p.life > 0);
}

/* ==========================================
   HUD
========================================== */

function drawHUD() {
  ctx.fillStyle = "rgba(20,10,25,0.55)";
  ctx.beginPath();
  ctx.roundRect(15, 15, 190, 38, 12);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px Arial";
  ctx.textAlign = "left";
  ctx.fillText("❤️ " + lives + "     ♥ " + coins, 28, 39);

  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(worlds[level - 1].name, W / 2, 28);
}

function drawFinalEnding() {
  ctx.fillStyle = "rgba(30,10,25,0.82)";
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";

  ctx.fillStyle = "#ffb6c7";
  ctx.font = "bold 32px Georgia";
  ctx.fillText("YOU FOUND YOUR WAY.", W / 2, 165);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px Arial";
  ctx.fillText("LEVELS OF US: COMPLETE", W / 2, 215);

  ctx.font = "15px Arial";
  ctx.fillText("The distance was the challenge.", W / 2, 260);
  ctx.fillText("Finding each other was the reward. ❤️", W / 2, 285);

  ctx.font = "13px Arial";
  ctx.fillStyle = "#ffcfda";
  ctx.fillText("THANK YOU FOR PLAYING ANSHVERSE", W / 2, 340);
}

/* ==========================================
   MAIN GAME LOOP
========================================== */

function gameLoop() {
  if (gameRunning) {
    update();
    draw();
  }

  animationId = requestAnimationFrame(gameLoop);
}

/* ==========================================
   KEYBOARD CONTROLS
========================================== */

document.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();

  if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
    e.preventDefault();
  }

  if (key === "arrowleft" || key === "a") keys.left = true;
  if (key === "arrowright" || key === "d") keys.right = true;

  if (key === "arrowup" || key === "w" || key === " ") {
    keys.jump = true;
  }
});

document.addEventListener("keyup", e => {
  const key = e.key.toLowerCase();

  if (key === "arrowleft" || key === "a") keys.left = false;
  if (key === "arrowright" || key === "d") keys.right = false;

  if (key === "arrowup" || key === "w" || key === " ") {
    keys.jump = false;
  }
});

window.addEventListener("blur", () => {
  keys.left = false;
  keys.right = false;
  keys.jump = false;
});

/* ==========================================
   MOBILE BUTTON CONTROLS
========================================== */

function setupTouchButton(id, key) {
  const button = document.getElementById(id);
  if (!button) return;

  button.addEventListener("pointerdown", e => {
    e.preventDefault();
    keys[key] = true;
    if (button.setPointerCapture) {
      button.setPointerCapture(e.pointerId);
    }
  });

  const release = e => {
    if (e) e.preventDefault();
    keys[key] = false;
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
  button.addEventListener("contextmenu", e => e.preventDefault());
}

setupTouchButton("leftBtn", "left");
setupTouchButton("rightBtn", "right");
setupTouchButton("jumpBtn", "jump");

/* ==========================================
   INITIALISE
========================================== */

updateCampaign();
updateHUD();
showMessage("Choose a world to begin your journey.");

animationId = requestAnimationFrame(gameLoop);

// Keep functions accessible to the HTML onclick buttons
window.startWorld = startWorld;
window.startGame = startGame;
window.restartLevel = restartLevel;
window.exitGame = exitGame;

}
