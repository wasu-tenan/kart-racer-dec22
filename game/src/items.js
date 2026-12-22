// The 6 Lantern Cove items, the 12 lantern crates that hold them,
// the 6 boost pads, and everything an item throws or drops on the track.

import { CRATE_COUNT, BOOST_PAD_COUNT } from './config.js';
import { pointAt } from './track.js';

export const ITEMS = {
  chili: { name: 'Turbo Chili', icon: '🌶', color: '#e5534b', blurb: '2.4 s of fire' },
  coconut: { name: 'Coconut Shell', icon: '🥥', color: '#8a5a33', blurb: 'spins kart ahead' },
  durian: { name: 'Durian Peel', icon: '🍈', color: '#7fae3f', blurb: 'drop behind you' },
  star: { name: 'Star Lantern', icon: '⭐', color: '#ffcf3f', blurb: '5 s untouchable' },
  bubble: { name: 'Bubble Shield', icon: '🫧', color: '#7fd4ff', blurb: 'blocks one hit' },
  monsoon: { name: 'Monsoon Gust', icon: '🌧', color: '#5b7fa6', blurb: 'slows rivals ahead' },
};
export const ITEM_KEYS = Object.keys(ITEMS);

// Better items for karts further back: comebacks are the whole point.
export function rollItem(position, rand) {
  const r = rand();
  if (position <= 2) {
    if (r < 0.34) return 'durian';
    if (r < 0.62) return 'bubble';
    if (r < 0.86) return 'coconut';
    return 'chili';
  }
  if (position <= 5) {
    if (r < 0.3) return 'chili';
    if (r < 0.55) return 'coconut';
    if (r < 0.72) return 'bubble';
    if (r < 0.88) return 'durian';
    return 'star';
  }
  if (r < 0.3) return 'star';
  if (r < 0.55) return 'chili';
  if (r < 0.75) return 'monsoon';
  if (r < 0.9) return 'coconut';
  return 'bubble';
}

export function makeCrates(track) {
  const crates = [];
  for (let i = 0; i < CRATE_COUNT; i++) {
    const s = (track.length * (i + 0.5)) / CRATE_COUNT;
    const lateral = [-38, 0, 38][i % 3];
    const p = pointAt(track, s, lateral);
    crates.push({ x: p.x, y: p.y, s, lateral, active: true, respawnAt: 0, phase: i * 0.7 });
  }
  return crates;
}

export function makeBoostPads(track) {
  const pads = [];
  const fractions = [0.06, 0.24, 0.41, 0.57, 0.74, 0.9];
  for (let i = 0; i < BOOST_PAD_COUNT; i++) {
    const s = track.length * fractions[i];
    const p = pointAt(track, s, i % 2 === 0 ? -26 : 26);
    pads.push({ x: p.x, y: p.y, angle: p.angle, s });
  }
  return pads;
}

// A thrown coconut homes gently on the nearest kart ahead of its owner.
export function stepProjectiles(state, dt) {
  for (const shell of state.projectiles) {
    let target = null;
    let best = 620;
    for (const kart of state.karts) {
      if (kart === shell.owner || kart.finished) continue;
      const d = Math.hypot(kart.x - shell.x, kart.y - shell.y);
      if (d < best) { best = d; target = kart; }
    }
    if (target) {
      const want = Math.atan2(target.y - shell.y, target.x - shell.x);
      let turn = want - shell.angle;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      shell.angle += Math.max(-2.4 * dt, Math.min(2.4 * dt, turn));
    }
    shell.x += Math.cos(shell.angle) * shell.speed * dt;
    shell.y += Math.sin(shell.angle) * shell.speed * dt;
    shell.life -= dt;
    shell.spin += dt * 14;
  }
  state.projectiles = state.projectiles.filter((shell) => shell.life > 0);
}

export function useItem(state, kart, events) {
  const key = kart.item;
  if (!key || kart.spinTimer > 0 || kart.finished) return;
  kart.item = null;
  kart.roulette = 0;
  if (key === 'chili') {
    kart.boostTimer = Math.max(kart.boostTimer, 2.4);
    events.push({ type: 'boost', kart });
  } else if (key === 'coconut') {
    state.projectiles.push({
      owner: kart,
      x: kart.x + Math.cos(kart.angle) * 34,
      y: kart.y + Math.sin(kart.angle) * 34,
      angle: kart.angle,
      speed: 438,
      life: 4.5,
      spin: 0,
    });
    events.push({ type: 'throw', kart });
  } else if (key === 'durian') {
    state.hazards.push({
      owner: kart,
      x: kart.x - Math.cos(kart.angle) * 40,
      y: kart.y - Math.sin(kart.angle) * 40,
      life: 26,
      bornAt: state.time,
    });
    events.push({ type: 'drop', kart });
  } else if (key === 'star') {
    kart.starTimer = 5;
    kart.boostTimer = Math.max(kart.boostTimer, 5);
    events.push({ type: 'star', kart });
  } else if (key === 'bubble') {
    kart.shield = true;
    events.push({ type: 'shield', kart });
  } else if (key === 'monsoon') {
    for (const other of state.karts) {
      if (other !== kart && other.progress > kart.progress && !other.finished) {
        other.slowTimer = Math.max(other.slowTimer, 2.6);
      }
    }
    state.monsoonTimer = 2.6;
    events.push({ type: 'monsoon', kart });
  }
}

// One hit, exactly one spin — unless a bubble or star lantern says no.
export function hitKart(state, kart, events, source) {
  if (kart.finished || kart.spinTimer > 0) return false;
  if (kart.starTimer > 0) return false;
  if (kart.shield) {
    kart.shield = false;
    kart.invulnTimer = 1.2;
    events.push({ type: 'blocked', kart, source });
    return true;
  }
  if (kart.invulnTimer > 0) return false;
  kart.spinTimer = 1.15;
  kart.spinAngle = 0;
  kart.boostTimer = 0;
  events.push({ type: 'spin', kart, source });
  return true;
}
