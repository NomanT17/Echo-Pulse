# Echo Pulse — Complete Build Guide
### A 2D Sonar Navigation Game in Vanilla JS + HTML5 Canvas

---

## Table of Contents
1. [Project Structure & Setup](#1-project-structure--setup)
2. [Canvas Bootstrap & Game Loop](#2-canvas-bootstrap--game-loop)
3. [Player — Movement & State](#3-player--movement--state)
4. [Sonar Ping System](#4-sonar-ping-system)
5. [Level & Zone Architecture](#5-level--zone-architecture)
6. [Walls & Collision Detection](#6-walls--collision-detection)
7. [Collectibles](#7-collectibles)
8. [Enemies](#8-enemies)
9. [Score & Ping Counter System](#9-score--ping-counter-system)
10. [Zone Progression & Win/Loss](#10-zone-progression--winloss)
11. [HUD (Heads-Up Display)](#11-hud-heads-up-display)
12. [Polish — Sound, Particles & Screen Shake](#12-polish--sound-particles--screen-shake)
13. [Full File Structure Reference](#13-full-file-structure-reference)

---

## 1. Project Structure & Setup

### Files you need
```
echo-pulse/
├── index.html
├── style.css
└── js/
    ├── main.js          ← entry point, game loop
    ├── player.js        ← player class
    ├── ping.js          ← sonar ring class
    ├── enemy.js         ← enemy class
    ├── collectible.js   ← gem/pickup class
    ├── levels.js        ← all 7 zone definitions
    ├── hud.js           ← score/counter drawing
    └── utils.js         ← helpers (collision, distance, etc.)
```

### index.html — the entire HTML you need
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Echo Pulse</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <canvas id="gameCanvas"></canvas>
  <script type="module" src="js/main.js"></script>
</body>
</html>
```

### style.css — keep it minimal
```css
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  background: #000;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  overflow: hidden;
}
canvas {
  display: block;
  cursor: none; /* hide system cursor inside game */
}
```

> **Why cursor: none?** In later steps, you'll draw a custom glowing cursor so the player always knows where they are even in total darkness.

---

## 2. Canvas Bootstrap & Game Loop

### In `main.js`
```js
import Player       from './player.js';
import Ping         from './ping.js';         // ✅ was missing
import Enemy        from './enemy.js';        // ✅ was missing
import Collectible  from './collectible.js';  // ✅ was missing
import { zones }    from './levels.js';
import HUD          from './hud.js';
import { dist }     from './utils.js';        // ✅ was missing — used in checkCollisions()

const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

// Always fill the viewport
canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});

// ── Global game state ──────────────────────────────────────
const state = {
  zone:       0,          // current zone index (0–6)
  score:      0,
  pingsUsed:  0,
  phase:      'playing',  // 'playing' | 'zoneComplete' | 'gameOver' | 'win'
  pings:      [],         // active sonar rings
  enemies:    [],
  collectibles: [],
  particles:  [],
  screenShake: 0,
};

const player = new Player(canvas.width / 2, canvas.height / 2);
const hud    = new HUD(ctx, canvas);

loadZone(0);

// ── Input ──────────────────────────────────────────────────
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if (e.code === 'Space') {
    e.preventDefault();
    firePing();
  }
  if (e.code === 'Enter' && state.phase !== 'playing') {
    // ✅ FIX Bug 4: gameOver should RETRY the current zone, not advance to the next one
    if (state.phase === 'gameOver') {
      loadZone(state.zone);   // retry same zone
    } else if (state.phase === 'win') {
      state.zone  = 0;
      state.score = 0;
      state.pingsUsed = 0;
      loadZone(0);            // restart from beginning
    } else {
      advanceZone();          // zoneComplete → go to next
    }
  }
});
window.addEventListener('keyup',  e => keys[e.code] = false);

// ── Game loop ──────────────────────────────────────────────
let lastTime = 0;
function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // delta in seconds, capped
  lastTime = timestamp;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
```

### Why cap delta time at 0.05?
If the tab is hidden and then re-focused, `dt` could be huge (many seconds), causing objects to teleport. Capping at 50 ms prevents this.

### The `update` and `draw` functions (still in main.js)
```js
function update(dt) {
  if (state.phase !== 'playing') return;

  player.update(dt, keys, canvas, state.walls);
  state.pings.forEach(p => p.update(dt));
  state.pings = state.pings.filter(p => !p.dead);
  state.enemies.forEach(e => e.update(dt, player, state.pings, state.walls)); // ✅ pass pings so alert logic lives in update
  state.collectibles.forEach(c => c.update(dt)); // ✅ FIX Bug 2: was missing — gems need this for pulse animation
  checkCollisions();
  updateParticles(dt);

  if (state.screenShake > 0) state.screenShake -= dt * 60;
}

function draw() {
  // Apply screen shake offset
  const sx = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake : 0;
  const sy = state.screenShake > 0 ? (Math.random() - 0.5) * state.screenShake : 0;

  ctx.save();
  ctx.translate(sx, sy);

  // ── Step 1: Fill canvas pitch black ──
  ctx.fillStyle = '#000';
  ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

  // ── Step 2: Draw illuminated elements ──
  // Everything is drawn CLIPPED to the sonar reveal areas.
  // Objects outside active pings are invisible.

  state.walls.forEach(w => drawWall(w));
  state.collectibles.forEach(c => c.draw(ctx, state.pings));
  state.enemies.forEach(e => e.draw(ctx, state.pings));

  // ── Step 3: Draw sonar rings on top ──
  state.pings.forEach(p => p.draw(ctx));

  // ── Step 4: Always draw player (tiny glow dot) ──
  player.draw(ctx);

  // ── Step 5: Draw particles ──
  drawParticles(ctx);

  ctx.restore();

  // ── Step 6: HUD is drawn last, never shaken ──
  hud.draw(state);

  // ✅ FIX Bug 5: drawOverlay() was defined but never called — zone clear/death/win screens were invisible
  drawOverlay();
}
```

---

## 3. Player — Movement & State

### `player.js`
```js
export default class Player {
  // ✅ resolveWallCollisions must be imported at the top of player.js:
  // import { resolveWallCollisions } from './utils.js';
  constructor(x, y) {
    this.x      = x;
    this.y      = y;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 6;
    this.speed  = 180;   // pixels per second
    this.alive  = true;
  }

  update(dt, keys, canvas, walls) {
    // ── Direction input ──
    let dx = 0, dy = 0;
    if (keys['ArrowLeft']  || keys['KeyA']) dx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) dx += 1;
    if (keys['ArrowUp']    || keys['KeyW']) dy -= 1;
    if (keys['ArrowDown']  || keys['KeyS']) dy += 1;

    // Normalize diagonal movement so you don't move faster diagonally
    const len = Math.hypot(dx, dy);
    if (len > 0) { dx /= len; dy /= len; }

    this.vx = dx * this.speed;
    this.vy = dy * this.speed;

    // Move X, then resolve collisions, then move Y, then resolve again
    // This is called "axis-separated collision" — prevents corner sticking
    this.x += this.vx * dt;
    resolveWallCollisions(this, walls, 'x');

    this.y += this.vy * dt;
    resolveWallCollisions(this, walls, 'y');

    // ── Canvas boundary clamp ──
    this.x = Math.max(this.radius, Math.min(canvas.width  - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(canvas.height - this.radius, this.y));
  }

  draw(ctx) {
    // Player is ALWAYS visible — a tiny glowing dot
    ctx.save();
    const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, 14);
    grad.addColorStop(0,   'rgba(180, 230, 255, 0.9)');
    grad.addColorStop(0.4, 'rgba(100, 190, 255, 0.5)');
    grad.addColorStop(1,   'rgba(0,   120, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#cef';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
```

### Axis-separated collision helper (put in `utils.js`)
```js
export function resolveWallCollisions(entity, walls, axis) {
  for (const w of walls) {
    if (circleRect(entity, w)) {
      if (axis === 'x') {
        // Push out left or right
        if (entity.vx > 0) entity.x = w.x - entity.radius;
        else                entity.x = w.x + w.w + entity.radius;
        entity.vx = 0;
      } else {
        if (entity.vy > 0) entity.y = w.y - entity.radius;
        else                entity.y = w.y + w.h + entity.radius;
        entity.vy = 0;
      }
    }
  }
}

// Circle vs AABB (Axis-Aligned Bounding Box) collision
export function circleRect(circle, rect) {
  const nearX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
  const nearY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
  const dx    = circle.x - nearX;
  const dy    = circle.y - nearY;
  return dx * dx + dy * dy < circle.radius * circle.radius;
}

export function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
```

---

## 4. Sonar Ping System

This is the heart of the game. A ping is an expanding circle. Everything it "touches" becomes visible for a brief window.

### `ping.js`
```js
export default class Ping {
  constructor(x, y, config = {}) {
    this.x          = x;
    this.y          = y;
    this.radius     = 0;
    this.maxRadius  = config.maxRadius  || 320;
    this.speed      = config.speed      || 240;  // px/sec expansion
    this.lineWidth  = config.lineWidth  || 2;
    this.color      = config.color      || '100, 200, 255';
    this.dead       = false;
    this.age        = 0;           // total time alive in seconds
    this.revealTime = config.revealTime || 1.4;  // how long objects stay lit
  }

  // Each game object checks: "am I inside any active ping's reveal zone?"
  // A ping reveals things while expanding AND for `revealTime` seconds after passing
  revealsPoint(px, py) {
    const d = Math.hypot(px - this.x, py - this.y);
    // The ring has just passed this point if d <= current radius
    // AND the ring passed recently (within revealTime seconds)
    const timeSincePassed = (this.radius - d) / this.speed;
    return d <= this.radius && timeSincePassed < this.revealTime;
  }

  // How bright should a revealed point appear? (0..1)
  brightnessAt(px, py) {
    const d = Math.hypot(px - this.x, py - this.y);
    // ✅ FIX Bug 1: ring hasn't reached this point yet → completely dark
    if (d > this.radius) return 0;
    const timeSincePassed = (this.radius - d) / this.speed;
    return Math.max(0, 1 - timeSincePassed / this.revealTime);
  }

  update(dt) {
    this.radius += this.speed * dt;
    this.age    += dt;
    if (this.radius >= this.maxRadius) this.dead = true;
  }

  draw(ctx) {
    if (this.dead) return;
    const alpha = 1 - this.radius / this.maxRadius;  // fade as it expands
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${this.color}, ${alpha})`;
    ctx.lineWidth   = this.lineWidth;
    ctx.shadowColor = `rgba(${this.color}, ${alpha * 0.5})`;
    ctx.shadowBlur  = 12;
    ctx.stroke();
    ctx.restore();
  }
}
```

### Firing a ping (in `main.js`)
```js
import Ping from './ping.js';

function firePing() {
  // Get zone config for custom ping colors/sizes per zone
  const zoneCfg = zones[state.zone].pingConfig || {};
  state.pings.push(new Ping(player.x, player.y, zoneCfg));
  state.pingsUsed++;

  // Small score penalty for pinging (encourages efficiency)
  state.score = Math.max(0, state.score - 20);
}
```

### How objects use reveal data — example for walls
```js
function drawWall(wall) {
  // Check all active pings — does any ping reveal this wall?
  let brightness = 0;
  for (const ping of state.pings) {
    // Use the center of the wall as the test point
    const cx = wall.x + wall.w / 2;
    const cy = wall.y + wall.h / 2;
    brightness = Math.max(brightness, ping.brightnessAt(cx, cy));
  }
  if (brightness <= 0) return;  // completely dark, skip drawing

  ctx.save();
  ctx.globalAlpha = brightness;
  ctx.fillStyle   = wall.color || '#4a5568';
  ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

  // Wall edge highlight for depth
  ctx.strokeStyle = `rgba(160, 180, 220, ${brightness * 0.6})`;
  ctx.lineWidth = 1;
  ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
  ctx.restore();
}
```

> **Key insight:** You never clip the canvas. Instead, every object independently asks the ping array "am I visible?" and adjusts its own `globalAlpha`. This is simpler and faster than canvas clipping masks.

---

## 5. Level & Zone Architecture

All 7 zones are defined in `levels.js` as plain data objects.

```js
// levels.js
export const zones = [

  // ─── Zone 0: The Cave ─────────────────────────────────────
  {
    name:       'The Cave',
    background: '#0a0a0f',
    pingConfig: { color: '120, 200, 255', maxRadius: 320, revealTime: 1.4 },
    playerStart: { x: 0.1, y: 0.5 },   // as fraction of canvas size
    exitZone:    { x: 0.9, y: 0.5, radius: 24 },
    walls: [
      // Format: { x, y, w, h } — all as fractions of canvas (scaled at load time)
      { x: 0.2, y: 0.1, w: 0.05, h: 0.4 },
      { x: 0.4, y: 0.4, w: 0.05, h: 0.5 },
      { x: 0.6, y: 0.1, w: 0.05, h: 0.4 },
      { x: 0.75, y: 0.3, w: 0.05, h: 0.45 },
    ],
    collectibles: [
      { x: 0.3, y: 0.3, type: 'gem',   value: 200 },
      { x: 0.5, y: 0.7, type: 'gem',   value: 200 },
      { x: 0.7, y: 0.2, type: 'bonus', value: 500 },
    ],
    enemies: [
      { x: 0.5, y: 0.3, type: 'patrol', speed: 60, path: [
        { x: 0.5, y: 0.2 }, { x: 0.5, y: 0.7 }
      ]},
    ],
  },

  // ─── Zone 1: Ocean Trench ─────────────────────────────────
  {
    name: 'Ocean Trench',
    background: '#050a14',
    pingConfig: { color: '60, 160, 255', maxRadius: 280, revealTime: 1.2 },
    playerStart: { x: 0.1, y: 0.5 },
    exitZone: { x: 0.9, y: 0.5, radius: 24 },
    walls: [
      { x: 0.15, y: 0.0, w: 0.04, h: 0.5 },
      { x: 0.15, y: 0.6, w: 0.04, h: 0.4 },
      { x: 0.35, y: 0.2, w: 0.04, h: 0.6 },
      { x: 0.55, y: 0.0, w: 0.04, h: 0.3 },
      { x: 0.55, y: 0.5, w: 0.04, h: 0.5 },
      { x: 0.72, y: 0.1, w: 0.04, h: 0.7 },
    ],
    collectibles: [
      { x: 0.25, y: 0.8, type: 'gem', value: 200 },
      { x: 0.45, y: 0.1, type: 'gem', value: 200 },
      { x: 0.65, y: 0.5, type: 'gem', value: 200 },
      { x: 0.85, y: 0.2, type: 'bonus', value: 600 },
    ],
    enemies: [
      { x: 0.3, y: 0.5, type: 'patrol', speed: 70, path: [
        { x: 0.2, y: 0.8 }, { x: 0.3, y: 0.15 }
      ]},
      { x: 0.6, y: 0.3, type: 'patrol', speed: 70, path: [
        { x: 0.58, y: 0.1 }, { x: 0.62, y: 0.45 }
      ]},
    ],
  },

  // ─── Zone 2: Mine Shaft ───────────────────────────────────
  {
    name: 'Mine Shaft',
    background: '#0e0a06',
    pingConfig: { color: '255, 180, 60', maxRadius: 260, revealTime: 1.1, speed: 220 },
    playerStart: { x: 0.1, y: 0.9 },
    exitZone: { x: 0.9, y: 0.1, radius: 24 },
    walls: [
      // Maze-like horizontal ledges
      { x: 0.0,  y: 0.75, w: 0.4,  h: 0.03 },
      { x: 0.5,  y: 0.75, w: 0.5,  h: 0.03 },
      { x: 0.1,  y: 0.55, w: 0.5,  h: 0.03 },
      { x: 0.7,  y: 0.55, w: 0.3,  h: 0.03 },
      { x: 0.0,  y: 0.35, w: 0.3,  h: 0.03 },
      { x: 0.4,  y: 0.35, w: 0.6,  h: 0.03 },
      { x: 0.0,  y: 0.15, w: 0.7,  h: 0.03 },
    ],
    collectibles: [
      { x: 0.45, y: 0.72, type: 'gem',   value: 250 },
      { x: 0.65, y: 0.52, type: 'gem',   value: 250 },
      { x: 0.35, y: 0.32, type: 'gem',   value: 250 },
      { x: 0.8,  y: 0.12, type: 'bonus', value: 700 },
    ],
    enemies: [
      { x: 0.3,  y: 0.73, type: 'patrol', speed: 80, path: [
        { x: 0.05, y: 0.73 }, { x: 0.38, y: 0.73 }
      ]},
      { x: 0.75, y: 0.53, type: 'patrol', speed: 80, path: [
        { x: 0.52, y: 0.53 }, { x: 0.95, y: 0.53 }
      ]},
    ],
  },

  // ─── Zone 3: Haunted Library ──────────────────────────────
  {
    name: 'Haunted Library',
    background: '#0c0810',
    pingConfig: { color: '180, 100, 255', maxRadius: 300, revealTime: 1.0, speed: 200 },
    playerStart: { x: 0.05, y: 0.5 },
    exitZone: { x: 0.95, y: 0.5, radius: 24 },
    walls: [
      // Bookshelf-like dense vertical columns
      { x: 0.2,  y: 0.0,  w: 0.03, h: 0.35 },
      { x: 0.2,  y: 0.5,  w: 0.03, h: 0.5  },
      { x: 0.38, y: 0.15, w: 0.03, h: 0.7  },
      { x: 0.55, y: 0.0,  w: 0.03, h: 0.45 },
      { x: 0.55, y: 0.55, w: 0.03, h: 0.45 },
      { x: 0.72, y: 0.2,  w: 0.03, h: 0.3  },
      { x: 0.72, y: 0.6,  w: 0.03, h: 0.4  },
    ],
    collectibles: [
      { x: 0.29, y: 0.42, type: 'gem',   value: 300 },
      { x: 0.47, y: 0.1,  type: 'gem',   value: 300 },
      { x: 0.64, y: 0.75, type: 'gem',   value: 300 },
      { x: 0.85, y: 0.35, type: 'bonus', value: 800 },
    ],
    enemies: [
      { x: 0.29, y: 0.5, type: 'chase', speed: 55 },
      { x: 0.65, y: 0.3, type: 'patrol', speed: 85, path: [
        { x: 0.58, y: 0.0 }, { x: 0.58, y: 0.5 }
      ]},
    ],
  },

  // ─── Zone 4: Space Station ────────────────────────────────
  {
    name: 'Space Station',
    background: '#05080f',
    pingConfig: { color: '100, 255, 200', maxRadius: 350, revealTime: 0.9, speed: 280 },
    playerStart: { x: 0.5, y: 0.9 },
    exitZone: { x: 0.5, y: 0.05, radius: 28 },
    walls: [
      // Circular/cross shaped station rooms
      { x: 0.1,  y: 0.4, w: 0.2,  h: 0.04 },
      { x: 0.7,  y: 0.4, w: 0.2,  h: 0.04 },
      { x: 0.4,  y: 0.1, w: 0.04, h: 0.2  },
      { x: 0.56, y: 0.1, w: 0.04, h: 0.2  },
      { x: 0.1,  y: 0.6, w: 0.15, h: 0.04 },
      { x: 0.75, y: 0.6, w: 0.15, h: 0.04 },
      { x: 0.3,  y: 0.3, w: 0.04, h: 0.35 },
      { x: 0.66, y: 0.3, w: 0.04, h: 0.35 },
    ],
    collectibles: [
      { x: 0.18, y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.82, y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.5,  y: 0.5,  type: 'gem',   value: 300 },
      { x: 0.5,  y: 0.22, type: 'bonus', value: 900 },
    ],
    enemies: [
      { x: 0.5,  y: 0.4, type: 'chase', speed: 65 },
      { x: 0.18, y: 0.3, type: 'patrol', speed: 90, path: [
        { x: 0.12, y: 0.2 }, { x: 0.27, y: 0.38 }
      ]},
      { x: 0.82, y: 0.3, type: 'patrol', speed: 90, path: [
        { x: 0.73, y: 0.2 }, { x: 0.88, y: 0.38 }
      ]},
    ],
  },

  // ─── Zone 5: Lava Tunnels ─────────────────────────────────
  {
    name: 'Lava Tunnels',
    background: '#100502',
    pingConfig: { color: '255, 100, 30', maxRadius: 240, revealTime: 0.8, speed: 260 },
    playerStart: { x: 0.05, y: 0.5 },
    exitZone: { x: 0.95, y: 0.5, radius: 24 },
    walls: [
      { x: 0.1,  y: 0.0,  w: 0.03, h: 0.38 },
      { x: 0.1,  y: 0.52, w: 0.03, h: 0.48 },
      { x: 0.25, y: 0.15, w: 0.03, h: 0.35 },
      { x: 0.25, y: 0.6,  w: 0.03, h: 0.4  },
      { x: 0.4,  y: 0.0,  w: 0.03, h: 0.42 },
      { x: 0.4,  y: 0.56, w: 0.03, h: 0.44 },
      { x: 0.55, y: 0.1,  w: 0.03, h: 0.38 },
      { x: 0.55, y: 0.58, w: 0.03, h: 0.42 },
      { x: 0.7,  y: 0.0,  w: 0.03, h: 0.4  },
      { x: 0.7,  y: 0.55, w: 0.03, h: 0.45 },
      { x: 0.82, y: 0.1,  w: 0.03, h: 0.3  },
      { x: 0.82, y: 0.6,  w: 0.03, h: 0.4  },
    ],
    collectibles: [
      { x: 0.18, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.33, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.48, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.63, y: 0.5,  type: 'gem', value: 350 },
      { x: 0.78, y: 0.5,  type: 'bonus', value: 1000 },
    ],
    enemies: [
      { x: 0.18, y: 0.3, type: 'patrol', speed: 95, path: [
        { x: 0.13, y: 0.45 }, { x: 0.23, y: 0.12 }
      ]},
      { x: 0.48, y: 0.3, type: 'chase', speed: 70 },
      { x: 0.76, y: 0.3, type: 'patrol', speed: 95, path: [
        { x: 0.72, y: 0.08 }, { x: 0.80, y: 0.52 }
      ]},
    ],
  },

  // ─── Zone 6: The Final Void ───────────────────────────────
  {
    name: 'The Final Void',
    background: '#000005',
    pingConfig: { color: '200, 200, 255', maxRadius: 220, revealTime: 0.7, speed: 250 },
    playerStart: { x: 0.08, y: 0.5 },
    exitZone: { x: 0.92, y: 0.5, radius: 28 },
    walls: [
      // Dense maze
      { x: 0.18, y: 0.0,  w: 0.03, h: 0.6  },
      { x: 0.18, y: 0.72, w: 0.03, h: 0.28 },
      { x: 0.32, y: 0.28, w: 0.03, h: 0.72 },
      { x: 0.46, y: 0.0,  w: 0.03, h: 0.5  },
      { x: 0.46, y: 0.62, w: 0.03, h: 0.38 },
      { x: 0.6,  y: 0.1,  w: 0.03, h: 0.55 },
      { x: 0.6,  y: 0.75, w: 0.03, h: 0.25 },
      { x: 0.74, y: 0.0,  w: 0.03, h: 0.42 },
      { x: 0.74, y: 0.58, w: 0.03, h: 0.42 },
    ],
    collectibles: [
      { x: 0.25, y: 0.8,  type: 'gem', value: 400 },
      { x: 0.39, y: 0.15, type: 'gem', value: 400 },
      { x: 0.53, y: 0.8,  type: 'gem', value: 400 },
      { x: 0.67, y: 0.15, type: 'gem', value: 400 },
      { x: 0.85, y: 0.5,  type: 'bonus', value: 1200 },
    ],
    enemies: [
      { x: 0.25, y: 0.3, type: 'chase',   speed: 80 },
      { x: 0.53, y: 0.6, type: 'chase',   speed: 80 },
      { x: 0.67, y: 0.4, type: 'patrol',  speed: 105, path: [
        { x: 0.63, y: 0.08 }, { x: 0.71, y: 0.54 }
      ]},
    ],
  },
];
```

### Loading a zone (in `main.js`)
```js
function loadZone(index) {
  const zone = zones[index];
  const W = canvas.width, H = canvas.height;
  const scale = (frac, dim) => frac * dim;

  // Scale fractional coords to real pixels
  state.walls = zone.walls.map(w => ({
    x:     scale(w.x, W),
    y:     scale(w.y, H),
    w:     scale(w.w, W),
    h:     scale(w.h, H),
    color: zone.wallColor || '#3a4a5a',
  }));

  state.collectibles = zone.collectibles.map(c => new Collectible(
    scale(c.x, W), scale(c.y, H), c.type, c.value
  ));

  state.enemies = zone.enemies.map(e => new Enemy(
    scale(e.x, W), scale(e.y, H), e.type, e.speed,
    e.path ? e.path.map(p => ({ x: scale(p.x,W), y: scale(p.y,H) })) : null
  ));

  // Place player
  player.x = scale(zone.playerStart.x, W);
  player.y = scale(zone.playerStart.y, H);

  // Store exit zone
  state.exitZone = {
    x: scale(zone.exitZone.x, W),
    y: scale(zone.exitZone.y, H),
    radius: zone.exitZone.radius,
  };

  state.pings   = [];
  state.phase   = 'playing';
}
```

---

## 6. Walls & Collision Detection

Walls are simple AABB rectangles. The `circleRect` function from utils.js handles all collision checks.

### Drawing walls with sonar reveal
Already covered in Step 4. But add a nice touch: draw walls edge-by-edge to simulate depth:

```js
function drawWall(wall) {
  let brightness = 0;
  for (const ping of state.pings) {
    const cx = wall.x + wall.w / 2;
    const cy = wall.y + wall.h / 2;
    brightness = Math.max(brightness, ping.brightnessAt(cx, cy));
  }
  if (brightness <= 0) return;

  ctx.save();
  ctx.globalAlpha = brightness;

  // Main fill
  ctx.fillStyle = wall.color;
  ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

  // Top edge — brightest (light source = sonar from above)
  ctx.fillStyle = `rgba(255,255,255,0.12)`;
  ctx.fillRect(wall.x, wall.y, wall.w, 2);

  // Left edge
  ctx.fillStyle = `rgba(255,255,255,0.07)`;
  ctx.fillRect(wall.x, wall.y, 2, wall.h);

  ctx.restore();
}
```

---

## 7. Collectibles

### `collectible.js`
```js
export default class Collectible {
  constructor(x, y, type, value) {
    this.x         = x;
    this.y         = y;
    this.type      = type;   // 'gem' | 'bonus'
    this.value     = value;
    this.radius    = type === 'bonus' ? 12 : 8;
    this.collected = false;
    this.pulse     = 0;      // animation phase
  }

  update(dt) {
    if (!this.collected) this.pulse += dt * 3;
  }

  draw(ctx, pings) {
    if (this.collected) return;

    let brightness = 0;
    for (const ping of pings) {
      brightness = Math.max(brightness, ping.brightnessAt(this.x, this.y));
    }
    if (brightness <= 0) return;

    const pulse = 0.85 + Math.sin(this.pulse) * 0.15;
    const r     = this.radius * pulse;

    ctx.save();
    ctx.globalAlpha = brightness;

    if (this.type === 'bonus') {
      // Gold star shape — draw as a glowing diamond
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur  = 18;
    } else {
      ctx.fillStyle = '#7fffff';
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur  = 12;
    }

    // Draw as diamond (rotated square)
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();

    ctx.restore();
  }
}
```

### Collision check (in `checkCollisions` in main.js)
```js
function checkCollisions() {
  // Player vs collectibles
  for (const c of state.collectibles) {
    if (c.collected) continue;
    if (dist(player, c) < player.radius + c.radius) {
      c.collected = true;
      state.score += c.value;
      spawnParticles(c.x, c.y, c.type === 'bonus' ? '#ffd700' : '#00ffff', 12);
    }
  }

  // Player vs enemies
  for (const e of state.enemies) {
    if (dist(player, e) < player.radius + e.radius) {
      triggerDeath();
    }
  }

  // Player vs exit
  const ex = state.exitZone;
  if (dist(player, ex) < ex.radius) {
    completeZone();
  }
}
```

---

## 8. Enemies

Two enemy types: **patrol** (follows a path back and forth) and **chase** (moves toward the player, but only while the player is lit by a ping).

### `enemy.js`
```js
export default class Enemy {
  constructor(x, y, type, speed, path = null) {
    this.x      = x;
    this.y      = y;
    this.type   = type;
    this.speed  = speed;
    this.radius = 10;
    this.path   = path;       // for patrol type
    this.pathIdx = 0;
    this.alertLevel = 0;      // 0 = idle, 1 = alerted (saw player via ping)
  }

  update(dt, player, pings, walls) {
    // ✅ FIX Bug 3: alert logic moved OUT of draw() into update() where state changes belong
    if (this.type === 'chase') {
      for (const ping of pings) {
        if (ping.brightnessAt(this.x, this.y) > 0.1) {
          this.alert(2.5);
          break;
        }
      }
    }

    if (this.type === 'patrol') {
      this._patrol(dt, walls);
    } else if (this.type === 'chase') {
      this._chase(dt, player);
    }
  }

  _patrol(dt, walls) {
    if (!this.path || this.path.length < 2) return;
    const target = this.path[this.pathIdx];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const d  = Math.hypot(dx, dy);

    if (d < 4) {
      // Reached waypoint, go to next
      this.pathIdx = (this.pathIdx + 1) % this.path.length;
    } else {
      this.x += (dx / d) * this.speed * dt;
      this.y += (dy / d) * this.speed * dt;
    }
  }

  _chase(dt, player) {
    // Only chase if recently revealed by a ping
    if (this.alertLevel <= 0) return;
    this.alertLevel -= dt;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const d  = Math.hypot(dx, dy);
    if (d > 0) {
      this.x += (dx / d) * this.speed * dt;
      this.y += (dy / d) * this.speed * dt;
    }
  }

  // Called by main loop when a ping illuminates this enemy
  alert(duration = 2.0) {
    this.alertLevel = Math.max(this.alertLevel, duration);
  }

  draw(ctx, pings) {
    let brightness = 0;
    for (const ping of pings) {
      brightness = Math.max(brightness, ping.brightnessAt(this.x, this.y));
      // ✅ FIX Bug 3: alert() removed from here — it now lives in update() above
    }
    if (brightness <= 0) return;

    ctx.save();
    ctx.globalAlpha = brightness;

    const grd = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
    grd.addColorStop(0,   'rgba(255, 80, 60, 0.9)');
    grd.addColorStop(1,   'rgba(255, 30, 0,  0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
    ctx.fill();

    // Core dot
    ctx.fillStyle   = '#ff4040';
    ctx.shadowColor = '#ff2020';
    ctx.shadowBlur  = 14;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
```

---

## 9. Score & Ping Counter System

### Score rules summary
| Event                  | Points         |
|------------------------|----------------|
| Collect a gem          | +200–400       |
| Collect a bonus        | +500–1200      |
| Fire a ping            | −20            |
| Complete zone          | +1000 × (8−zone index) |
| Zone bonus: 0 gems missed | ×1.5 multiplier |
| Death                  | −500           |

### In `main.js`
```js
function completeZone() {
  // Base zone bonus
  let bonus = 1000 * (8 - state.zone);

  // All collectibles gathered?
  const allCollected = state.collectibles.every(c => c.collected);
  if (allCollected) bonus = Math.floor(bonus * 1.5);

  state.score += bonus;
  state.phase  = 'zoneComplete';
  state.zoneBonus = { bonus, allCollected };
}

function triggerDeath() {
  state.score     = Math.max(0, state.score - 500);
  state.screenShake = 10;
  state.phase     = 'gameOver';
}

function advanceZone() {
  state.zone++;
  if (state.zone >= zones.length) {
    state.phase = 'win';
  } else {
    loadZone(state.zone);
  }
}
```

---

## 10. Zone Progression & Win/Loss

### Draw overlay screens (in `main.js` draw function, after everything else)
```js
function drawOverlay() {
  if (state.phase === 'playing') return;

  // Dim the background
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  if (state.phase === 'zoneComplete') {
    ctx.fillStyle = '#7fd47f';
    ctx.font      = 'bold 36px monospace';
    ctx.fillText(`Zone ${state.zone + 1} Clear!`, cx, cy - 60);

    ctx.fillStyle = '#cef';
    ctx.font      = '22px monospace';
    ctx.fillText(`Zone Bonus: +${state.zoneBonus.bonus}`, cx, cy);
    if (state.zoneBonus.allCollected) {
      ctx.fillStyle = '#ffd700';
      ctx.fillText('ALL GEMS — 1.5× multiplier!', cx, cy + 36);
    }

    ctx.fillStyle = '#888';
    ctx.font      = '16px monospace';
    ctx.fillText('Press ENTER to continue', cx, cy + 90);
  }

  if (state.phase === 'gameOver') {
    ctx.fillStyle = '#ff4040';
    ctx.font      = 'bold 42px monospace';
    ctx.fillText('CAUGHT', cx, cy - 50);

    ctx.fillStyle = '#ccc';
    ctx.font      = '20px monospace';
    ctx.fillText(`Score: ${state.score}`, cx, cy + 10);
    ctx.fillText('Press ENTER to retry zone', cx, cy + 50);
  }

  if (state.phase === 'win') {
    ctx.fillStyle = '#ffd700';
    ctx.font      = 'bold 42px monospace';
    ctx.fillText('YOU ESCAPED THE VOID', cx, cy - 60);

    ctx.fillStyle = '#7fd47f';
    ctx.font      = '28px monospace';
    ctx.fillText(`Final Score: ${state.score}`, cx, cy);

    const grade = state.score > 30000 ? 'S' : state.score > 20000 ? 'A' : state.score > 12000 ? 'B' : 'C';
    ctx.fillStyle = grade === 'S' ? '#ffd700' : grade === 'A' ? '#7fd47f' : '#ccc';
    ctx.font      = 'bold 64px monospace';
    ctx.fillText(grade, cx, cy + 80);

    ctx.fillStyle = '#888';
    ctx.font      = '16px monospace';
    ctx.fillText('Press ENTER to play again', cx, cy + 150);
  }
}
```

---

## 11. HUD (Heads-Up Display)

### `hud.js`
```js
export default class HUD {
  constructor(ctx, canvas) {
    this.ctx    = ctx;
    this.canvas = canvas;
  }

  draw(state) {
    const ctx = this.ctx;
    const W   = this.canvas.width;
    const zone = state.zone;

    ctx.save();
    ctx.font         = '14px monospace';
    ctx.textBaseline = 'top';

    // ── Zone name ──
    ctx.fillStyle = 'rgba(100, 200, 255, 0.7)';
    ctx.fillText(`ZONE ${zone + 1} / 7  ·  ${['The Cave','Ocean Trench','Mine Shaft','Haunted Library','Space Station','Lava Tunnels','The Final Void'][zone]}`, 20, 20);

    // ── Score ──
    ctx.fillStyle = '#ffd700';
    ctx.textAlign = 'right';
    ctx.fillText(`SCORE  ${String(state.score).padStart(7, '0')}`, W - 20, 20);

    // ── Ping counter bar ──
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(100, 200, 255, 0.5)';
    ctx.fillText(`PINGS: ${state.pingsUsed}`, 20, 44);

    // ── Collected gems indicator ──
    const total     = state.collectibles.length;
    const collected = state.collectibles.filter(c => c.collected).length;
    ctx.fillStyle = collected === total ? '#ffd700' : 'rgba(100,200,255,0.5)';
    ctx.fillText(`GEMS: ${collected} / ${total}`, 160, 44);

    ctx.restore();
  }
}
```

---

## 12. Polish — Sound, Particles & Screen Shake

### Particles (in `main.js`)
```js
function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 60 + Math.random() * 80;
    // ✅ FIX Bug 6: life and maxLife must share the SAME random value so alpha starts at 1.0
    const life = 0.6 + Math.random() * 0.4;
    state.particles.push({
      x, y, color,
      vx:      Math.cos(angle) * speed,
      vy:      Math.sin(angle) * speed,
      life,
      maxLife: life,  // same value → alpha = life/maxLife = 1.0 at spawn
    });
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x    += p.vx * dt;
    p.y    += p.vy * dt;
    p.vx   *= 0.95;
    p.vy   *= 0.95;
    p.life -= dt;
  }
  state.particles = state.particles.filter(p => p.life > 0);
}

function drawParticles(ctx) {
  for (const p of state.particles) {
    const alpha = p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle   = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur  = 8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
```

### Web Audio ping sound (no file needed — synthesized)
```js
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playPingSound() {
  const oscillator = audioCtx.createOscillator();
  const gainNode   = audioCtx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.type            = 'sine';
  oscillator.frequency.value = 880;  // Hz
  oscillator.frequency.exponentialRampToValueAtTime(220, audioCtx.currentTime + 0.5);

  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);

  oscillator.start(audioCtx.currentTime);
  oscillator.stop(audioCtx.currentTime + 0.6);
}

// Call playPingSound() inside firePing()
```

---

## 13. Full File Structure Reference

```
echo-pulse/
├── index.html
├── style.css
└── js/
    ├── main.js
    │     loadZone()       — scales zone data to pixels
    │     firePing()       — creates Ping, increments counter
    │     update()         — calls all update methods
    │     draw()           — renders all layers in order
    │     checkCollisions()— player vs gems, enemies, exit
    │     completeZone()   — awards bonus, transitions
    │     advanceZone()    — loads next zone or shows win
    │     spawnParticles() — burst effect on collect
    │
    ├── player.js          — movement, collision, draw
    ├── ping.js            — expand, reveal, brightnessAt()
    ├── enemy.js           — patrol & chase logic, alert()
    ├── collectible.js     — pulse animation, type-based draw
    ├── levels.js          — 7 zone definitions (fractional coords)
    ├── hud.js             — zone name, score, ping counter, gems
    └── utils.js           — circleRect(), dist(), resolveWallCollisions()
```

---

## Day-by-Day Build Plan

### Day 1 (6–8 hours)
| Time | Task |
|------|------|
| 0–1h  | Set up project, canvas, game loop |
| 1–2h  | Player movement + wall collision |
| 2–3h  | Sonar ping expand + brightnessAt |
| 3–4h  | Wall + collectible sonar reveal |
| 4–5h  | Enemy patrol movement |
| 5–6h  | Build zones 1–4 |
| 6–7h  | Score system + HUD |
| 7–8h  | Death + zone complete screens |

### Day 2 (4–6 hours)
| Time | Task |
|------|------|
| 0–1h  | Zones 5–7 (harder configurations) |
| 1–2h  | Chase enemy + alert system |
| 2–3h  | Particles + screen shake |
| 3–4h  | Web Audio ping sound |
| 4–5h  | Win screen + grade system |
| 5–6h  | Playtesting + difficulty tuning |

---

*Good luck building Echo Pulse! The sonar reveal mechanic is the entire experience — nail the `brightnessAt` falloff and the rest will feel amazing.*
