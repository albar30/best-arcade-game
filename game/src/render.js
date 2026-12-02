// All drawing: the night sea, the beam, the lamp, the motes, the HUD
// (score at the top, lives in the corner, wave number, heat bar) and
// the menu / pause / game-over screens. Everything is drawn with the
// canvas API — no image files, no fonts fetched from the network.

import { LAMP_X, LAMP_Y, BEAM_LENGTH } from './lamp.js';

export function drawBackground(ctx, w, h, stars, time) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#04060f');
  g.addColorStop(0.7, '#0a1230');
  g.addColorStop(1, '#0d1a33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#cfe4ff';
  for (const s of stars) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * s.tw + s.ph));
    ctx.globalAlpha = tw * s.a;
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  // The sea at the bottom.
  ctx.fillStyle = '#06101f';
  ctx.fillRect(0, 572, w, h - 572);
  ctx.fillStyle = '#123a5e';
  for (let x = 0; x < w; x += 48) {
    const y = 580 + Math.sin(time * 1.4 + x * 0.05) * 3;
    ctx.fillRect(x, y, 26, 2);
  }
}

export function drawBeam(ctx, lamp, time) {
  if (lamp.overheated) return;
  const ang = lamp.angle;
  const half = lamp.halfWidth;
  const bx = LAMP_X + Math.sin(ang) * BEAM_LENGTH;
  const by = LAMP_Y - Math.cos(ang) * BEAM_LENGTH;
  const leftX = LAMP_X + Math.sin(ang - half) * BEAM_LENGTH;
  const leftY = LAMP_Y - Math.cos(ang - half) * BEAM_LENGTH;
  const rightX = LAMP_X + Math.sin(ang + half) * BEAM_LENGTH;
  const rightY = LAMP_Y - Math.cos(ang + half) * BEAM_LENGTH;
  const grad = ctx.createRadialGradient(LAMP_X, LAMP_Y, 10, LAMP_X, LAMP_Y, BEAM_LENGTH);
  const core = lamp.focused ? 'rgba(255, 240, 180, 0.85)' : 'rgba(255, 205, 90, 0.34)';
  const edge = lamp.focused ? 'rgba(255, 180, 40, 0.10)' : 'rgba(255, 180, 40, 0.05)';
  grad.addColorStop(0, core);
  grad.addColorStop(1, edge);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(LAMP_X, LAMP_Y);
  ctx.lineTo(leftX, leftY);
  ctx.lineTo(bx, by);
  ctx.lineTo(rightX, rightY);
  ctx.closePath();
  ctx.fill();
  // Hot core line when focused.
  if (lamp.focused) {
    ctx.strokeStyle = 'rgba(255, 246, 200, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(LAMP_X, LAMP_Y);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  // Flicker ring while overheated-cooling.
  if (lamp.flicker > 0) {
    ctx.strokeStyle = 'rgba(255, 80, 60, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(LAMP_X, LAMP_Y, 30 + Math.sin(time * 30) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawLampBase(ctx, lamp, time) {
  ctx.save();
  ctx.translate(LAMP_X, LAMP_Y);
  // Stone base.
  ctx.fillStyle = '#2a3350';
  ctx.fillRect(-34, -6, 68, 22);
  ctx.fillStyle = '#3d4a6e';
  ctx.fillRect(-26, -16, 52, 12);
  // The lamp glass: amber when ready, red while overheated.
  const glow = lamp.overheated ? '#ff5040' : '#ffd94a';
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
  ctx.beginPath();
  ctx.arc(0, -26, 7, 0, Math.PI * 2);
  ctx.fill();
  // Rotating cap points along the beam.
  ctx.rotate(lamp.angle);
  ctx.fillStyle = '#1b2340';
  ctx.fillRect(-4, -52, 8, 26);
  ctx.restore();
  // Heat arc around the lamp.
  if (lamp.heat > 1) {
    ctx.strokeStyle = lamp.heat > 75 ? '#ff5040' : '#ffb52e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(LAMP_X, LAMP_Y - 10, 44, -Math.PI / 2, -Math.PI / 2 + (lamp.heat / 100) * Math.PI * 2);
    ctx.stroke();
  }
  void time;
}

function drawMote(ctx, e, blackout, lamp) {
  if (blackout && e.kind !== 'ember') {
    // Blackout: a mote is only visible inside the beam cone.
    if (lamp.beamHit(e.x, e.y) < 0) return;
  }
  const r = e.radius;
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.flash > 0) ctx.globalAlpha = 0.7 + 0.3 * Math.sin(e.flash * 40);
  if (e.kind === 'fog') {
    // Grey puff: soft circles, no sharp edge.
    ctx.fillStyle = 'rgba(139, 152, 168, 0.55)';
    ctx.beginPath(); ctx.arc(-6, 2, r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -3, r * 0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aeb9c6';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FOG', 0, -r - 6);
  } else if (e.kind === 'ember') {
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a5b00';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('COOL', 0, 3);
  } else {
    // Teardrop Gloom mote with glowing eyes.
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.moveTo(0, -r - 6);
    ctx.quadraticCurveTo(r + 4, -r * 0.2, r * 0.7, r * 0.6);
    ctx.quadraticCurveTo(0, r + 6, -r * 0.7, r * 0.6);
    ctx.quadraticCurveTo(-r - 4, -r * 0.2, 0, -r - 6);
    ctx.fill();
    ctx.fillStyle = '#04060f';
    ctx.beginPath(); ctx.arc(-r * 0.35, -2, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.35, -2, 2.4, 0, Math.PI * 2); ctx.fill();
    // Health bar for tough motes.
    if (e.hp < e.maxHp && e.maxHp > 30) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(-r, -r - 12, r * 2, 3);
      ctx.fillStyle = '#ff6b5e';
      ctx.fillRect(-r, -r - 12, r * 2 * (e.hp / e.maxHp), 3);
    }
  }
  ctx.restore();
}

