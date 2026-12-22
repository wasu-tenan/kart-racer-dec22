// Lantern Cove GP — Keeper Sari's 8-kart, 3-lap, 12-lantern night race.
// Game loop, input, camera, item pickups, race phases and screenshot scenes.

import { FIELD, STEP, LAPS, BEST_KEY } from './config.js';
import { buildTrack, pointAt } from './track.js';
import { createKarts, rivalInput, stepKart, rankKarts, collideKarts } from './racers.js';
import { makeCrates, makeBoostPads, rollItem, stepProjectiles, useItem, hitKart, ITEMS } from './items.js';
import { drawWorld } from './render.js';
import { drawHud, drawCountdown, drawTitleScreen, drawResults, drawPaused } from './hud.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

function seededRandom(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const track = buildTrack();
const state = {
  track,
  karts: createKarts(track),
  crates: makeCrates(track),
  boostPads: makeBoostPads(track),
  projectiles: [],
  hazards: [],
  particles: [],
  events: [],
  order: [],
  phase: 'title',
  time: 0,
  raceTime: 0,
  countdown: 0,
  lastBeep: 9,
  banner: '',
  bannerSub: '',
  bannerTimer: 0,
  monsoonTimer: 0,
  finishTimer: -1,
  bestTime: Number(localStorage.getItem(BEST_KEY)) || 0,
  rand: seededRandom(Number(params.get('seed')) || 7),
  playerPrevLap: 1,
};
state.order = rankKarts(state);

const camera = { x: 900, y: 1240, zoom: 0.74, viewW: FIELD.width, viewH: FIELD.height };
const keys = new Set();
const mouse = { down: false, x: FIELD.width / 2 };

function setBanner(text, sub = '', seconds = 2.2) {
  state.banner = text;
  state.bannerSub = sub;
  state.bannerTimer = seconds;
  statusEl.textContent = sub ? `${text} ${sub}` : text;
}

function resetRace() {
  state.karts = createKarts(track);
  state.crates = makeCrates(track);
  state.projectiles = [];
  state.hazards = [];
  state.particles = [];
  state.events = [];
  state.raceTime = 0;
  state.monsoonTimer = 0;
  state.finishTimer = -1;
  state.playerPrevLap = 1;
  state.order = rankKarts(state);
}

function startCountdown() {
  resetRace();
  state.phase = 'countdown';
  state.countdown = 3.55;
  state.lastBeep = 9;
  setBanner('🏮 LANTERN COVE GP 🏮', "Keeper Sari · 8 karts · 3 laps · 12 lantern crates", 3.4);
}

function spawnParticles(x, y, color, count, speed = 160, size = 4, life = 0.7) {
  for (let i = 0; i < count; i++) {
    const a = state.rand() * Math.PI * 2;
    const v = speed * (0.35 + state.rand() * 0.85);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 40,
      life: life * (0.6 + state.rand() * 0.7),
      color, size: size * (0.6 + state.rand() * 0.8),
    });
  }
}

function confetti(x, y, count = 90) {
  const colors = ['#ffcf3f', '#e5534b', '#38b6ff', '#2fbf71', '#ff7eb6', '#fff7e0'];
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: x + (state.rand() - 0.5) * 340,
      y: y - 60 - state.rand() * 160,
      vx: (state.rand() - 0.5) * 130,
      vy: 40 + state.rand() * 130,
      life: 1.6 + state.rand() * 1.4,
      color: colors[i % colors.length],
      size: 3 + state.rand() * 4,
    });
  }
}

function playerInput() {
  const left = keys.has('arrowleft') || keys.has('a');
  const right = keys.has('arrowright') || keys.has('d');
  let steer = (right ? 1 : 0) - (left ? 1 : 0);
  if (mouse.down && steer === 0) {
    steer = Math.max(-1, Math.min(1, (mouse.x - FIELD.width / 2) / 260));
  }
  return {
    throttle: keys.has('arrowup') || keys.has('w') || mouse.down ? 1 : 0,
    brake: keys.has('arrowdown') || keys.has('s'),
    steer,
    drift: keys.has('shift') || keys.has(' '),
  };
}

