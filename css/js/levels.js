
/* ==========================================
   ANSHVERSE — LEVELS OF US
   Complete six-world platform game
========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

let gameRunning = false;
let animationId = null;
let level = 1;
let frame = 0;
let worldTime = 0;
let camera = 0;

let coins = 0;
let lives = 3;
let invulnerable = 0;
let completed = false;

let countdown = 30;
let countdownActive = false;
let gateOpen = false;

let platforms = [];
let hazards = [];
let collectibles = [];
let particles = [];

const WORLD_LENGTH = 2450;
const GRAVITY = 0.65;
const SPEED = 4.2;
const JUMP = -12.5;

const keys = {
  left: false,
  right: false,
  jump: false
};

const worlds = [
  {
    name: "THE DISTANCE",
    subtitle: "Every mile brings us closer.",
    color: "#9b5266",
    sky: "#2b1c30",
    ground: "#754154",
    accent: "#ffb5c4"
  },
  {
    name: "BAD NETWORK",
    subtitle: "Even bad signals cannot stop us.",
    color: "#527b91",
    sky: "#142c3b",
    ground: "#31566b",
    accent: "#9be8f5"
  },
  {
    name: "THE WAITING GAME",
    subtitle: "Some things are worth waiting for.",
    color: "#8b6b9e",
    sky: "#171b38",
    ground: "#51446f",
    accent: "#e5c6ff"
  },
  {
    name: "OVERTHINKING VALLEY",
    subtitle: "Not every thought deserves your attention.",
    color: "#76628f",
    sky: "#252039",
    ground: "#55466d",
    accent: "#d7b8ff"
  },
  {
    name: "THE COUNTDOWN",
    subtitle: "The days are numbered.",
    color: "#b46b52",
    sky: "#3b2630",
    ground: "#87503f",
    accent: "#ffd2a3"
  },
  {
    name: "THE WAY HOME",
    subtitle: "The best destination is each other.",
    color: "#b53e54",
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

const progressKey = "anshverseCompleted";

let completedWorlds = Number(localStorage.getItem(progressKey)) || 0;

/* ==========================================
   CAMPAIGN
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

function startWorld(number) {
  if (number > completedWorlds + 1) {
    showMessage("Complete the previous world to unlock this one!");
    return;
  }

  level = number;
  createLevel();

  const gameFrame = document.getElementById("gameFrame");
  if (gameFrame) {
    gameFrame.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  gameRunning = true;
  completed = false;

  const message = document.getElementById("gameMessage");
  if (message) {
    message.textContent = worlds[level - 1].subtitle;
  }

  const name = document.getElementById("worldName");
  if (name) {
    name.textContent = worlds[level - 1].name;
  }

  if (!animationId) {
    gameLoop();
  }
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

  const message = document.getElementById("gameMessage");
  if (message) message.textContent = "Choose a world to begin your journey.";

  updateCampaign();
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
  worldTime = 0;
  camera = 0;

  coins = 0;
  lives = 3;
  invulnerable = 0;
  completed = false;

  countdown = 30;
  countdownActive = false;
  gateOpen = false;

  player.x = 60;
  player.y = 250;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.walk = 0;

  particles = [];
  hazards = [];
  collectibles = [];

  const layouts = {
    1: [
      [0, 370, 370], [450, 330, 170],
      [700, 285, 170], [960, 340, 180],
      [1230, 290, 180], [1510, 340, 170],
      [1770, 280, 180], [2040, 330, 420]
    ],

    2: [
      [0, 370, 330], [410, 320, 160],
      [650, 280, 170], [900, 340, 170],
      [1160, 290, 170], [1410, 330, 180],
      [1680, 270, 170], [1930, 320, 530]
    ],

    3: [
      [0, 370, 340], [410, 320, 150],
      [650, 275, 150], [900, 330, 150],
      [1150, 280, 150], [1400, 330, 150],
      [1650, 275, 150], [1900, 320, 560]
    ],

    4: [
      [0, 370, 330], [410, 320, 160],
      [660, 270, 150], [900, 330, 160],
      [1160, 280, 150], [1410, 320, 170],
      [1680, 270, 170], [1940, 320, 520]
    ],

    5: [
      [0, 370, 350], [430, 320, 160],
      [680, 280, 150], [920, 330, 160],
      [1180, 270, 160], [1430, 320, 170],
      [1700, 270, 170], [1970, 320, 490]
    ],

    6: [
      [0, 370, 350], [430, 320, 160],
      [680, 275, 170], [940, 325, 160],
      [1190, 270, 170], [1450, 320, 160],
      [1710, 270, 170], [1980, 320, 480]
    ]
  };

  platforms = layouts[level].map((p, i) => ({
    x: p[0],
    y: p[1],
    w: p[2],
    h: 18,
    originalY: p[1],
    phase: i * 45,
    moving: level === 3 && i > 0 && i < 7,
    disappearing: level === 3 && i % 2 === 0 && i > 1,
    visible: true
  }));

  // Collectible hearts
  for (let i = 0; i < 18; i++) {
    const x = 250 + i * 125;

    collectibles.push({
      x,
      y: 205 + Math.sin(i) * 65,
      collected: false
    });
  }

  // Hazards
  for (let i = 0; i < 9; i++) {
    hazards.push({
      x: 520 + i * 220,
      y: 345,
      w: 32,
      h: 25,
      type: level === 2 ? "signal" : "spike",
      phase: i * 30,
      active: true
    });
  }

  // World 3 clock hazards
  if (level === 3) {
    for (let i = 0; i < 5; i++) {
      hazards.push({
        x: 600 + i * 350,
        y: 220,
        w: 35,
        h: 35,
        type: "clock",
        phase: i * 45,
        active: true
      });
    }
  }

  // World 4 shadow enemies
  if (level === 4) {
    for (let i = 0; i < 4; i++) {
      hazards.push({
        x: 750 + i * 400,
        y: 335,
        w: 34,
        h: 34,
        type: "shadow",
        phase: i * 40,
        active: true
      });
    }
  }

  // World 5 train hazards
  if (level === 5) {
    for (let i = 0; i < 4; i++) {
      hazards.push({
        x: 700 + i * 450,
        y: 300,
        w: 70,
        h: 55,
        type: "train",
        phase: i * 60,
        active: true
      });
    }
  }

  // World 6 final challenge
  if (level === 6) {
    for (let i = 0; i < 5; i++) {
      hazards.push({
        x: 650 + i * 350,
        y: 340,
        w: 30,
        h: 25,
        type: "spike",
        phase: i * 20,
        active: true
      });
    }
  }

  updateHUD();
}

/* ==========================================
   PLAYER MOVEMENT AND PHYSICS
========================================== */

