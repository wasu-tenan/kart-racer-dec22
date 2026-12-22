// The heads-up display: lap counter, live position tower, item slot,
// speedometer, minimap with all 8 karts, banners and the results table.

import { FIELD, FONT, LAPS, PALETTE, TITLE, TAGLINE } from './config.js';
import { ITEMS, ITEM_KEYS } from './items.js';
import { WORLD } from './track.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(13,30,48,${alpha})`;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,63,0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}

function drawTitleBar(ctx, state) {
  panel(ctx, 18, 14, 520, 64);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `900 30px ${FONT}`;
  ctx.fillText(`🏮 ${TITLE}`, 36, 38);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `700 16.5px ${FONT}`;
  ctx.fillText(TAGLINE, 38, 64);
  void state;
}

function drawLapAndPosition(ctx, state) {
  const player = state.karts[0];
  panel(ctx, FIELD.width - 300, 14, 282, 92);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `900 40px ${FONT}`;
  const suffix = ['st', 'nd', 'rd'][player.position - 1] || 'th';
  ctx.fillText(`${player.position}${suffix}`, FIELD.width - 232, 48);
  ctx.font = `800 17px ${FONT}`;
  ctx.fillStyle = '#bcd6ea';
  ctx.fillText('POSITION', FIELD.width - 232, 84);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `900 40px ${FONT}`;
  ctx.fillText(`${player.lap}/${LAPS}`, FIELD.width - 96, 48);
  ctx.font = `800 17px ${FONT}`;
  ctx.fillStyle = '#bcd6ea';
  ctx.fillText('LAP', FIELD.width - 96, 84);
  ctx.strokeStyle = 'rgba(255,247,224,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(FIELD.width - 164, 28);
  ctx.lineTo(FIELD.width - 164, 92);
  ctx.stroke();
}

