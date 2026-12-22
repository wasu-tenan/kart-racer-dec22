// The Lantern Cove circuit: one closed spline around Keeper Sari's island,
// a dirt shortcut through the lighthouse hairpin, and all fixed scenery.

import { PALM_COUNT, BOAT_COUNT } from './config.js';

export const WORLD = { width: 2600, height: 1760 };
export const TRACK_HALF_WIDTH = 82;
export const SHORTCUT_HALF_WIDTH = 48;

// Control points, clockwise from the start straight on the south shore.
const CONTROL = [
  [620, 1340], [1120, 1340], [1580, 1290], [1940, 1160], [2160, 920],
  [2080, 660], [1790, 545], [1640, 745], [1440, 520], [1080, 425],
  [820, 565], [625, 415], [425, 585], [375, 940], [465, 1215],
];

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildTrack() {
  const samplesPerSpan = 42;
  const points = [];
  for (let i = 0; i < CONTROL.length; i++) {
    const p0 = CONTROL[(i + CONTROL.length - 1) % CONTROL.length];
    const p1 = CONTROL[i];
    const p2 = CONTROL[(i + 1) % CONTROL.length];
    const p3 = CONTROL[(i + 2) % CONTROL.length];
    for (let j = 0; j < samplesPerSpan; j++) {
      const [x, y] = catmullRom(p0, p1, p2, p3, j / samplesPerSpan);
      points.push({ x, y, s: 0, tx: 0, ty: 0, nx: 0, ny: 0, curve: 0 });
    }
  }
  let length = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    a.s = length;
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  for (let i = 0; i < points.length; i++) {
    const prev = points[(i + points.length - 1) % points.length];
    const next = points[(i + 1) % points.length];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    points[i].tx = dx / len;
    points[i].ty = dy / len;
    points[i].nx = -points[i].ty;
    points[i].ny = points[i].tx;
    const before = Math.atan2(points[i].ty, points[i].tx);
    const afterPoint = points[(i + 14) % points.length];
    const after = Math.atan2(afterPoint.y - points[i].y, afterPoint.x - points[i].x);
    let turn = after - before;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    points[i].curve = turn;
  }
  const track = { points, length, startIndex: 0 };
  track.shortcut = makeShortcut(track);
  track.scenery = makeScenery(track);
  return track;
}

// Sari's Shortcut: a dirt cut from before the hairpin dip to after it.
function makeShortcut(track) {
  const from = nearestIndex(track, 1830, 560);
  const to = nearestIndex(track, 1460, 515);
  const a = track.points[from];
  const b = track.points[to];
  return { ax: a.x, ay: a.y, bx: b.x, by: b.y, fromS: a.s, toS: b.s };
}

export function nearestIndex(track, x, y) {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < track.points.length; i++) {
    const p = track.points[i];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  return best;
}

// Nearest centreline point near a hint index (karts move little per step).
export function nearestOnTrack(track, x, y, hint) {
  const n = track.points.length;
  let best = hint;
  let bestDist = Infinity;
  for (let off = -46; off <= 46; off++) {
    const i = ((hint + off) % n + n) % n;
    const p = track.points[i];
    const d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  const p = track.points[best];
  const lateral = (x - p.x) * p.nx + (y - p.y) * p.ny;
  return { index: best, point: p, dist: Math.sqrt(bestDist), lateral, s: p.s };
}

export function pointAt(track, s, lateral = 0) {
  const n = track.points.length;
  const wrapped = ((s % track.length) + track.length) % track.length;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (track.points[mid].s <= wrapped) lo = mid; else hi = mid - 1;
  }
  const p = track.points[lo];
  return {
    x: p.x + p.nx * lateral,
    y: p.y + p.ny * lateral,
    tx: p.tx, ty: p.ty, nx: p.nx, ny: p.ny,
    angle: Math.atan2(p.ty, p.tx),
    curve: p.curve,
    index: lo,
  };
}

function distToSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (ax + dx * t), y - (ay + dy * t));
}

export function insideIsland(x, y) {
  const dx = (x - 1290) / 1240;
  const dy = (y - 885) / 800;
  return dx * dx + dy * dy < 1;
}

// 'asphalt' | 'dirt' | 'grass' | 'sand' | 'water'
export function surfaceAt(track, x, y, hint) {
  const near = nearestOnTrack(track, x, y, hint);
  if (near.dist <= TRACK_HALF_WIDTH) return { kind: 'asphalt', near };
  const sc = track.shortcut;
  if (distToSegment(x, y, sc.ax, sc.ay, sc.bx, sc.by) <= SHORTCUT_HALF_WIDTH) {
    return { kind: 'dirt', near };
  }
  if (!insideIsland(x, y)) return { kind: 'water', near };
  const dx = (x - 1290) / 1240;
  const dy = (y - 885) / 800;
  return { kind: dx * dx + dy * dy > 0.8 ? 'sand' : 'grass', near };
}

function seededRandom(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeScenery(track) {
  const rand = seededRandom(20261222);
  const palms = [];
  let guard = 0;
  while (palms.length < PALM_COUNT && guard++ < 4000) {
    const x = 180 + rand() * (WORLD.width - 360);
    const y = 140 + rand() * (WORLD.height - 280);
    if (!insideIsland(x, y)) continue;
    const near = nearestOnTrack(track, x, y, nearestIndex(track, x, y));
    if (near.dist < TRACK_HALF_WIDTH + 46) continue;
    palms.push({ x, y, lean: rand() * 0.5 - 0.25, size: 0.8 + rand() * 0.55, phase: rand() * 6.28 });
  }
  const boats = [];
  guard = 0;
  while (boats.length < BOAT_COUNT && guard++ < 4000) {
    const angle = rand() * Math.PI * 2;
    const x = 1290 + Math.cos(angle) * (1330 + rand() * 190);
    const y = 885 + Math.sin(angle) * (880 + rand() * 130);
    if (x < 70 || y < 60 || x > WORLD.width - 70 || y > WORLD.height - 60) continue;
    boats.push({ x, y, angle: rand() * 6.28, hue: Math.floor(rand() * 5), phase: rand() * 6.28 });
  }
  const houses = [
    { x: 905, y: 1010, roof: '#c0392b' }, { x: 1035, y: 1085, roof: '#2471a3' },
    { x: 1180, y: 985, roof: '#b9770e' }, { x: 1330, y: 1105, roof: '#6c3483' },
    { x: 1485, y: 1000, roof: '#117864' }, { x: 1620, y: 1080, roof: '#c0392b' },
    { x: 980, y: 760, roof: '#2471a3' }, { x: 1560, y: 800, roof: '#b9770e' },
  ];
  const lanterns = [];
  for (let s = 60; s < track.length; s += 215) {
    const side = (lanterns.length % 2 === 0) ? 1 : -1;
    const p = pointAt(track, s, side * (TRACK_HALF_WIDTH + 26));
    lanterns.push({ x: p.x, y: p.y, phase: rand() * 6.28 });
  }
  return {
    palms,
    boats,
    houses,
    lanterns,
    lighthouse: { x: 1788, y: 662 },
    grandstand: { x: 880, y: 1472 },
    sign: { x: 1595, y: 470 },
  };
}