function handleEvents() {
  const player = state.karts[0];
  for (const event of state.events) {
    const kart = event.kart;
    if (event.type === 'miniturbo') {
      spawnParticles(kart.x, kart.y, '#ffb347', 16, 190, 4, 0.55);
      if (kart.isPlayer) { audio.boost(); setBanner('🔥 DRIFT MINI-TURBO!', '', 1.1); }
    } else if (event.type === 'boost') {
      spawnParticles(kart.x, kart.y, '#ff8c42', 20, 210, 4.5, 0.6);
      if (kart.isPlayer) audio.boost();
    } else if (event.type === 'throw') {
      if (kart.isPlayer) audio.throwIt();
    } else if (event.type === 'spin') {
      spawnParticles(kart.x, kart.y, '#fff7e0', 22, 200, 4, 0.8);
      if (kart.isPlayer) { audio.spin(); setBanner('💫 SPUN OUT!', 'one hit, one spin — go again, Sari', 1.6); }
      else if (event.source === 'coconut') setBanner(`🥥 ${kart.name} SPINS!`, '', 1.3);
    } else if (event.type === 'blocked') {
      spawnParticles(kart.x, kart.y, '#7fd4ff', 18, 170, 4, 0.6);
      if (kart.isPlayer) { audio.blocked(); setBanner('🫧 BUBBLE BLOCKED IT!', '', 1.4); }
    } else if (event.type === 'star') {
      spawnParticles(kart.x, kart.y, '#ffcf3f', 26, 230, 5, 0.9);
      if (kart.isPlayer) { audio.fanfare(); setBanner('⭐ STAR LANTERN!', '5 seconds untouchable', 1.6); }
    } else if (event.type === 'monsoon') {
      if (kart.isPlayer) setBanner('🌧 MONSOON GUST!', 'everyone ahead slows down', 1.8);
      else setBanner(`🌧 ${kart.name} CALLS THE MONSOON!`, '', 1.6);
      audio.throwIt();
    } else if (event.type === 'starhit') {
      hitKart(state, kart, state.events, 'star');
    } else if (event.type === 'finish') {
      confetti(kart.x, kart.y, kart.isPlayer ? 130 : 50);
      if (kart.isPlayer) {
        audio.fanfare();
        state.finishTimer = 2.6;
        if (!state.bestTime || kart.finishTime < state.bestTime) {
          state.bestTime = kart.finishTime;
          try { localStorage.setItem(BEST_KEY, String(state.bestTime)); } catch { /* private mode */ }
        }
        setBanner(kart.position === 1 ? '🏆 1st — SARI CROSSES FIRST!' : `🏁 FINISHED ${kart.position}${['st', 'nd', 'rd'][kart.position - 1] || 'th'}!`,
          '3 laps of Lantern Cove complete', 2.6);
      }
    }
  }
  state.events = [];
  void player;
}

