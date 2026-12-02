// The wave director: how many motes a wave sends, how fast they come,
// and the Blackout that hides every mote on every fifth wave — only
// the beam cone reveals them for three seconds.

import { spawnEnemy } from './enemies.js';

export class WaveDirector {
  constructor(rng) {
    this.rng = rng;
    this.wave = 1;
    this.toSpawn = 0;
    this.spawnTimer = 0;
    this.blackoutTimer = 0;
    this.bannerTimer = 0;
    this.bannerText = '';
  }

  get blackout() {
    return this.blackoutTimer > 0;
  }

  get spawningDone() {
    return this.toSpawn <= 0;
  }

  startWave(n) {
    this.wave = n;
    this.toSpawn = 6 + n * 2;
    this.spawnTimer = 0.6;
    this.blackoutTimer = n % 5 === 0 ? 3 : 0;
    this.bannerTimer = 2.2;
    this.bannerText = n % 5 === 0 ? `WAVE ${n} — BLACKOUT!` : `WAVE ${n}`;
  }

  update(dt, enemies, width) {
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.blackoutTimer > 0) this.blackoutTimer -= dt;
    if (this.toSpawn > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        enemies.push(spawnEnemy(this.rng, this.wave, width));
        this.toSpawn--;
        const interval = Math.max(0.35, 1.15 - this.wave * 0.07);
        this.spawnTimer = interval * (0.7 + this.rng() * 0.6);
      }
    }
  }
}
