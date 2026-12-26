// SOLMARA world building: terrain zones, roads, towns, props, collision helpers.
import { WORLD, DISTRICTS, LANDMARKS } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const LAKE = { x: 2480, y: 1960, rx: 430, ry: 300 };
export const SEA_Y = 3220; // southern sea begins here (harbour docks reach into it)

// Road network joining every district: [x1,y1,x2,y2] segments.
export const ROADS = [
  [780, 2980, 1420, 2620], [1420, 2620, 1900, 2320], [1900, 2320, 2240, 2080],
  [780, 2980, 760, 1780], [760, 1780, 700, 640], [760, 1780, 1620, 1560],
  [1620, 1560, 1500, 900], [1500, 900, 2380, 760], [2380, 760, 3220, 1420],
  [3220, 1420, 3980, 820], [2240, 2080, 3220, 1420], [1900, 2320, 3560, 2860],
  [3560, 2860, 4360, 2820], [3220, 1420, 4360, 2820], [1420, 2620, 3560, 2860],
  [700, 640, 1500, 900], [780, 2980, 1180, 3320],
];

export function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx, cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function nearRoad(x, y, pad) {
  return ROADS.some((r) => distToSegment(x, y, r[0], r[1], r[2], r[3]) < pad);
}

export function isWater(x, y) {
  if (y > SEA_Y + Math.sin(x * 0.004) * 40) return true;
  if (x > 4540 + Math.sin(y * 0.004) * 36) return true; // eastern sea
  const lx = (x - LAKE.x) / LAKE.rx, ly = (y - LAKE.y) / LAKE.ry;
  if (lx * lx + ly * ly < 1) return true;
  // River from Mirrorlake down to the southern sea.
  if (distToSegment(x, y, 2280, 2200, 1900, 2900) < 46) return true;
  if (distToSegment(x, y, 1900, 2900, 1750, 3300) < 52) return true;
  return false;
}

export function biomeAt(x, y) {
  if (isWater(x, y)) return 'water';
  if (y > 3060) return 'sand';
  if (x > 3000 && y > 2350) return 'dunes';
  if (Math.hypot(x - 3980, y - 820) < 560) return 'volcano';
  if (y < 1050 && x < 1250) return 'snow';
  if (x < 1250 && y > 1200 && y < 2400) return 'forest';
  if (Math.hypot(x - 1620, y - 1560) < 520) return 'farm';
  if (Math.hypot(x - 3220, y - 1420) < 480) return 'crystal';
  return 'grass';
}

const ROOFS = ['#c0392b', '#e67e22', '#2980b9', '#27ae60', '#8e44ad', '#d4a017', '#16a085'];
const WALLS = ['#f5e6c8', '#f2d7b6', '#e8e0cc', '#f7ead7', '#e6d3b3'];

export function buildWorld() {
  const rng = makeRng(20261226);
  const houses = [], trees = [], rocks = [], props = [], lamps = [], stalls = [];
  const townKinds = { harbour: 16, market: 14, village: 11, lake: 8, dunes: 9, castle: 10, farm: 7, snow: 8, lighthouse: 4, shrine: 5, cave: 4, volcano: 3 };
  for (const d of DISTRICTS) {
    const n = townKinds[d.kind] || 6;
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const rad = 90 + rng() * 230;
      const x = d.x + Math.cos(a) * rad, y = d.y + Math.sin(a) * rad * 0.78;
      if (isWater(x, y) || nearRoad(x, y, 70)) continue;
      houses.push({
        x, y, w: 64 + rng() * 46, h: 52 + rng() * 34,
        roof: ROOFS[(rng() * ROOFS.length) | 0],
        wall: WALLS[(rng() * WALLS.length) | 0],
        district: d.id,
      });
    }
    for (let i = 0; i < 5; i++) {
      const x = d.x + (rng() - 0.5) * 420, y = d.y + (rng() - 0.5) * 320;
      if (!isWater(x, y)) lamps.push({ x, y });
    }
    if (d.kind === 'market' || d.kind === 'harbour') {
      for (let i = 0; i < 9; i++) {
        const x = d.x + (rng() - 0.5) * 460, y = d.y + (rng() - 0.5) * 300;
        if (!isWater(x, y) && !nearRoad(x, y, 46)) {
          stalls.push({ x, y, color: ROOFS[(rng() * ROOFS.length) | 0] });
        }
      }
    }
  }
  // Harbour dressing: crates, barrels, fences, boats at anchor.
  for (let i = 0; i < 46; i++) {
    const x = 420 + rng() * 900, y = 2720 + rng() * 420;
    if (!isWater(x, y)) props.push({ kind: rng() < 0.5 ? 'crate' : 'barrel', x, y });
  }
  for (let i = 0; i < 900; i++) {
    const x = 80 + rng() * (WORLD.w - 160), y = 80 + rng() * (WORLD.h - 160);
    if (isWater(x, y) || nearRoad(x, y, 52)) continue;
    const b = biomeAt(x, y);
    if (b === 'forest' || b === 'grass' || b === 'farm' || b === 'snow') {
      if (rng() < 0.72) trees.push({ x, y, s: 0.8 + rng() * 0.7, pine: b === 'forest' || b === 'snow' || rng() < 0.4 });
    }
    if (b === 'volcano' || b === 'dunes' || b === 'crystal') {
      if (rng() < 0.6) rocks.push({ x, y, s: 0.7 + rng() * 1.1, crystal: b === 'crystal' });
    }
  }
  // Extra dense pinewood + harbour palms so the cover frame reads lush.
  for (let i = 0; i < 160; i++) {
    const x = 200 + rng() * 1100, y = 1250 + rng() * 1100;
    if (!isWater(x, y) && !nearRoad(x, y, 50)) trees.push({ x, y, s: 0.9 + rng() * 0.6, pine: true });
  }
  for (let i = 0; i < 26; i++) {
    const x = 300 + rng() * 1100, y = 2620 + rng() * 480;
    if (!isWater(x, y) && !nearRoad(x, y, 44)) trees.push({ x, y, s: 0.9 + rng() * 0.5, palm: true });
  }
  const pearls = [];
  for (let i = 0; i < 60; i++) {
    const d = DISTRICTS[i % DISTRICTS.length];
    const x = d.x + (rng() - 0.5) * 700, y = d.y + (rng() - 0.5) * 520;
    pearls.push({ x: Math.max(60, Math.min(WORLD.w - 60, x)), y: Math.max(60, Math.min(WORLD.h - 60, y)), taken: false });
  }
  const chests = LANDMARKS.slice(0, 12).map((l, i) => ({
    x: l.x + 70 + (i % 3) * 26, y: l.y + 58, opened: false, gold: 35 + i * 9,
  }));
  const boats = [
    { x: 560, y: 3300, hue: '#c0392b' }, { x: 900, y: 3360, hue: '#2980b9' },
    { x: 1240, y: 3300, hue: '#27ae60' }, { x: 2480, y: 1960, hue: '#e67e22' },
    { x: 4460, y: 3300, hue: '#8e44ad' },
  ];
  return { houses, trees, rocks, props, lamps, stalls, pearls, chests, boats };
}

export function blockedBy(world, x, y, r) {
  for (const h of world.houses) {
    if (Math.abs(x - h.x) < h.w / 2 + r && Math.abs(y - h.y) < h.h / 2 + r) return true;
  }
  return false;
}