function stepPickups(dt) {
  for (const crate of state.crates) {
    if (!crate.active && state.time >= crate.respawnAt) crate.active = true;
  }
  for (const kart of state.karts) {
    if (kart.roulette > 0 && kart.roulette - dt <= 0 && kart.pendingItem) {
      kart.item = kart.pendingItem;
      kart.pendingItem = null;
      kart.itemTimer = 1.2 + state.rand() * 2.6;
      if (kart.isPlayer) {
        audio.rouletteDone();
        setBanner(`${ITEMS[kart.item].icon} ${ITEMS[kart.item].name}!`, `${ITEMS[kart.item].blurb} — press E`, 1.5);
      }
    }
    for (const crate of state.crates) {
      if (!crate.active || kart.item || kart.roulette > 0 || kart.finished) continue;
      if (Math.hypot(kart.x - crate.x, kart.y - crate.y) < 38) {
        crate.active = false;
        crate.respawnAt = state.time + 7;
        kart.roulette = 0.9;
        kart.pendingItem = rollItem(kart.position, state.rand);
        spawnParticles(crate.x, crate.y, '#ffb347', 18, 180, 4, 0.6);
        if (kart.isPlayer) audio.pickup();
      }
    }
    kart.padCooldown = Math.max(0, (kart.padCooldown || 0) - dt);
    for (const pad of state.boostPads) {
      if (kart.padCooldown > 0) break;
      if (Math.hypot(kart.x - pad.x, kart.y - pad.y) < 46) {
        kart.boostTimer = Math.max(kart.boostTimer, 1.15);
        kart.padCooldown = 1.4;
        spawnParticles(kart.x, kart.y, '#7fd4ff', 14, 200, 4, 0.5);
        if (kart.isPlayer) { audio.boost(); setBanner('⚡ BOOST PAD!', '', 0.9); }
      }
    }
  }
  for (const hazard of [...state.hazards]) {
    hazard.life -= dt;
    if (hazard.life <= 0) {
      state.hazards = state.hazards.filter((h) => h !== hazard);
      continue;
    }
    for (const kart of state.karts) {
      const age = state.time - hazard.bornAt;
      if (kart === hazard.owner && age < 1.4) continue;
      if (Math.hypot(kart.x - hazard.x, kart.y - hazard.y) < 32) {
        if (hitKart(state, kart, state.events, 'durian')) {
          state.hazards = state.hazards.filter((h) => h !== hazard);
        }
        break;
      }
    }
  }
  stepProjectiles(state, dt);
  for (const shell of [...state.projectiles]) {
    for (const kart of state.karts) {
      if (kart === shell.owner) continue;
      if (Math.hypot(kart.x - shell.x, kart.y - shell.y) < 34) {
        hitKart(state, kart, state.events, 'coconut');
        state.projectiles = state.projectiles.filter((s) => s !== shell);
        break;
      }
    }
  }
}

function stepRace(dt) {
  state.raceTime += dt;
  const player = state.karts[0];
  for (const kart of state.karts) {
    const input = kart.finished
      ? { throttle: 0.4, brake: false, steer: 0, drift: false }
      : kart.isPlayer ? playerInput() : rivalInput(state, kart, dt);
    stepKart(state, kart, input, dt);
    if (kart.drifting && state.rand() < 0.75) {
      const color = kart.driftCharge > 0.85 ? '#ff8c42' : kart.driftCharge > 0.42 ? '#38b6ff' : '#fff7e0';
      spawnParticles(kart.x, kart.y, color, 2, 90, 3.2, 0.4);
    }
    if (kart.surface === 'water' && kart.speed > 60 && state.rand() < 0.6) {
      spawnParticles(kart.x, kart.y, '#bdefff', 3, 120, 3.5, 0.5);
    }
  }
  collideKarts(state, state.events);
  stepPickups(dt);
  state.order = rankKarts(state);
  if (player.lap > state.playerPrevLap && !player.finished) {
    state.playerPrevLap = player.lap;
    audio.lap();
    setBanner(player.lap === LAPS ? '🏁 FINAL LAP!' : `LAP ${player.lap} / ${LAPS}`,
      player.lap === LAPS ? 'cross the finish first, Sari' : '', 1.8);
  }
  handleEvents();
  if (state.finishTimer > 0) {
    state.finishTimer -= dt;
    if (state.finishTimer <= 0) state.phase = 'results';
  }
}

function stepParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-1.6 * dt);
    p.vy = p.vy * Math.exp(-1.6 * dt) + 60 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

function updateCamera(dt) {
  const player = state.karts[0];
  let targetX = player.x + player.vx * 0.34;
  let targetY = player.y + player.vy * 0.34;
  let targetZoom = 0.94;
  if (state.phase === 'title') {
    const orbit = pointAt(track, (state.time * 130) % track.length, 0);
    targetX = orbit.x;
    targetY = orbit.y;
    targetZoom = 0.62;
  } else if (state.phase === 'countdown') {
    const start = pointAt(track, -70, 0);
    targetX = start.x + 90;
    targetY = start.y - 30;
    targetZoom = 0.86;
  } else if (player.boostTimer > 0) {
    targetZoom = 0.87;
  }
  const blend = shotName ? 1 : 1 - Math.exp(-4.2 * dt);
  camera.x += (targetX - camera.x) * blend;
  camera.y += (targetY - camera.y) * blend;
  camera.zoom += (targetZoom - camera.zoom) * blend;
}

