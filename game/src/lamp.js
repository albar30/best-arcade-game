// The lighthouse lamp: a fixed base at the bottom of the screen whose
// rotating beam is the player's only weapon. A wide beam chips slowly
// and cools; a focused beam burns fast but builds heat. At 100% heat
// the lamp overheats and goes blind for two seconds.

export const LAMP_X = 480;
export const LAMP_Y = 556;
export const BEAM_LENGTH = 640;
export const MAX_ANGLE = 1.35; // radians from straight up, each side

export class Lamp {
  constructor() {
    this.angle = 0; // 0 = straight up, + = to the right
    this.heat = 0;
    this.overheated = false;
    this.blindTimer = 0;
    this.focused = false;
    this.flicker = 0;
  }

  get halfWidth() {
    return this.focused ? 0.055 : 0.24;
  }

  get damagePerSecond() {
    return this.focused ? 260 : 42;
  }

  // Aim the beam: the mouse points it, arrow keys sweep it.
  aim(mouseX, mouseY, mouseSeen, left, right, dt) {
    if (mouseSeen) {
      const dx = mouseX - LAMP_X;
      const dy = LAMP_Y - mouseY;
      if (dy > 12) {
        const target = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, Math.atan2(dx, dy)));
        this.angle += (target - this.angle) * Math.min(1, dt * 18);
      }
    }
    if (left) this.angle -= dt * 2.4;
    if (right) this.angle += dt * 2.4;
    this.angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, this.angle));
  }

  update(wantFocus, dt) {
    if (this.overheated) {
      this.blindTimer -= dt;
      this.heat = Math.max(0, this.heat - 55 * dt);
      if (this.blindTimer <= 0 && this.heat <= 40) this.overheated = false;
      this.focused = false;
      return;
    }
    this.focused = wantFocus;
    if (this.focused) {
      this.heat += 38 * dt;
      if (this.heat >= 100) {
        this.heat = 100;
        this.overheated = true;
        this.blindTimer = 2;
        this.focused = false;
      }
    } else {
      this.heat = Math.max(0, this.heat - 15 * dt);
    }
    if (this.flicker > 0) this.flicker -= dt;
  }

  cool(amount) {
    this.heat = Math.max(0, this.heat - amount);
  }

  // Is a point inside the beam cone? Returns distance from the lamp, or -1.
  beamHit(x, y) {
    const dx = x - LAMP_X;
    const dy = LAMP_Y - y;
    const dist = Math.hypot(dx, dy);
    if (dist > BEAM_LENGTH || dy < -20) return -1;
    const ang = Math.atan2(dx, dy);
    let diff = ang - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= this.halfWidth ? dist : -1;
  }
}
