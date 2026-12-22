// Lantern Cove GP — every tuning number, name and colour in one place.
// Keeper Sari's cove: 8 named karts, 3 laps, 12 lantern crates, 6 items,
// 6 boost pads, 1 dirt shortcut, 24 palms, 1 lighthouse, 9 fishing boats.

export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const LAPS = 3;
export const RACER_COUNT = 8;
export const CRATE_COUNT = 12;
export const BOOST_PAD_COUNT = 6;
export const PALM_COUNT = 24;
export const BOAT_COUNT = 9;

export const KART = {
  radius: 17,
  accel: 228,
  brake: 360,
  reverseMax: 84,
  topSpeed: 252,
  boostSpeed: 356,
  offroadSpeed: 112,
  dirtSpeed: 196,
  steerRate: 2.65,
  grip: 7.5,
  driftGrip: 2.1,
  drag: 0.55,
};

export const RACERS = [
  { name: 'Sari', number: 7, body: '#ffcf3f', trim: '#b3541e', skin: '#8d5524', hair: '#1d1d1d', skill: 1.0 },
  { name: 'Bimo', number: 3, body: '#e5534b', trim: '#7c211c', skin: '#c68642', hair: '#101010', skill: 0.985 },
  { name: 'Ratna', number: 5, body: '#7c5cff', trim: '#3d2a8f', skin: '#a0663a', hair: '#241016', skill: 0.995 },
  { name: 'Dimas', number: 9, body: '#2fbf71', trim: '#14663c', skin: '#8d5524', hair: '#0d0d0d', skill: 0.975 },
  { name: 'Ayu', number: 2, body: '#ff7eb6', trim: '#a63d6e', skin: '#e0ac69', hair: '#3a2314', skill: 0.99 },
  { name: 'Joko', number: 11, body: '#38b6ff', trim: '#155e8a', skin: '#6b4423', hair: '#000000', skill: 0.965 },
  { name: 'Mira', number: 4, body: '#ff8c42', trim: '#9c4a12', skin: '#c68642', hair: '#4a1f1f', skill: 0.98 },
  { name: 'Tono', number: 8, body: '#e8e3d9', trim: '#5b5648', skin: '#a0663a', hair: '#222222', skill: 0.955 },
];

export const PALETTE = {
  deepWater: '#0b3d66',
  water: '#12639b',
  shallow: '#2a9db8',
  sand: '#eed9a4',
  grass: '#3f9e57',
  grassDark: '#2f7d45',
  asphalt: '#3a4152',
  asphaltLight: '#454e63',
  kerbRed: '#d64541',
  kerbWhite: '#f4f1e8',
  dirt: '#b98a56',
  ink: '#10202e',
  paper: '#fff7e0',
  gold: '#ffcf3f',
  lantern: '#ffb347',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const TITLE = "LANTERN COVE GP";
export const TAGLINE = "Keeper Sari's 8-kart · 3-lap · 12-lantern night race";
export const BEST_KEY = 'lantern-cove-gp.best';
