// The things drifting down out of the dark: Gloom motes in three
// patterns, grey Fog that punishes a focused beam, and golden Embers
// that cool the lamp when the beam burns them.

import { range } from './random.js';

export const KINDS = {
  drifter: { hp: 30, speed: 30, radius: 15, color: '#7fe7ff', score: 100 },
  weaver: { hp: 48, speed: 40, radius: 14, color: '#c78bff', score: 150 },
  swarmer: { hp: 20, speed: 62, radius: 10, color: '#ffb52e', score: 120 },
  fog: { hp: 9999, speed: 20, radius: 18, color: '#8b98a8', score: 50 },
  ember: { hp: 12, speed: 24, radius: 11, color: '#ffd94a', score: 25 },
};

export class Enemy {
  constructor(kind, x, y, rng, wave) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.baseX = x;
    this.hp = KINDS[kind].hp;
    this.maxHp = KINDS[kind].hp;
    this.speed = KINDS[kind].speed + wave * 2;
    this.radius = KINDS[kind].radius;
    this.color = KINDS[kind].color;
    this.phase = rng() * Math.PI * 2;
    this.age = 0;
    this.wobble = range(rng, 30, 80);
    this.flash = 0;
  }

  update(dt, lampX, lampY) {
    this.age += dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.kind === 'weaver') {
      this.y += this.speed * dt;
      this.x = this.baseX + Math.sin(this.age * 2.2 + this.phase) * this.wobble;
    } else if (this.kind === 'swarmer') {
      // Rushes the lamp: steers toward the base as it falls.
      const dx = lampX - this.x;
      const dy = lampY - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.x += (dx / d) * this.speed * dt + Math.sin(this.age * 5 + this.phase) * 12 * dt;
      this.y += (dy / d) * this.speed * dt;
    } else if (this.kind === 'fog') {
      this.y += this.speed * dt;
      this.x = this.baseX + Math.sin(this.age * 0.9 + this.phase) * 26;
    } else {
      this.y += this.speed * dt;
    }
  }

  get reachedLamp() {
    return this.y >= 540 && Math.abs(this.x - 480) < 34;
  }

  get offBottom() {
    return this.y > 620;
  }
}

// Pick what spawns next on a wave: drifters always, weavers from
// wave 3, swarmers from wave 6, fog from wave 2, embers from wave 2.
export function pickSpawnKind(rng, wave) {
  const roll = rng();
  if (wave >= 2 && roll < 0.10) return 'ember';
  if (wave >= 2 && roll < 0.22) return 'fog';
  if (wave >= 6 && roll < 0.45) return 'swarmer';
  if (wave >= 3 && roll < 0.68) return 'weaver';
  return 'drifter';
}

export function spawnEnemy(rng, wave, width) {
  const kind = pickSpawnKind(rng, wave);
  const x = range(rng, 40, width - 40);
  return new Enemy(kind, x, -24, rng, wave);
}
