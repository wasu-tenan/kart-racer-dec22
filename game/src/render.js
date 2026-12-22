// Drawing Lantern Cove at dusk: water, island, ribbon track with kerbs,
// lantern glow, 8 distinct karts, item crates, boost pads and confetti.

import { PALETTE, FONT } from './config.js';
import { WORLD, TRACK_HALF_WIDTH, SHORTCUT_HALF_WIDTH, pointAt } from './track.js';
import { ITEMS } from './items.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function trackPath(ctx, track, lateral = 0) {
  ctx.beginPath();
  const pts = track.points;
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i];
    const x = p.x + p.nx * lateral;
    const y = p.y + p.ny * lateral;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawWater(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.height);
  grad.addColorStop(0, '#0d4a75');
  grad.addColorStop(0.55, PALETTE.water);
  grad.addColorStop(1, '#0a3a5f');
  ctx.fillStyle = grad;
  ctx.fillRect(-400, -400, WORLD.width + 800, WORLD.height + 800);
  ctx.strokeStyle = 'rgba(190,230,255,0.16)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = ((i * 337) % (WORLD.width + 200)) - 100;
    const y = ((i * 211) % (WORLD.height + 160)) - 80;
    const wobble = Math.sin(time * 0.9 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.arc(x + wobble, y, 26 + (i % 4) * 9, Math.PI * 1.08, Math.PI * 1.72);
    ctx.stroke();
  }
  // Sunset glitter path on the west water.
  const glitter = ctx.createLinearGradient(0, 0, 620, 0);
  glitter.addColorStop(0, 'rgba(255,170,80,0.30)');
  glitter.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glitter;
  ctx.fillRect(-400, -400, 1020, WORLD.height + 800);
}

function drawIsland(ctx) {
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.ellipse(1290, 885, 1240, 800, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 7;
  ctx.stroke();
  const grass = ctx.createRadialGradient(1290, 840, 180, 1290, 885, 1180);
  grass.addColorStop(0, '#4cae63');
  grass.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = grass;
  ctx.beginPath();
  ctx.ellipse(1290, 885, 1152, 722, 0, 0, Math.PI * 2);
  ctx.fill();
  // Mown stripes on the infield.
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(1290, 885, 1152, 722, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let x = 120; x < WORLD.width; x += 150) ctx.fillRect(x, 60, 75, WORLD.height - 120);
  ctx.restore();
}

function drawShortcut(ctx, track) {
  const sc = track.shortcut;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#9a7143';
  ctx.lineWidth = SHORTCUT_HALF_WIDTH * 2 + 14;
  ctx.beginPath();
  ctx.moveTo(sc.ax, sc.ay);
  ctx.quadraticCurveTo((sc.ax + sc.bx) / 2, (sc.ay + sc.by) / 2 - 42, sc.bx, sc.by);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.dirt;
  ctx.lineWidth = SHORTCUT_HALF_WIDTH * 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,30,0.35)';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 22]);
  ctx.stroke();
  ctx.setLineDash([]);
  const sign = track.scenery.sign;
  ctx.save();
  ctx.translate(sign.x, sign.y);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-4, 0, 8, 44);
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, -118, -34, 236, 40, 8);
  ctx.fill();
  ctx.strokeStyle = '#5e3c1f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `bold 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("SARI'S SHORTCUT →", 0, -13);
  ctx.restore();
}

