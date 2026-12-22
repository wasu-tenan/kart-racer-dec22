// The 8 named racers: grid slots, kart physics with drift and mini-turbo,
// and rival drivers who take racing lines, dodge peels and use their items.

import { RACERS, KART, LAPS } from './config.js';
import { pointAt, surfaceAt, TRACK_HALF_WIDTH } from './track.js';
import { useItem } from './items.js';

export function createKarts(track) {
  return RACERS.map((racer, i) => {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const slot = pointAt(track, -52 - row * 82, col === 0 ? -34 : 34);
    return {
      ...racer,
      index: i,
      isPlayer: i === 0,
      x: slot.x, y: slot.y,
      angle: slot.angle,
      vx: 0, vy: 0,
      speed: 0,
      hint: slot.index,
      s: slot.s ?? 0,
      lateral: col === 0 ? -34 : 34,
      surface: 'asphalt',
      lap: 1,
      progress: -52 - row * 82,
      position: i + 1,
      item: null,
      roulette: 0,
      boostTimer: 0,
      spinTimer: 0,
      spinAngle: 0,
      starTimer: 0,
      shield: false,
      slowTimer: 0,
      invulnTimer: 0,
      drifting: false,
      driftCharge: 0,
      driftDir: 0,
      finished: false,
      finishTime: 0,
      lane: (i % 3 - 1) * 30,
      laneTimer: 2 + i,
      itemTimer: 0,
      wheelSpin: 0,
      skidMarks: [],
    };
  });
}

function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Rival brains: aim at a point up the racing line, brake for sharp curves,
// swing wide of durian peels, and spend items after a human-looking pause.
export function rivalInput(state, kart, dt) {
  const track = state.track;
  kart.laneTimer -= dt;
  if (kart.laneTimer <= 0) {
    kart.laneTimer = 2.5 + state.rand() * 3;
    kart.lane = (state.rand() * 2 - 1) * 44;
  }
  let lane = kart.lane;
  for (const hazard of state.hazards) {
    const ahead = hazard.x - kart.x;
    const side = hazard.y - kart.y;
    if (Math.hypot(ahead, side) < 150) lane = kart.lateral > 0 ? 52 : -52;
  }
  const lookAhead = 130 + kart.speed * 0.42;
  const target = pointAt(track, kart.progress + lookAhead, lane);
  const want = Math.atan2(target.y - kart.y, target.x - kart.x);
  const turn = angleDelta(want, kart.angle);
  const curveAhead = Math.abs(pointAt(track, kart.progress + 190, 0).curve);
  const rubberBand = kart.progress < state.karts[0].progress - 500 ? 1.045
    : kart.progress > state.karts[0].progress + 650 ? 0.965 : 1;
  const cruise = KART.topSpeed * kart.skill * rubberBand;
  const cornerSpeed = cruise * (curveAhead > 0.85 ? 0.58 : curveAhead > 0.5 ? 0.76 : 1);
  if (kart.item && kart.roulette <= 0) {
    kart.itemTimer -= dt;
    if (kart.itemTimer <= 0) {
      kart.itemTimer = 1.5 + state.rand() * 3;
      useItem(state, kart, state.events);
    }
  }
  return {
    throttle: kart.speed < cornerSpeed ? 1 : 0,
    brake: kart.speed > cornerSpeed + 55 && Math.abs(turn) > 0.25,
    steer: Math.max(-1, Math.min(1, turn * 2.4)),
    drift: Math.abs(turn) > 0.62 && kart.speed > 158,
  };
}

