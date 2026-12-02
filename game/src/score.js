// Score, chain multiplier and lives. Risk pays: a kill made close to
// the lamp (a Close Burn) is worth 5x, and every three Close Burns
// without losing a life raise the multiplier — up to x4.

export const CLOSE_BURN_DIST = 230;

export class Score {
  constructor() {
    this.points = 0;
    this.lives = 3;
    this.chain = 0;
    this.best = 0;
  }

  get multiplier() {
    return Math.min(4, 1 + Math.floor(this.chain / 3));
  }

  addKill(kindScore, dist, close) {
    let pts = kindScore;
    if (close) pts = 500;
    pts *= this.multiplier;
    this.points += pts;
    if (close) this.chain++;
    return pts;
  }

  addBonus(pts) {
    this.points += pts;
  }

  loseLife() {
    this.lives--;
    this.chain = 0;
    return this.lives;
  }

  get gameOver() {
    return this.lives <= 0;
  }

  reset() {
    this.best = Math.max(this.best, this.points);
    this.points = 0;
    this.lives = 3;
    this.chain = 0;
  }
}