function step(dt) {
  state.time += dt;
  state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  state.monsoonTimer = Math.max(0, state.monsoonTimer - dt);
  if (state.phase === 'countdown') {
    state.countdown -= dt;
    const beep = Math.ceil(state.countdown - 0.55);
    if (beep !== state.lastBeep && beep >= 0) {
      state.lastBeep = beep;
      audio.beep(beep === 0);
    }
    if (state.countdown <= 0) {
      state.phase = 'race';
      setBanner('GO! 🏁', '3 laps · first across the finish wins', 1.4);
    }
  } else if (state.phase === 'race') {
    stepRace(dt);
  }
  stepParticles(dt);
  updateCamera(dt);
  const player = state.karts[0];
  audio.engine(Math.min(1, player.speed / 350), player.drifting, state.phase === 'race');
  audio.music(dt, state.phase === 'race' || state.phase === 'countdown');
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  camera.viewW = FIELD.width;
  camera.viewH = FIELD.height;
}
window.addEventListener('resize', resize);
resize();

function draw() {
  const scaleX = canvas.width / FIELD.width;
  const scaleY = canvas.height / FIELD.height;
  const scale = Math.max(scaleX, scaleY);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - FIELD.width * scale) / 2,
    (canvas.height - FIELD.height * scale) / 2);
  ctx.fillStyle = '#0b2239';
  ctx.fillRect(-200, -200, FIELD.width + 400, FIELD.height + 400);
  drawWorld(ctx, state, camera, state.time);
  if (state.phase !== 'title') drawHud(ctx, state, state.time);
  if (state.phase === 'title') drawTitleScreen(ctx, state, state.time);
  if (state.phase === 'countdown') drawCountdown(ctx, state);
  if (state.phase === 'results') drawResults(ctx, state);
  if (state.phase === 'paused') drawPaused(ctx);
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (shotName) dt = 0;
  if (state.phase !== 'paused') {
    accumulator += dt;
    while (accumulator >= STEP) {
      step(STEP);
      accumulator -= STEP;
    }
  }
  draw();
}

// ---- screenshot scenes: real game states, posed for the dossier ----
function placeKart(kart, progress, lateral, rawSpeed = 300) {
  const speed = rawSpeed * 0.66;
  const at = pointAt(track, progress, lateral);
  kart.x = at.x;
  kart.y = at.y;
  kart.angle = at.angle;
  kart.vx = Math.cos(at.angle) * speed;
  kart.vy = Math.sin(at.angle) * speed;
  kart.speed = speed;
  kart.hint = at.index;
  kart.progress = progress;
  kart.lateral = lateral;
  kart.lap = Math.max(1, Math.min(LAPS, Math.floor(progress / track.length) + 1));
}