function drawTrack(ctx, track, time) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  trackPath(ctx, track);
  ctx.strokeStyle = PALETTE.kerbWhite;
  ctx.lineWidth = TRACK_HALF_WIDTH * 2 + 22;
  ctx.stroke();
  trackPath(ctx, track);
  ctx.strokeStyle = PALETTE.kerbRed;
  ctx.lineWidth = TRACK_HALF_WIDTH * 2 + 22;
  ctx.setLineDash([34, 34]);
  ctx.lineDashOffset = 17;
  ctx.stroke();
  ctx.setLineDash([]);
  trackPath(ctx, track);
  ctx.strokeStyle = PALETTE.asphalt;
  ctx.lineWidth = TRACK_HALF_WIDTH * 2;
  ctx.stroke();
  trackPath(ctx, track);
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = TRACK_HALF_WIDTH * 2 - 44;
  ctx.stroke();
  trackPath(ctx, track);
  ctx.strokeStyle = 'rgba(255,247,224,0.75)';
  ctx.lineWidth = 5;
  ctx.setLineDash([30, 42]);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const side of [-1, 1]) {
    trackPath(ctx, track, side * (TRACK_HALF_WIDTH - 5));
    ctx.strokeStyle = 'rgba(255,247,224,0.9)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  drawFinishLine(ctx, track, time);
}

function drawFinishLine(ctx, track, time) {
  const at = pointAt(track, 0, 0);
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(at.angle);
  const rows = 2;
  const cols = 10;
  const cellW = 17;
  const cellH = (TRACK_HALF_WIDTH * 2) / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#14181f' : '#f7f4ea';
      ctx.fillRect(-cellW + r * cellW, -TRACK_HALF_WIDTH + c * cellH, cellW, cellH);
    }
  }
  ctx.restore();
  // Start gantry with the race name, readable from the grid.
  const left = pointAt(track, 0, -TRACK_HALF_WIDTH - 34);
  const right = pointAt(track, 0, TRACK_HALF_WIDTH + 34);
  ctx.strokeStyle = '#26313d';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(right.x, right.y);
  ctx.stroke();
  ctx.save();
  ctx.translate(at.x, at.y - TRACK_HALF_WIDTH - 52);
  ctx.fillStyle = '#173a5e';
  roundRect(ctx, -238, -30, 476, 60, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `900 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🏮 LANTERN COVE GP 🏮', 0, 2);
  ctx.restore();
  void time;
}

function drawBoostPads(ctx, state, time) {
  for (const pad of state.boostPads) {
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.angle);
    const pulse = 0.75 + Math.sin(time * 6 + pad.s) * 0.25;
    ctx.fillStyle = `rgba(64,196,255,${0.5 * pulse})`;
    roundRect(ctx, -34, -30, 68, 60, 10);
    ctx.fill();
    ctx.strokeStyle = '#bdefff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#eaf9ff';
    for (const off of [-16, 6]) {
      ctx.beginPath();
      ctx.moveTo(off, -20);
      ctx.lineTo(off + 20, 0);
      ctx.lineTo(off, 20);
      ctx.lineTo(off + 8, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawCrates(ctx, state, time) {
  for (const crate of state.crates) {
    if (!crate.active) continue;
    const bob = Math.sin(time * 3.2 + crate.phase) * 4;
    const glow = ctx.createRadialGradient(crate.x, crate.y + bob, 4, crate.x, crate.y + bob, 52);
    glow.addColorStop(0, 'rgba(255,190,80,0.55)');
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(crate.x, crate.y + bob, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(crate.x, crate.y + bob);
    ctx.rotate(Math.sin(time * 2 + crate.phase) * 0.14);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 24 - bob, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const body = ctx.createLinearGradient(0, -24, 0, 24);
    body.addColorStop(0, '#ffe29a');
    body.addColorStop(0.5, '#ffb347');
    body.addColorStop(1, '#e07b2a');
    ctx.fillStyle = body;
    roundRect(ctx, -23, -24, 46, 48, 13);
    ctx.fill();
    ctx.strokeStyle = '#9c4a12';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(156,74,18,0.65)';
    ctx.lineWidth = 2.5;
    for (const off of [-13, 0, 13]) {
      ctx.beginPath();
      ctx.moveTo(off, -23);
      ctx.quadraticCurveTo(off * 1.7, 0, off, 23);
      ctx.stroke();
    }
    ctx.fillStyle = '#7c3a10';
    ctx.fillRect(-11, -31, 22, 8);
    ctx.fillRect(-11, 23, 22, 8);
    ctx.fillStyle = '#fff7e0';
    ctx.font = `900 27px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 2);
    ctx.restore();
  }
}

