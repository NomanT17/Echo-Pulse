import Menu from './menu.js';
import Game from './game.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let gameState = null;
let menu = null;

function startGame() {
  menu = null;
  gameState = new Game(canvas, ctx);
}

function showMenu() {
  gameState = null;
  menu = new Menu(canvas, ctx, startGame);
}

showMenu();

const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

let lastTime = Date.now();
function gameLoop() {
  const now = Date.now();
  const dt = (now - lastTime) / 1000;
  lastTime = now;

  if (menu) {
    menu.update(dt);
    menu.draw();
  } else if (gameState) {
    gameState.update(dt, keys);
    gameState.draw();
  }

  requestAnimationFrame(gameLoop);
}

gameLoop();