function update() {
  if (!gameRunning || completed) return;

  frame++;
  worldTime++;

  const previousY = player.y;

  if (invulnerable > 0) invulnerable--;

  player.vx = 0;

  if (keys.left) {
    player.vx = -SPEED;
    player.facing = -1;
    player.walk += 0.15;
  }

  if (keys.right) {
    player.vx = SPEED;
    player.facing = 1;
    player.walk += 0.15;
  }

  player.x += player.vx;

  if (player.x < 0) player.x = 0;
  if (player.x > WORLD_LENGTH - player.w) {
    player.x = WORLD_LENGTH - player.w;
  }

  if (keys.jump && player.grounded) {
    player.vy = JUMP;
    player.grounded = false;
  }

  player.vy += GRAVITY;
  if (player.vy > 14) player.vy = 14;

  player.y += player.vy;
  player.grounded = false;

  // World 3 countdown starts in the final stretch
  if (level === 3 && player.x > 1650 && !countdownActive) {
    countdownActive = true;
    showMessage("THE FINAL COUNTDOWN HAS BEGUN. Reach the portal!");
  }

  if (level === 3 && countdownActive && !gateOpen) {
    if (frame % 60 === 0 && countdown > 0) {
      countdown--;
    }

    if (countdown <= 0) {
      gateOpen = true;
      showMessage("THE WAIT IS OVER. THE GATE IS OPEN!");
    }
  }

  // Platform movement and collisions
  platforms.forEach(p => {
    if (level === 3 && p.moving) {
      p.y = p.originalY + Math.sin(frame * 0.045 + p.phase) * 22;
    }

    let visible = true;

    if (level === 3 && p.disappearing) {
      visible = Math.floor((frame + p.phase) / 55) % 2 === 0;
    }

    p.visible = visible;

    if (!visible) return;

    const wasAbove = previousY + player.h <= p.y + 5;

    if (
      wasAbove &&
      player.y + player.h >= p.y &&
      player.x + player.w > p.x &&
      player.x < p.x + p.w &&
      player.vy >= 0
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  });

  // Falling off the map
  if (player.y > H + 100) {
    loseLife();
  }

  // Collect hearts
  collectibles.forEach(c => {
    if (c.collected) return;

    const dx = player.x + player.w / 2 - c.x;
    const dy = player.y + player.h / 2 - c.y;

    if (Math.sqrt(dx * dx + dy * dy) < 28) {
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
      h.y = 240 + Math.sin((frame + h.phase) * 0.06) * 75;
    }

    if (h.type === "clock") {
      h.y = 220 + Math.sin((frame + h.phase) * 0.05) * 55;
    }

    if (h.type === "shadow") {
      h.x += Math.sin((frame + h.phase) * 0.035) * 1.2;
    }

    if (h.type === "train") {
      h.x += Math.sin((frame + h.phase) * 0.035) * 2;
    }

    const hit =
      player.x + player.w > h.x &&
      player.x < h.x + h.w &&
      player.y + player.h > h.y &&
      player.y < h.y + h.h;

    if (hit && invulnerable <= 0) {
      // Jump on enemies to defeat them
      if (
        (h.type === "shadow" || h.type === "train") &&
        player.vy > 0 &&
        previousY + player.h <= h.y + 10
      ) {
        h.active = false;
        player.vy = -9;
        createParticles(h.x, h.y, "#e8c4ff");
      } else {
        loseLife();
      }
    }
  });

  // Portal
  const portalX = WORLD_LENGTH - 145;
  const portalY = 260;

  const touchingPortal =
    player.x + player.w > portalX &&
    player.x < portalX + 65 &&
    player.y + player.h > portalY &&
    player.y < portalY + 110;

  if (touchingPortal) {
    if (level === 3 && !gateOpen) {
      showMessage("THE GATE IS STILL LOCKED. WAIT FOR THE COUNTDOWN!");
    } else {
      completeLevel();
    }
  }

  // Camera follows player
  camera = Math.max(0, Math.min(
    player.x - W * 0.35,
    WORLD_LENGTH - W
  ));

  updateParticles();
}

/* ==========================================
   LIVES AND COMPLETION
========================================== */

function loseLife() {
  if (invulnerable > 0 || completed) return;

  lives--;
  updateHUD();

  if (lives <= 0) {
    gameRunning = false;
    showMessage("GAME OVER — TRY AGAIN ❤️");
    return;
  }

  player.x = Math.max(60, player.x - 180);
  player.y = 200;
  player.vx = 0;
  player.vy = 0;
  invulnerable = 100;

  showMessage("YOU FELL, BUT YOU'RE NOT OUT. KEEP GOING!");
}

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
}