export function drawEnemies(ctx, enemies, blackout, lamp) {
  for (const e of enemies) drawMote(ctx, e, blackout, lamp);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawHUD(ctx, score, wave, lamp, w) {
  // Top bar: score left, wave centre, lives top-right corner.
  ctx.fillStyle = 'rgba(2, 4, 12, 0.72)';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`SCORE ${String(score.points).padStart(6, '0')}`, 16, 30);
  ctx.textAlign = 'center';
  ctx.fillText(`WAVE ${wave}`, w / 2, 30);
  ctx.textAlign = 'right';
  ctx.fillText('LIVES', w - 110, 30);
  for (let i = 0; i < 3; i++) {
    const x = w - 92 + i * 26;
    ctx.fillStyle = i < score.lives ? '#ffd94a' : 'rgba(255, 217, 74, 0.18)';
    ctx.beginPath();
    ctx.arc(x, 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < score.lives ? '#fff3c4' : 'rgba(255, 243, 196, 0.15)';
    ctx.beginPath();
    ctx.arc(x, 22, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Multiplier + chain under the score.
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = score.multiplier > 1 ? '#7fe7ff' : '#9fb4d8';
  ctx.fillText(`MULTIPLIER x${score.multiplier}   CHAIN ${score.chain}`, 16, 66);
  // Heat bar, bottom centre.
  const bw = 300;
  const bx = (w - bw) / 2;
  const by = 592;
  ctx.fillStyle = 'rgba(2, 4, 12, 0.72)';
  ctx.fillRect(bx - 8, by - 18, bw + 16, 22);
  ctx.fillStyle = '#1b2340';
  ctx.fillRect(bx, by - 12, bw, 10);
  ctx.fillStyle = lamp.overheated ? '#ff5040' : lamp.heat > 75 ? '#ff7a3c' : '#ffb52e';
  ctx.fillRect(bx, by - 12, bw * (lamp.heat / 100), 10);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(lamp.overheated ? 'OVERHEATED — BEAM DOWN!' : `HEAT ${Math.round(lamp.heat)}%`, w / 2, by - 22);
}

export function drawBanner(ctx, text, w, alpha) {
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(text, w / 2, 190);
  ctx.globalAlpha = 1;
}

export function drawMenu(ctx, w, h, best) {
  ctx.fillStyle = 'rgba(2, 4, 12, 0.78)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 64px monospace';
  ctx.fillText('LUMEN LOCK', w / 2, 150);
  ctx.fillStyle = '#7fe7ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('You are the lighthouse. Hold the dark back.', w / 2, 190);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = '16px monospace';
  ctx.fillText('Aim the beam with the MOUSE or ARROW KEYS.', w / 2, 250);
  ctx.fillText('Hold SPACE or CLICK to FOCUS the beam: fast burn, fast heat.', w / 2, 278);
  ctx.fillText('Burn Gloom close to the lamp for 5x CLOSE BURNS.', w / 2, 306);
  ctx.fillText('Grey FOG reflects a focused beam — use the wide beam.', w / 2, 334);
  ctx.fillText('Burn golden EMBERS to cool the lamp. Never let Gloom touch it.', w / 2, 362);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 22px monospace';
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) ctx.fillText('PRESS ENTER OR CLICK TO START', w / 2, 440);
  if (best > 0) {
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '16px monospace';
    ctx.fillText(`BEST SCORE THIS SESSION: ${best}`, w / 2, 480);
  }
}

export function drawGameOver(ctx, w, h, score, wave) {
  ctx.fillStyle = 'rgba(12, 2, 4, 0.82)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 56px monospace';
  ctx.fillText('GAME OVER', w / 2, 190);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = '20px monospace';
  ctx.fillText('The dark has taken the lighthouse.', w / 2, 230);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(`FINAL SCORE  ${score.points}`, w / 2, 300);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = '20px monospace';
  ctx.fillText(`WAVE REACHED  ${wave}`, w / 2, 340);
  ctx.fillText(`BEST THIS SESSION  ${score.best}`, w / 2, 372);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 22px monospace';
  const blink = Math.floor(Date.now() / 500) % 2 === 0;
  if (blink) ctx.fillText('PRESS R FOR AN INSTANT RESTART', w / 2, 440);
}

export function drawPaused(ctx, w, h) {
  ctx.fillStyle = 'rgba(2, 4, 12, 0.7)';
  ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 44px monospace';
  ctx.fillText('PAUSED', w / 2, 280);
  ctx.fillStyle = '#e8f1ff';
  ctx.font = '18px monospace';
  ctx.fillText('Press P to keep playing', w / 2, 320);
}