function drawTower(ctx, state) {
  const order = state.order;
  panel(ctx, 18, 92, 196, 34 + order.length * 27, 0.72);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#bcd6ea';
  ctx.font = `800 14px ${FONT}`;
  ctx.fillText('LIVE ORDER · 8 KARTS', 34, 110);
  order.forEach((kart, i) => {
    const y = 136 + i * 27;
    if (kart.isPlayer) {
      ctx.fillStyle = 'rgba(255,207,63,0.28)';
      roundRect(ctx, 26, y - 12, 180, 24, 8);
      ctx.fill();
    }
    ctx.fillStyle = kart.body;
    ctx.beginPath();
    ctx.arc(44, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,32,46,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `${kart.isPlayer ? '900' : '700'} 17px ${FONT}`;
    ctx.fillText(`${i + 1}. ${kart.name}`, 60, y + 1);
    ctx.textAlign = 'right';
    ctx.font = `700 14px ${FONT}`;
    ctx.fillStyle = '#bcd6ea';
    ctx.fillText(kart.finished ? 'FIN' : `L${kart.lap}`, 200, y + 1);
    ctx.textAlign = 'left';
  });
}

function drawItemSlot(ctx, state, time) {
  const player = state.karts[0];
  const x = FIELD.width - 148;
  const y = FIELD.height - 178;
  panel(ctx, x, y, 130, 140, 0.88);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#bcd6ea';
  ctx.font = `800 14px ${FONT}`;
  ctx.fillText('ITEM · E / CLICK', x + 65, y + 20);
  if (player.roulette > 0) {
    const key = ITEM_KEYS[Math.floor(time * 11) % ITEM_KEYS.length];
    ctx.font = '54px sans-serif';
    ctx.fillText(ITEMS[key].icon, x + 65, y + 66);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `800 15px ${FONT}`;
    ctx.fillText('rolling…', x + 65, y + 108);
  } else if (player.item) {
    const item = ITEMS[player.item];
    ctx.font = '56px sans-serif';
    ctx.fillText(item.icon, x + 65, y + 64);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `900 17px ${FONT}`;
    ctx.fillText(item.name, x + 65, y + 104);
    ctx.fillStyle = '#bcd6ea';
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText(item.blurb, x + 65, y + 122);
  } else {
    ctx.fillStyle = 'rgba(188,214,234,0.5)';
    ctx.font = `900 44px ${FONT}`;
    ctx.fillText('?', x + 65, y + 62);
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText('hit a lantern crate', x + 65, y + 104);
    ctx.fillText('12 on the track', x + 65, y + 122);
  }
  if (player.shield) {
    ctx.fillStyle = '#7fd4ff';
    ctx.font = `900 15px ${FONT}`;
    ctx.fillText('🫧 SHIELD UP', x + 65, y - 16);
  }
  if (player.starTimer > 0) {
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `900 15px ${FONT}`;
    ctx.fillText(`⭐ STAR ${player.starTimer.toFixed(1)}s`, x + 65, y - 36);
  }
}

function drawSpeed(ctx, state) {
  const player = state.karts[0];
  const kmh = Math.round(player.speed * 0.64);
  panel(ctx, 18, FIELD.height - 118, 218, 100, 0.82);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = player.boostTimer > 0 ? PALETTE.gold : PALETTE.paper;
  ctx.font = `900 46px ${FONT}`;
  ctx.fillText(String(kmh), 36, FIELD.height - 82);
  ctx.font = `800 16px ${FONT}`;
  ctx.fillStyle = '#bcd6ea';
  ctx.fillText('km/h', 132, FIELD.height - 70);
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`⏱ ${formatTime(state.raceTime)}`, 36, FIELD.height - 40);
  if (player.drifting) {
    const charge = Math.min(1, player.driftCharge / 0.85);
    ctx.fillStyle = 'rgba(255,247,224,0.25)';
    roundRect(ctx, 128, FIELD.height - 48, 92, 12, 6);
    ctx.fill();
    ctx.fillStyle = charge >= 1 ? '#ff8c42' : '#38b6ff';
    roundRect(ctx, 128, FIELD.height - 48, 92 * charge, 12, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `800 12px ${FONT}`;
    ctx.fillText('DRIFT', 128, FIELD.height - 58);
  } else if (player.boostTimer > 0) {
    ctx.fillStyle = '#ff8c42';
    ctx.font = `900 16px ${FONT}`;
    ctx.fillText('🔥 BOOST!', 128, FIELD.height - 42);
  }
}

function drawMinimap(ctx, state) {
  const w = 252;
  const h = 172;
  const x = FIELD.width - w - 18;
  const y = 118;
  panel(ctx, x, y, w, h, 0.66);
  const sx = (wx) => x + 12 + (wx / WORLD.width) * (w - 24);
  const sy = (wy) => y + 12 + (wy / WORLD.height) * (h - 24);
  ctx.beginPath();
  const pts = state.track.points;
  for (let i = 0; i < pts.length; i += 4) {
    if (i === 0) ctx.moveTo(sx(pts[i].x), sy(pts[i].y));
    else ctx.lineTo(sx(pts[i].x), sy(pts[i].y));
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(244,241,232,0.9)';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#3a4152';
  ctx.lineWidth = 4;
  ctx.stroke();
  const sc = state.track.shortcut;
  ctx.strokeStyle = '#d9a05b';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(sx(sc.ax), sy(sc.ay));
  ctx.lineTo(sx(sc.bx), sy(sc.by));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const crate of state.crates) {
    if (!crate.active) continue;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(sx(crate.x), sy(crate.y), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const kart of state.karts) {
    ctx.fillStyle = kart.body;
    ctx.strokeStyle = kart.isPlayer ? '#ffffff' : 'rgba(16,32,46,0.7)';
    ctx.lineWidth = kart.isPlayer ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.arc(sx(kart.x), sy(kart.y), kart.isPlayer ? 6 : 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#bcd6ea';
  ctx.font = `800 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LANTERN COVE · SHORTCUT = DASHED', x + 12, y + h - 12);
}

export function drawHud(ctx, state, time) {
  drawTitleBar(ctx, state);
  drawLapAndPosition(ctx, state);
  drawTower(ctx, state);
  drawMinimap(ctx, state);
  drawItemSlot(ctx, state, time);
  drawSpeed(ctx, state);
  if (state.banner && state.bannerTimer > 0) {
    const alpha = Math.min(1, state.bannerTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 58px ${FONT}`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(13,30,48,0.9)';
    ctx.strokeText(state.banner, FIELD.width / 2, 168);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(state.banner, FIELD.width / 2, 168);
    if (state.bannerSub) {
      ctx.font = `800 24px ${FONT}`;
      ctx.lineWidth = 7;
      ctx.strokeText(state.bannerSub, FIELD.width / 2, 214);
      ctx.fillStyle = PALETTE.paper;
      ctx.fillText(state.bannerSub, FIELD.width / 2, 214);
    }
    ctx.restore();
  }
}

export function drawCountdown(ctx, state) {
  const label = state.countdown > 0.55 ? String(Math.ceil(state.countdown - 0.55)) : 'GO!';
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  ctx.arc(FIELD.width / 2, 250, 74, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(13,30,48,0.85)';
  ctx.fill();
  ctx.strokeStyle = label === 'GO!' ? '#2fbf71' : PALETTE.gold;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = label === 'GO!' ? '#2fbf71' : PALETTE.paper;
  ctx.font = `900 ${label === 'GO!' ? 54 : 72}px ${FONT}`;
  ctx.fillText(label, FIELD.width / 2, 254);
  ctx.restore();
}

export function drawTitleScreen(ctx, state, time) {
  ctx.fillStyle = 'rgba(8,22,38,0.42)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, FIELD.width / 2 - 430, 118, 860, 452, 0.9);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `900 64px ${FONT}`;
  ctx.fillText(`🏮 ${TITLE} 🏮`, FIELD.width / 2, 188);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `800 25px ${FONT}`;
  ctx.fillText(TAGLINE, FIELD.width / 2, 240);
  ctx.font = `700 20px ${FONT}`;
  ctx.fillStyle = '#d7e7f5';
  const lines = [
    'You are Keeper Sari, kart #7. Beat Bimo, Ratna, Dimas, Ayu, Joko, Mira and Tono',
    'over 3 laps of the cove: 12 lantern crates, 6 items, 6 boost pads, 1 dirt shortcut.',
    '',
    'WASD / arrows drive · SHIFT drift for mini-turbo · E or click uses your item',
    'P pause · R restart · M mute · mouse hold = accelerate, move = steer',
  ];
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 292 + i * 32));
  const itemLine = Object.values(ITEMS).map((item) => `${item.icon} ${item.name}`).join('   ');
  ctx.font = `700 18px ${FONT}`;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(itemLine, FIELD.width / 2, 472);
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#2fbf71';
  roundRect(ctx, FIELD.width / 2 - 210, 498, 420, 54, 27);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 27px ${FONT}`;
  ctx.fillText('▶  PRESS ENTER TO RACE', FIELD.width / 2, 526);
  void state;
}

export function drawResults(ctx, state) {
  ctx.fillStyle = 'rgba(8,22,38,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, FIELD.width / 2 - 330, 92, 660, 520, 0.93);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const player = state.karts[0];
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `900 48px ${FONT}`;
  ctx.fillText(player.position === 1 ? '🏆 SARI WINS THE COVE!' : `🏁 FINISHED ${player.position}${['st', 'nd', 'rd'][player.position - 1] || 'th'}`, FIELD.width / 2, 150);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `800 21px ${FONT}`;
  ctx.fillText(`3 laps · your time ${formatTime(player.finishTime || state.raceTime)} · best ${state.bestTime ? formatTime(state.bestTime) : '—'}`, FIELD.width / 2, 196);
  state.order.forEach((kart, i) => {
    const y = 248 + i * 40;
    if (kart.isPlayer) {
      ctx.fillStyle = 'rgba(255,207,63,0.3)';
      roundRect(ctx, FIELD.width / 2 - 290, y - 18, 580, 36, 10);
      ctx.fill();
    }
    ctx.fillStyle = kart.body;
    ctx.beginPath();
    ctx.arc(FIELD.width / 2 - 252, y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.paper;
    ctx.font = `${kart.isPlayer ? '900' : '700'} 23px ${FONT}`;
    ctx.fillText(`${i + 1}.  ${kart.name}  #${kart.number}`, FIELD.width / 2 - 224, y);
    ctx.textAlign = 'right';
    ctx.font = `700 20px ${FONT}`;
    ctx.fillStyle = '#bcd6ea';
    ctx.fillText(kart.finished ? formatTime(kart.finishTime) : `lap ${kart.lap}/${LAPS}`, FIELD.width / 2 + 272, y);
    ctx.textAlign = 'center';
  });
  ctx.fillStyle = '#2fbf71';
  roundRect(ctx, FIELD.width / 2 - 190, 578, 380, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 24px ${FONT}`;
  ctx.fillText('↻  R — RACE AGAIN', FIELD.width / 2, 603);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,22,38,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.paper;
  ctx.font = `900 56px ${FONT}`;
  ctx.fillText('⏸ PAUSED', FIELD.width / 2, FIELD.height / 2 - 30);
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('P resume · R restart · M mute', FIELD.width / 2, FIELD.height / 2 + 28);
}