function showFinalEnding() {
  const message = document.getElementById("gameMessage");

  if (message) {
    message.innerHTML =
      "❤️ YOU FOUND YOUR WAY ❤️<br>" +
      "LEVELS OF US: COMPLETE.<br>" +
      "The distance was the challenge. Finding each other was the reward.";
  }

  drawFinalEnding();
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
    ctx.roundRect(p.x, p.y, p.w, p.h, 6);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.fillRect(p.x, p.y, p.w, 4);
  });

  // Hazards
  hazards.forEach(h => {
    if (h.active) drawHazard(h, theme);
  });

  // Collectibles
  collectibles.forEach(c => {
    if (!c.collected) {
      drawHeart(c.x, c.y + Math.sin(frame * 0.06 + c.x) * 4, 11);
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
      countdownActive
        ? gateOpen ? "GATE OPEN ✓" : "⏳ " + countdown
        : "⏳ READY",
      W - 25,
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
  gradient.addColorStop(1, theme.color);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Stars
  for (let i = 0; i < 65; i++) {
    const x = (i * 137 - camera * 0.15) % W;
    const y = (i * 67) % 240;

    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc((x + W) % W, y, i % 3 === 0 ? 2 : 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Background clouds
  for (let i = 0; i < 7; i++) {
    const x = (i * 190 - camera * 0.25) % (W + 100);

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.arc((x + W + 100) % (W + 100), 115 + i % 3 * 30, 30, 0, Math.PI * 2);
    ctx.arc((x + W + 125) % (W + 100), 105 + i % 3 * 30, 25, 0, Math.PI * 2);
    ctx.arc((x + W + 150) % (W + 100), 115 + i % 3 * 30, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  // Special World 5 railway decoration
  if (level === 5) {
    ctx.fillStyle = "rgba(255,220,180,0.15)";
    ctx.fillRect(0, 385, W, 5);
    ctx.fillRect(0, 405, W, 5);
  }

  // World 6 sunset
  if (level === 6) {
    ctx.fillStyle = "rgba(255,180,160,0.12)";
    ctx.beginPath();
    ctx.arc(690, 250, 105, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHazard(h, theme) {
  if (h.type === "signal") {
    ctx.font = "27px Arial";
    ctx.fillStyle = "#a9efff";
    ctx.fillText("📶", h.x, h.y);
    return;
  }

  if (h.type === "clock") {
    ctx.fillStyle = "#e7d6ff";
    ctx.beginPath();
    ctx.arc(h.x + 17, h.y + 17, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#49345f";
    ctx.lineWidth = 2;
    ctx.stroke();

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

  // Spike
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
  ctx.ellipse(x + 32, y + 52, 25 + pulse / 2, 50 + pulse, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.beginPath();
  ctx.ellipse(x + 32, y + 52, 19, 43, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (level === 3 && !gateOpen) {
    ctx.fillStyle = "#fff";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("LOCKED", x + 32, y + 115);
  }
}

/* ==========================================
   ANSH CHARACTER — PIXEL-STYLE DRAWING
========================================== */

function drawAnsh() {
  const x = player.x;
  const y = player.y;

  const moving = Math.abs(player.vx) > 0;
  const bob = moving ? Math.sin(player.walk) * 2 : 0;

  ctx.save();
  ctx.translate(x + player.w / 2, y + bob);

  if (player.facing < 0) {
    ctx.scale(-1, 1);
  }

  // Legs
  ctx.fillStyle = "#25202b";

  const legMove = moving ? Math.sin(player.walk * 2) * 4 : 0;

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

  // Shirt detail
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
   HUD DRAWING
========================================== */

function drawHUD(theme) {
  ctx.fillStyle = "rgba(20,10,25,0.45)";
  ctx.beginPath();
  ctx.roundRect(15, 15, 190, 38, 12);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px Arial";
  ctx.textAlign = "left";
  ctx.fillText("❤️ " + lives + "     ♥ " + coins, 28, 39);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 12px Arial";
  ctx.textAlign = "center";
  ctx.fillText(worlds[level - 1].name, W / 2, 28);
}

function drawFinalEnding() {
  ctx.fillStyle = "rgba(30,10,25,0.78)";
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";

  ctx.fillStyle = "#ffb6c7";
  ctx.font = "bold 32px Georgia";
  ctx.fillText("YOU FOUND YOUR WAY.", W / 2, 165);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px Arial";
  ctx.fillText("LEVELS OF US: COMPLETE", W / 2, 215);

  ctx.font = "15px Arial";
  ctx.fillText(
    "The distance was the challenge.",
    W / 2,
    260
  );

  ctx.fillText(
    "Finding each other was the reward. ❤️",
    W / 2,
    285
  );

  ctx.font = "13px Arial";
  ctx.fillStyle = "#ffcfda";
  ctx.fillText("THANK YOU FOR PLAYING ANSHVERSE", W / 2, 340);
}

/* ==========================================
   MAIN GAME LOOP
========================================== */

function gameLoop() {
  update();

  if (level && gameRunning) {
    draw();
  }

  if (level && completed && level === 6) {
    draw();
  }

  animationId = requestAnimationFrame(gameLoop);
}

/* ==========================================
   KEYBOARD CONTROLS
========================================== */

document.addEventListener("keydown", e => {
  if (
    ["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key)
  ) {
    e.preventDefault();
  }

  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
    keys.left = true;
  }

  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
    keys.right = true;
  }

  if (
    e.key === "ArrowUp" ||
    e.key === " " ||
    e.key.toLowerCase() === "w"
  ) {
    keys.jump = true;
  }
});

document.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
    keys.left = false;
  }

  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
    keys.right = false;
  }

  if (
    e.key === "ArrowUp" ||
    e.key === " " ||
    e.key.toLowerCase() === "w"
  ) {
    keys.jump = false;
  }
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
  });

  button.addEventListener("pointerup", e => {
    e.preventDefault();
    keys[key] = false;
  });

  button.addEventListener("pointerleave", () => {
    keys[key] = false;
  });

  button.addEventListener("pointercancel", () => {
    keys[key] = false;
  });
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
