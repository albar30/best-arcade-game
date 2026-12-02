// Boot: wire the canvas, the input and the game loop. The ?shot=
// query stages a state for screenshots (start, play, end) and ?seed=
// fixes the random stream so a screenshot can be retaken exactly.

import { Game, WIDTH, HEIGHT } from './game.js';
import { Input } from './input.js';

const canvas = document.getElementById('game');
canvas.width = WIDTH;
canvas.height = HEIGHT;

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam == null ? null : parseInt(seedParam, 10);
const game = new Game(canvas, Number.isNaN(seed) ? null : seed);
window.__game = game; // debug hook: lets a play-test read state, harmless in play.
const input = new Input(canvas);

const shot = params.get('shot');
if (shot) game.setupShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt, input);
  game.draw();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