function drawHazards(ctx, state) {
  for (const hazard of state.hazards) {
    ctx.save();
    ctx.translate(hazard.x, hazard.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(2, 8, 21, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae3f';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4c6b24';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
      ctx.stroke();
    }
    ctx.fillStyle = '#a8cc6a';
    ctx.beginPath();
    ctx.arc(-5, -5, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPalm(ctx, palm, time) {
  ctx.save();
  ctx.translate(palm.x, palm.y);
  ctx.scale(palm.size, palm.size);
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.beginPath();
  ctx.ellipse(16, 12, 42, 15, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(palm.lean * 46, -34, palm.lean * 74, -58);
  ctx.stroke();
  const topX = palm.lean * 74;
  const topY = -58;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.sin(time * 1.3 + palm.phase) * 0.05;
    ctx.strokeStyle = i % 2 ? '#2f8f4e' : '#3cab5f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(a) * 34, topY + Math.sin(a) * 20 - 14,
      topX + Math.cos(a) * 58, topY + Math.sin(a) * 34 + 8,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4423';
  for (const off of [-7, 6]) {
    ctx.beginPath();
    ctx.arc(topX + off, topY + 7, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHouse(ctx, house) {
  ctx.save();
  ctx.translate(house.x, house.y);
  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  roundRect(ctx, -40, -26, 92, 66, 6);
  ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, -46, -34, 92, 66, 6);
  ctx.fill();
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(-56, -30);
  ctx.lineTo(0, -66);
  ctx.lineTo(56, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(-34, -16, 18, 18);
  ctx.fillRect(16, -16, 18, 18);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-8, 2, 17, 30);
  ctx.restore();
}

function drawBoat(ctx, boat, time) {
  const hulls = ['#c0392b', '#2471a3', '#b9770e', '#117864', '#6c3483'];
  ctx.save();
  ctx.translate(boat.x, boat.y + Math.sin(time * 1.4 + boat.phase) * 4);
  ctx.rotate(boat.angle);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.ellipse(-38, 0, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hulls[boat.hue];
  ctx.beginPath();
  ctx.moveTo(-44, -15);
  ctx.lineTo(30, -15);
  ctx.lineTo(52, 0);
  ctx.lineTo(30, 15);
  ctx.lineTo(-44, 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7f4ea';
  ctx.fillRect(-24, -10, 34, 20);
  ctx.strokeStyle = '#5e3c1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(14, -52);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,247,224,0.95)';
  ctx.beginPath();
  ctx.moveTo(16, -50);
  ctx.lineTo(16, -6);
  ctx.lineTo(44, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLighthouse(ctx, spot, time) {
  const beamAngle = time * 0.45;
  const beam = ctx.createRadialGradient(spot.x, spot.y - 96, 10, spot.x, spot.y - 96, 430);
  beam.addColorStop(0, 'rgba(255,230,150,0.34)');
  beam.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.save();
  ctx.translate(spot.x, spot.y - 96);
  ctx.rotate(beamAngle);
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 430, -0.16, 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(14, 10, 52, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#d64541' : '#f7f4ea';
    const w = 58 - i * 6;
    ctx.fillRect(-w / 2, -i * 24 - 24, w, 24);
  }
  ctx.fillStyle = '#26313d';
  ctx.fillRect(-24, -142, 48, 22);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(0, -131, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#173a5e';
  ctx.beginPath();
  ctx.moveTo(-30, -142);
  ctx.lineTo(0, -172);
  ctx.lineTo(30, -142);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `900 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText("SARI'S LIGHT", 0, 34);
  ctx.restore();
}

function drawGrandstand(ctx, spot, time) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.fillStyle = '#173a5e';
  roundRect(ctx, -330, -16, 660, 104, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  const crowd = ['#ffcf3f', '#e5534b', '#38b6ff', '#2fbf71', '#ff7eb6', '#f4f1e8'];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 44; i++) {
      const bounce = Math.abs(Math.sin(time * 3 + i * 0.8 + row)) * 5;
      ctx.fillStyle = crowd[(i + row * 2) % crowd.length];
      ctx.beginPath();
      ctx.arc(-308 + i * 14.3, 16 + row * 24 - bounce, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `900 25px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('★ LANTERN COVE GRANDSTAND ★', 0, -30);
  ctx.restore();
}

function drawLanterns(ctx, track, time) {
  for (const lantern of track.scenery.lanterns) {
    const flicker = 0.82 + Math.sin(time * 5 + lantern.phase) * 0.18;
    const glow = ctx.createRadialGradient(lantern.x, lantern.y, 2, lantern.x, lantern.y, 58);
    glow.addColorStop(0, `rgba(255,190,80,${0.5 * flicker})`);
    glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lantern.x, lantern.y + 16);
    ctx.lineTo(lantern.x, lantern.y - 8);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(lantern.x, lantern.y - 16, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9c4a12';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawKart(ctx, kart, time, showName) {
  const spinning = kart.spinTimer > 0;
  const angle = kart.angle + (spinning ? kart.spinAngle : 0);
  ctx.save();
  ctx.translate(kart.x, kart.y);
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(4, 9, 30, 16, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(angle);
  if (kart.boostTimer > 0 && kart.speed > 120) {
    const flame = 26 + Math.sin(time * 42 + kart.index) * 9;
    for (const side of [-10, 10]) {
      const grad = ctx.createLinearGradient(-26, side, -26 - flame, side);
      grad.addColorStop(0, '#fff3b0');
      grad.addColorStop(0.45, '#ff9f43');
      grad.addColorStop(1, 'rgba(229,83,75,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-25, side - 6);
      ctx.lineTo(-26 - flame, side);
      ctx.lineTo(-25, side + 6);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Wheels.
  ctx.fillStyle = '#191d24';
  for (const [wx, wy] of [[16, -19], [16, 19], [-17, -20], [-17, 20]]) {
    roundRect(ctx, wx - 9, wy - 6, 18, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#454e63';
    ctx.beginPath();
    ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#191d24';
  }
  // Body: nose, side pods, seat and spoiler in the racer's colours.
  ctx.fillStyle = kart.trim;
  roundRect(ctx, -30, -21, 14, 42, 5);
  ctx.fill();
  const bodyGrad = ctx.createLinearGradient(0, -20, 0, 20);
  bodyGrad.addColorStop(0, kart.body);
  bodyGrad.addColorStop(1, kart.trim);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(30, -15, 12, -17);
  ctx.lineTo(-20, -18);
  ctx.quadraticCurveTo(-29, -12, -29, 0);
  ctx.quadraticCurveTo(-29, 12, -20, 18);
  ctx.lineTo(12, 17);
  ctx.quadraticCurveTo(30, 15, 34, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,32,46,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#26313d';
  roundRect(ctx, -16, -12, 22, 24, 7);
  ctx.fill();
  // Driver: shoulders, helmet with stripe, goggles.
  ctx.fillStyle = kart.trim;
  ctx.beginPath();
  ctx.ellipse(-4, 0, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = kart.skin;
  ctx.beginPath();
  ctx.arc(1, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = kart.body;
  ctx.beginPath();
  ctx.arc(-1.5, 0, 10.5, Math.PI * 0.55, Math.PI * 1.45);
  ctx.fill();
  ctx.fillStyle = '#173a5e';
  roundRect(ctx, 4, -8, 7, 16, 3);
  ctx.fill();
  // Number roundel on the nose.
  ctx.fillStyle = '#fff7e0';
  ctx.beginPath();
  ctx.arc(20, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `900 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(kart.number), 20, 1);
  ctx.restore();

  if (kart.shield) {
    ctx.strokeStyle = 'rgba(127,212,255,0.9)';
    ctx.lineWidth = 3.5;
    ctx.fillStyle = 'rgba(127,212,255,0.16)';
    ctx.beginPath();
    ctx.arc(kart.x, kart.y, 40 + Math.sin(time * 5) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (kart.starTimer > 0) {
    const hues = ['#ffcf3f', '#ff7eb6', '#38b6ff', '#2fbf71'];
    ctx.strokeStyle = hues[Math.floor(time * 9 + kart.index) % hues.length];
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -time * 60;
    ctx.beginPath();
    ctx.arc(kart.x, kart.y, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (showName) {
    ctx.save();
    ctx.translate(kart.x, kart.y - 46);
    ctx.font = `800 16px ${FONT}`;
    const label = `${kart.position}. ${kart.name}`;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = kart.isPlayer ? 'rgba(255,207,63,0.95)' : 'rgba(16,32,46,0.78)';
    roundRect(ctx, -w / 2, -13, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = kart.isPlayer ? PALETTE.ink : PALETTE.paper;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    if (kart.isPlayer) {
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.moveTo(-8, 16);
      ctx.lineTo(8, 16);
      ctx.lineTo(0, 27);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  if (kart.item && !kart.isPlayer) {
    ctx.font = '19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[kart.item].icon, kart.x + 30, kart.y - 30);
  }
}

function drawProjectiles(ctx, state) {
  for (const shell of state.projectiles) {
    ctx.save();
    ctx.translate(shell.x, shell.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(2, 8, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(shell.spin);
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5e3c1f';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#5e3c1f';
    for (const [dx, dy] of [[-5, -4], [5, -4], [0, 5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, state, camera, time) {
  const track = state.track;
  ctx.save();
  ctx.translate(camera.viewW / 2, camera.viewH / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  drawWater(ctx, time);
  for (const boat of track.scenery.boats) drawBoat(ctx, boat, time);
  drawIsland(ctx);
  drawShortcut(ctx, track);
  drawTrack(ctx, track, time);
  drawBoostPads(ctx, state, time);
  for (const kart of state.karts) {
    for (const mark of kart.skidMarks) {
      ctx.fillStyle = mark.dirt ? 'rgba(120,85,45,0.4)' : 'rgba(10,12,16,0.42)';
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawHazards(ctx, state);
  drawCrates(ctx, state, time);
  for (const house of track.scenery.houses) drawHouse(ctx, house);
  drawGrandstand(ctx, track.scenery.grandstand, time);
  const sorted = [...state.karts].sort((a, b) => a.y - b.y);
  for (const kart of sorted) drawKart(ctx, kart, time, true);
  drawProjectiles(ctx, state);
  drawParticles(ctx, state);
  for (const palm of track.scenery.palms) drawPalm(ctx, palm, time);
  drawLanterns(ctx, track, time);
  drawLighthouse(ctx, track.scenery.lighthouse, time);
  ctx.restore();

  // Dusk grade + monsoon rain, in screen space.
  const dusk = ctx.createLinearGradient(0, 0, 0, camera.viewH);
  dusk.addColorStop(0, 'rgba(38,32,84,0.20)');
  dusk.addColorStop(0.5, 'rgba(255,140,66,0.05)');
  dusk.addColorStop(1, 'rgba(10,24,48,0.18)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, camera.viewW, camera.viewH);
  if (state.monsoonTimer > 0) {
    ctx.strokeStyle = 'rgba(190,225,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = ((i * 173 + time * 620) % (camera.viewW + 120)) - 60;
      const y = ((i * 257 + time * 980) % (camera.viewH + 80)) - 40;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 9, y + 26);
    }
    ctx.stroke();
  }
}
