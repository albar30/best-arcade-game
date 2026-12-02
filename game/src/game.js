// The game itself: menu, playing, paused and game-over states, the
// beam-vs-mote combat, lives, wave flow and the deterministic shot
// modes used for screenshots (?shot=start|play|end&seed=N).

import { Lamp, LAMP_X, LAMP_Y } from './lamp.js';
import { Enemy, KINDS } from './enemies.js';
import { WaveDirector } from './waves.js';
import { Score, CLOSE_BURN_DIST } from './score.js';
import { SoundFX } from './audio.js';
import { makeRng, range } from './random.js';
import * as render from './render.js';

export const WIDTH = 960;
export const HEIGHT = 600;

export class Game {
  constructor(canvas, rngSeed) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rng = makeRng(rngSeed == null ? (Date.now() % 2147483647) : rngSeed);
    this.lamp = new Lamp();
    this.score = new Score();
    this.waves = new WaveDirector(this.rng);
    this.sfx = new SoundFX();
    this.state = 'menu'; // menu | playing | paused | gameover
    this.enemies = [];
    this.particles = [];
    this.floaters = [];
    this.time = 0;
    this.shake = 0;
    this.deathNote = '';
    this.deathTimer = 0;
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: range(this.rng, 0, WIDTH),
        y: range(this.rng, 0, 520),
        r: range(this.rng, 1, 2.4),
        a: range(this.rng, 0.3, 0.9),
        tw: range(this.rng, 0.5, 2),
        ph: range(this.rng, 0, Math.PI * 2),
      });
    }
  }

  startGame() {
    this.score.reset();
    this.enemies = [];
    this.particles = [];
    this.floaters = [];
    this.lamp = new Lamp();
    this.waves = new WaveDirector(this.rng);
    this.waves.startWave(1);
    this.state = 'playing';
    this.deathNote = '';
  }

  restart() {
    this.startGame();
  }

  // Deterministic staged states for screenshots.
  setupShot(mode) {
    if (mode === 'start') {
      this.state = 'menu';
      return;
    }
    if (mode === 'play') {
      this.state = 'playing';
      this.score.points = 1250;
      this.score.chain = 4;
      this.lamp.angle = -0.3;
      this.lamp.heat = 42;
      this.waves.startWave(3);
      this.waves.toSpawn = 4;
      const kinds = ['drifter', 'weaver', 'drifter', 'fog', 'ember', 'swarmer', 'drifter'];
      const spots = [[300, 150], [430, 230], [560, 120], [640, 300], [700, 180], [250, 320], [520, 260]];
      this.enemies = kinds.map((k, i) => new Enemy(k, spots[i][0], spots[i][1], this.rng, 3));
      return;
    }
    if (mode === 'end') {
      this.state = 'gameover';
      this.score.points = 4850;
      this.score.best = 4850;
      this.score.lives = 0;
      this.waves.wave = 7;
    }
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = this.rng() * Math.PI * 2;
      const sp = range(this.rng, 40, 180);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: range(this.rng, 0.3, 0.7),
        maxLife: 0.7,
        size: range(this.rng, 2, 5),
        color,
      });
    }
  }

  floater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  update(dt, input) {
    this.time += dt;
    if (this.shake > 0) this.shake -= dt;
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.y -= 34 * dt;
      f.life -= dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);
    if (this.deathTimer > 0) this.deathTimer -= dt;

    if (this.state === 'menu') {
      if (input.startPressed) {
        this.sfx.unlock();
        this.startGame();
      }
      return;
    }
    if (this.state === 'gameover') {
      if (input.wasPressed('r') || input.wasPressed('R') || input.startPressed) {
        this.sfx.unlock();
        this.restart();
      }
      return;
    }
    if (this.state === 'paused') {
      if (input.wasPressed('p') || input.wasPressed('P')) this.state = 'playing';
      return;
    }

    // Playing.
    if (input.wasPressed('p') || input.wasPressed('P')) {
      this.state = 'paused';
      return;
    }
    if (input.wasPressed('m') || input.wasPressed('M')) this.sfx.toggleMute();
    if (input.wasPressed('r') || input.wasPressed('R')) {
      this.restart();
      return;
    }
    this.sfx.unlock();

    this.lamp.aim(input.mouseX, input.mouseY, input.mouseSeen,
      input.down('ArrowLeft') || input.down('a'),
      input.down('ArrowRight') || input.down('d'), dt);
    const wasOverheated = this.lamp.overheated;
    this.lamp.update(input.focusing, dt);
    if (this.lamp.overheated && !wasOverheated) {
      this.sfx.overheat();
      this.lamp.flicker = 0.5;
      this.floater(LAMP_X, LAMP_Y - 90, 'OVERHEATED!', '#ff5040');
    }

    this.waves.update(dt, this.enemies, WIDTH);
    const beamOn = !this.lamp.overheated;

    for (const e of this.enemies) {
      e.update(dt, LAMP_X, LAMP_Y);
      if (!beamOn) continue;
      const dist = this.lamp.beamHit(e.x, e.y);
      if (dist < 0) continue;
      if (e.kind === 'fog' && this.lamp.focused) {
        // Fog reflects a focused beam: heat spikes, no damage.
        this.lamp.cool(-14 * dt);
        e.flash = 0.12;
        continue;
      }
      e.hp -= this.lamp.damagePerSecond * dt;
      e.flash = 0.08;
      if (this.lamp.focused && Math.random() < dt * 8) this.sfx.shoot();
    }

    // Resolve kills, embers, and motes that reached the lamp.
    const survivors = [];
    const pending = [];
    for (const e of this.enemies) {
      if (e.hp <= 0) {
        const dist = Math.hypot(e.x - LAMP_X, e.y - LAMP_Y);
        const close = dist < CLOSE_BURN_DIST && e.kind !== 'ember' && e.kind !== 'fog';
        if (e.kind === 'ember') {
          this.lamp.cool(15);
          this.score.addBonus(25);
          this.floater(e.x, e.y - 14, '+25  COOLED', '#ffd94a');
        } else if (e.kind === 'fog') {
          this.score.addBonus(50);
          this.floater(e.x, e.y - 14, '+50', '#aeb9c6');
        } else {
          const pts = this.score.addKill(KINDS[e.kind].score, dist, close);
          this.burst(e.x, e.y, e.color, close ? 22 : 12);
          if (close) {
            this.shake = 0.18;
            this.sfx.closeBurn();
            this.floater(e.x, e.y - 14, `CLOSE BURN +${pts}`, '#7fe7ff');
          } else {
            this.sfx.kill();
            this.floater(e.x, e.y - 14, `+${pts}`, '#e8f1ff');
          }
        }
        continue;
      }
      if (e.reachedLamp) {
        this.burst(e.x, e.y, e.color, 16);
        this.sfx.hit();
        this.shake = 0.3;
        this.deathNote = e.kind === 'ember'
          ? 'AN EMBER REACHED THE SEA — IT BECAME GLOOM'
          : 'GLOOM REACHED THE LAMP';
        this.deathTimer = 2.2;
        const left = this.score.loseLife();
        if (e.kind === 'ember') pending.push(new Enemy('drifter', e.x, 520, this.rng, this.waves.wave));
        if (left <= 0) {
          this.state = 'gameover';
          this.score.best = Math.max(this.score.best, this.score.points);
          this.sfx.gameOver();
        }
        continue;
      }
      if (e.offBottom) {
        // A mote that slips past the bottom edge is gone — but an
        // ember that escapes becomes a drifter.
        if (e.kind === 'ember') {
          pending.push(new Enemy('drifter', e.x, 500, this.rng, this.waves.wave));
          this.floater(e.x, 500, 'EMBER BECAME GLOOM!', '#ff7a3c');
        }
        continue;
      }
      survivors.push(e);
    }
    this.enemies = survivors.concat(pending);

    // Wave cleared: bonus, then the next wave.
    if (this.state === 'playing' && this.waves.spawningDone && this.enemies.length === 0) {
      const bonus = 250 * this.waves.wave;
      this.score.addBonus(bonus);
      this.sfx.waveClear();
      this.floater(WIDTH / 2, 240, `WAVE CLEAR +${bonus}`, '#ffd94a');
      this.waves.startWave(this.waves.wave + 1);
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((this.rng() - 0.5) * 10 * this.shake, (this.rng() - 0.5) * 10 * this.shake);
    }
    render.drawBackground(ctx, WIDTH, HEIGHT, this.stars, this.time);
    if (this.state !== 'menu') {
      render.drawBeam(ctx, this.lamp, this.time);
      render.drawEnemies(ctx, this.enemies, this.waves.blackout, this.lamp);
      render.drawParticles(ctx, this.particles);
      render.drawLampBase(ctx, this.lamp, this.time);
      render.drawFloaters(ctx, this.floaters);
      render.drawHUD(ctx, this.score, this.waves.wave, this.lamp, WIDTH);
      if (this.waves.bannerTimer > 0) {
        render.drawBanner(ctx, this.waves.bannerText, WIDTH, Math.min(1, this.waves.bannerTimer));
      }
      if (this.deathTimer > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ff6b5e';
        ctx.font = 'bold 18px monospace';
        ctx.fillText(this.deathNote, WIDTH / 2, 110);
      }
      if (this.waves.blackout) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8b98a8';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('BLACKOUT — ONLY THE BEAM REVEALS THEM', WIDTH / 2, 140);
      }
    }
    if (this.state === 'menu') render.drawMenu(ctx, WIDTH, HEIGHT, this.score.best);
    if (this.state === 'gameover') render.drawGameOver(ctx, WIDTH, HEIGHT, this.score, this.waves.wave);
    if (this.state === 'paused') render.drawPaused(ctx, WIDTH, HEIGHT);
    ctx.restore();
  }
}