function setupShot(name) {
  resetRace();
  state.phase = 'race';
  state.time = 42;
  const L = track.length;
  const [sari, bimo, ratna, dimas, ayu, joko, mira, tono] = state.karts;
  if (name === 'grid') {
    state.phase = 'countdown';
    state.countdown = 2.4;
    setBanner('🏮 LANTERN COVE GP 🏮', "Keeper Sari · 8 karts on the grid · 3 laps · 12 lantern crates", 99);
  } else if (name === 'race') {
    state.raceTime = 74.32;
    placeKart(ratna, L + L * 0.308, -30, 356);
    placeKart(sari, L + L * 0.299, 26, 392);
    placeKart(bimo, L + L * 0.289, -44, 348);
    placeKart(ayu, L + L * 0.280, 40, 340);
    placeKart(dimas, L + L * 0.270, -12, 332);
    placeKart(mira, L + L * 0.261, 30, 326);
    placeKart(joko, L + L * 0.252, -38, 318);
    placeKart(tono, L + L * 0.243, 14, 310);
    sari.item = 'coconut';
    sari.boostTimer = 1.6;
    ratna.item = 'durian';
    bimo.shield = true;
    setBanner('LAP 2 / 3 — SARI HUNTS RATNA!', '🥥 Coconut Shell ready · 12 lantern crates · boost pad ahead', 99);
  } else if (name === 'item') {
    state.raceTime = 138.7;
    placeKart(bimo, 2 * L + L * 0.592, -26, 350);
    placeKart(ayu, 2 * L + L * 0.580, 34, 344);
    placeKart(sari, 2 * L + L * 0.568, -8, 402);
    placeKart(ratna, 2 * L + L * 0.556, 42, 338);
    placeKart(dimas, 2 * L + L * 0.523, -40, 330);
    placeKart(mira, 2 * L + L * 0.534, 18, 322);
    placeKart(joko, 2 * L + L * 0.523, -18, 314);
    placeKart(tono, 2 * L + L * 0.512, 36, 306);
    sari.drifting = true;
    sari.driftCharge = 0.95;
    sari.boostTimer = 1.2;
    sari.item = 'chili';
    ayu.spinTimer = 0.8;
    ayu.spinAngle = 2.4;
    state.projectiles.push({
      owner: sari, x: sari.x + Math.cos(sari.angle) * 190, y: sari.y + Math.sin(sari.angle) * 190,
      angle: sari.angle, speed: 640, life: 3, spin: 1.2,
    });
    const peel = pointAt(track, 2 * L + L * 0.549, -30);
    state.hazards.push({ owner: ratna, x: peel.x, y: peel.y, life: 20, bornAt: 0 });
    for (let i = 0; i < 26; i++) {
      const back = pointAt(track, 2 * L + L * 0.568 - i * 9, -8 + Math.sin(i) * 7);
      sari.skidMarks.push({ x: back.x, y: back.y, life: 2, dirt: false });
    }
    spawnParticles(sari.x, sari.y, '#ff8c42', 30, 220, 4.5, 0.9);
    setBanner('🔥 DRIFT MINI-TURBO — FINAL LAP!', '🌶 Turbo Chili held · 🥥 shell away · Ayu spins exactly once', 99);
  } else if (name === 'finish') {
    state.raceTime = 187.45;
    placeKart(sari, 3 * L + 26, -6, 386);
    placeKart(ratna, 3 * L - 120, 30, 352);
    placeKart(bimo, 3 * L - 205, -36, 346);
    placeKart(ayu, 3 * L - 290, 16, 338);
    placeKart(dimas, 3 * L - 380, -20, 330);
    placeKart(mira, 3 * L - 465, 38, 324);
    placeKart(joko, 3 * L - 550, -30, 316);
    placeKart(tono, 3 * L - 640, 10, 308);
    sari.finished = true;
    sari.finishTime = 187.45;
    sari.boostTimer = 1.4;
    sari.item = 'star';
    confetti(sari.x, sari.y, 150);
    setBanner('🏆 1st — SARI CROSSES FIRST!', '3 laps · 8 karts · 12 lantern crates · 1 shortcut taken', 99);
  }
  state.order = rankKarts(state);
  state.playerPrevLap = sari.lap;
  updateCamera(1);
}

if (shotName) setupShot(shotName);

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  audio.unlock();
  if (key === 'enter' && (state.phase === 'title' || state.phase === 'results')) startCountdown();
  else if (key === 'r' && state.phase !== 'title') startCountdown();
  else if (key === 'p' && (state.phase === 'race' || state.phase === 'paused')) {
    state.phase = state.phase === 'paused' ? 'race' : 'paused';
  } else if (key === 'm') {
    setBanner(audio.toggleMute() ? '🔇 MUTED' : '🔊 SOUND ON', '', 1.2);
  } else if ((key === 'e' || key === 'f') && state.phase === 'race') {
    useItem(state, state.karts[0], state.events);
    handleEvents();
  }
  keys.add(key);
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

canvas.addEventListener('pointerdown', (event) => {
  audio.unlock();
  mouse.down = true;
  mouse.x = (event.clientX / window.innerWidth) * FIELD.width;
  if (state.phase === 'title' || state.phase === 'results') startCountdown();
  else if (state.phase === 'race' && state.karts[0].item) {
    useItem(state, state.karts[0], state.events);
    handleEvents();
  }
});
window.addEventListener('pointermove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * FIELD.width;
});
window.addEventListener('pointerup', () => { mouse.down = false; });

statusEl.textContent = 'Lantern Cove GP title screen. Press Enter to race 7 rivals over 3 laps.';
requestAnimationFrame(frame);