export function stepKart(state, kart, input, dt) {
  const track = state.track;
  kart.boostTimer = Math.max(0, kart.boostTimer - dt);
  kart.starTimer = Math.max(0, kart.starTimer - dt);
  kart.slowTimer = Math.max(0, kart.slowTimer - dt);
  kart.invulnTimer = Math.max(0, kart.invulnTimer - dt);
  kart.roulette = Math.max(0, kart.roulette - dt);

  const found = surfaceAt(track, kart.x, kart.y, kart.hint);
  kart.surface = found.kind;
  kart.hint = found.near.index;
  kart.lateral = found.near.lateral;

  if (kart.spinTimer > 0) {
    kart.spinTimer -= dt;
    kart.spinAngle += dt * 11;
    kart.vx *= Math.pow(0.12, dt);
    kart.vy *= Math.pow(0.12, dt);
    kart.drifting = false;
    kart.driftCharge = 0;
  } else {
    const forwardX = Math.cos(kart.angle);
    const forwardY = Math.sin(kart.angle);
    let forwardSpeed = kart.vx * forwardX + kart.vy * forwardY;
    const sideX = -forwardY;
    const sideY = forwardX;
    let sideSpeed = kart.vx * sideX + kart.vy * sideY;

    const boosting = kart.boostTimer > 0;
    let top = boosting ? KART.boostSpeed : KART.topSpeed * (kart.isPlayer ? 1 : kart.skill);
    if (kart.surface === 'grass' || kart.surface === 'sand') top = Math.min(top, KART.offroadSpeed);
    if (kart.surface === 'dirt') top = Math.min(top, boosting ? KART.boostSpeed : KART.dirtSpeed + 60);
    if (kart.surface === 'water') top = Math.min(top, 92);
    if (kart.slowTimer > 0) top *= 0.55;

    if (input.throttle > 0 && forwardSpeed < top) {
      const push = KART.accel * (boosting ? 1.7 : 1) * dt;
      kart.vx += forwardX * push;
      kart.vy += forwardY * push;
    }
    if (input.brake) {
      if (forwardSpeed > 24) {
        kart.vx -= forwardX * KART.brake * dt;
        kart.vy -= forwardY * KART.brake * dt;
      } else if (forwardSpeed > -KART.reverseMax) {
        kart.vx -= forwardX * KART.accel * 0.55 * dt;
        kart.vy -= forwardY * KART.accel * 0.55 * dt;
      }
    }

    const speedFactor = Math.min(1, Math.abs(forwardSpeed) / 150);
    const wantDrift = input.drift && Math.abs(input.steer) > 0.25 && forwardSpeed > 138;
    if (wantDrift && !kart.drifting) {
      kart.drifting = true;
      kart.driftDir = Math.sign(input.steer);
      kart.driftCharge = 0;
    }
    if (kart.drifting) {
      if (!input.drift || forwardSpeed < 88) {
        if (kart.driftCharge > 0.85) {
          kart.boostTimer = Math.max(kart.boostTimer, 1.5);
          state.events.push({ type: 'miniturbo', kart });
        } else if (kart.driftCharge > 0.42) {
          kart.boostTimer = Math.max(kart.boostTimer, 0.8);
          state.events.push({ type: 'miniturbo', kart });
        }
        kart.drifting = false;
        kart.driftCharge = 0;
      } else {
        kart.driftCharge += dt;
        kart.angle += kart.driftDir * KART.steerRate * 1.28 * speedFactor * dt
          * (forwardSpeed < 0 ? -1 : 1);
      }
    }
    if (!kart.drifting) {
      kart.angle += input.steer * KART.steerRate * speedFactor * dt
        * (forwardSpeed < 0 ? -1 : 1);
    }

    forwardSpeed = kart.vx * forwardX + kart.vy * forwardY;
    sideSpeed = kart.vx * sideX + kart.vy * sideY;
    const grip = kart.drifting ? KART.driftGrip : KART.grip;
    sideSpeed *= Math.exp(-grip * dt);
    const drag = kart.surface === 'asphalt' ? KART.drag : KART.drag * 2.6;
    forwardSpeed *= Math.exp(-drag * dt * (forwardSpeed > top ? 3.2 : 1));
    kart.vx = forwardX * forwardSpeed + sideX * sideSpeed;
    kart.vy = forwardY * forwardSpeed + sideY * sideSpeed;
  }

  kart.x += kart.vx * dt;
  kart.y += kart.vy * dt;
  kart.speed = Math.hypot(kart.vx, kart.vy);
  kart.wheelSpin += kart.speed * dt * 0.09;

  if (kart.drifting || (kart.surface !== 'asphalt' && kart.speed > 90)) {
    kart.skidMarks.push({ x: kart.x, y: kart.y, life: 2.4, dirt: kart.surface !== 'asphalt' });
    if (kart.skidMarks.length > 90) kart.skidMarks.shift();
  }
  for (const mark of kart.skidMarks) mark.life -= dt;
  kart.skidMarks = kart.skidMarks.filter((mark) => mark.life > 0);

  updateProgress(state, kart);
}

function updateProgress(state, kart) {
  const track = state.track;
  const near = surfaceAt(track, kart.x, kart.y, kart.hint).near;
  kart.hint = near.index;
  kart.lateral = near.lateral;
  let s = near.s;
  // Unwrap against the last progress so laps accumulate instead of wrapping.
  const lapBase = Math.floor(kart.progress / track.length) * track.length;
  let candidate = lapBase + s;
  if (candidate < kart.progress - track.length * 0.5) candidate += track.length;
  if (candidate > kart.progress + track.length * 0.5) candidate -= track.length;
  // The shortcut legitimately jumps progress forward; cap any single-step leap.
  kart.progress = Math.min(candidate, kart.progress + 26);
  if (candidate < kart.progress - 26) kart.progress = candidate;
  kart.s = s;
  kart.lap = Math.max(1, Math.min(LAPS, Math.floor(kart.progress / track.length) + 1));
  if (!kart.finished && kart.progress >= track.length * LAPS) {
    kart.finished = true;
    kart.finishTime = state.raceTime;
    state.events.push({ type: 'finish', kart });
  }
}

export function rankKarts(state) {
  const order = [...state.karts].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.progress - a.progress;
  });
  order.forEach((kart, i) => { kart.position = i + 1; });
  return order;
}

export function collideKarts(state, events) {
  const karts = state.karts;
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i];
      const b = karts[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = KART.radius * 2;
      if (dist === 0 || dist >= minDist) continue;
      const push = (minDist - dist) / 2;
      const nx = dx / dist;
      const ny = dy / dist;
      a.x -= nx * push;
      a.y -= ny * push;
      b.x += nx * push;
      b.y += ny * push;
      if (a.starTimer > 0 && b.starTimer <= 0) {
        events.push({ type: 'starhit', kart: b, by: a });
      } else if (b.starTimer > 0 && a.starTimer <= 0) {
        events.push({ type: 'starhit', kart: a, by: b });
      }
    }
  }
}

export { TRACK_HALF_WIDTH };
