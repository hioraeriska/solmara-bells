// SOLMARA rendering: dense painted terrain, landmark structures, characters, vehicles.
import { WORLD, DISTRICTS, LANDMARKS, BELLS, GLIDER_POSTS } from './config.js';
import { ROADS, LAKE, SEA_Y, isWater } from './world.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function shadow(ctx, x, y, rx, ry) { ellipse(ctx, x, y, rx, ry, 'rgba(20,30,20,0.28)'); }
function labelPill(ctx, x, y, text, accent) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = 'rgba(24,20,14,0.82)';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 15, w, 27, 13); ctx.fill();
  ctx.strokeStyle = accent || '#e8b04b'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#fdf6e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 1);
}

export function drawTerrain(ctx, cam, vw, vh, t) {
  const x0 = cam.x - 80, y0 = cam.y - 80, x1 = cam.x + vw + 80, y1 = cam.y + vh + 80;
  ctx.fillStyle = '#79b657'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // Biome washes
  ellipse(ctx, 700, 640, 760, 560, '#e9f2f7');            // frostfall snow
  ellipse(ctx, 680, 1820, 700, 680, '#4e8f46');           // pinewood
  ellipse(ctx, 1620, 1560, 560, 460, '#a9c84f');          // wheatwind farm
  ellipse(ctx, 3560, 2860, 980, 560, '#ecc987');          // goldunes
  ellipse(ctx, 3980, 820, 620, 540, '#6e5548');           // emberpeak ash
  ellipse(ctx, 3220, 1420, 520, 440, '#8d9a7a');          // crystal highlands
  ellipse(ctx, 2380, 760, 560, 430, '#8fc46a');           // castle green
  ellipse(ctx, 1500, 900, 460, 380, '#7fc48e');           // shrine grove
  ellipse(ctx, 780, 2980, 760, 420, '#cbb37e');           // harbour sand-earth
  ellipse(ctx, 420, 2820, 300, 190, '#8fbf6a');
  ellipse(ctx, 1180, 2920, 320, 200, '#8fbf6a');
  ellipse(ctx, 800, 3020, 430, 210, '#d8c08a');           // harbour plaza
  // Farm crop rows
  ctx.strokeStyle = 'rgba(150,120,30,0.55)'; ctx.lineWidth = 7;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(1240, 1300 + i * 58); ctx.lineTo(1980, 1260 + i * 58); ctx.stroke();
  }
  // Dune ripples
  ctx.strokeStyle = 'rgba(190,150,70,0.6)'; ctx.lineWidth = 5;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.arc(3100 + i * 130, 2620 + (i % 3) * 170, 90, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  // Grass texture: hashed tufts + flowers inside the view
  const cell = 64;
  for (let gx = Math.floor(x0 / cell); gx < x1 / cell; gx++) {
    for (let gy = Math.floor(y0 / cell); gy < y1 / cell; gy++) {
      const h = Math.abs(Math.sin(gx * 127.1 + gy * 311.7) * 43758.5) % 1;
      const px = gx * cell + h * 48, py = gy * cell + ((h * 7) % 1) * 48;
      if (isWater(px, py)) continue;
      ctx.strokeStyle = h < 0.5 ? 'rgba(46,110,46,0.5)' : 'rgba(140,190,90,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(px - 3, py - 9);
      ctx.moveTo(px + 4, py); ctx.lineTo(px + 7, py - 10);
      ctx.stroke();
      if (h > 0.86) { ctx.fillStyle = h > 0.93 ? '#ffd166' : '#ff8fab'; ctx.beginPath(); ctx.arc(px + 10, py - 4, 3.4, 0, 7); ctx.fill(); }
    }
  }
  // Roads: pale causeway with a darker worn centre
  for (const [ax, ay, bx, by] of ROADS) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#b99a63'; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = '#dec493'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,118,70,0.65)'; ctx.lineWidth = 3; ctx.setLineDash([16, 22]);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
  }
  // Water: sea, lake, river with animated sparkle
  ctx.fillStyle = '#1f7fa8';
  ctx.beginPath(); ctx.moveTo(x0, SEA_Y + 30);
  for (let x = x0; x <= x1; x += 90) ctx.lineTo(x, SEA_Y + Math.sin(x * 0.004 + t * 0.6) * 26);
  ctx.lineTo(x1, WORLD.h + 100); ctx.lineTo(x0, WORLD.h + 100); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f7fa8';
  ctx.beginPath(); ctx.moveTo(4540, y0);
  for (let y = y0; y <= y1; y += 90) ctx.lineTo(4540 + Math.sin(y * 0.004 + t * 0.6) * 24, y);
  ctx.lineTo(x1 + 100, y1); ctx.lineTo(x1 + 100, y0); ctx.closePath(); ctx.fill();
  ellipse(ctx, LAKE.x, LAKE.y, LAKE.rx + 26, LAKE.ry + 22, '#e6d29a');
  ellipse(ctx, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, '#2b93c4');
  ctx.strokeStyle = '#2b93c4'; ctx.lineWidth = 92; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2280, 2200); ctx.lineTo(1900, 2900); ctx.lineTo(1750, 3320); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const wx = x0 + ((i * 173 + t * 40) % Math.max(1, (x1 - x0)));
    const wy = SEA_Y + 70 + (i % 5) * 62 + Math.sin(t * 2 + i) * 5;
    if (wy < y1) { ctx.beginPath(); ctx.arc(wx, wy, 16, 0.15, Math.PI - 0.15); ctx.stroke(); }
    const lx = LAKE.x - 300 + (i * 47) % 600, ly = LAKE.y - 160 + (i * 31) % 320;
    ctx.beginPath(); ctx.arc(lx, ly, 13, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  // Volcano cone + lava
  ellipse(ctx, 3980, 860, 330, 240, '#5a463c');
  ellipse(ctx, 3980, 800, 210, 140, '#7a5c4a');
  ellipse(ctx, 3980, 760, 92, 52, '#e25822');
  ellipse(ctx, 3980, 760, 52, 28, '#ffb347');
  ctx.strokeStyle = '#e25822'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(4040, 790); ctx.quadraticCurveTo(4160, 900, 4100, 1010); ctx.stroke();
}

export function drawHouse(ctx, h, night) {
  shadow(ctx, h.x + 8, h.y + h.h / 2 + 6, h.w * 0.58, 14);
  ctx.fillStyle = h.wall; ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 10, h.y - h.h / 2 + 4);
  ctx.lineTo(h.x, h.y - h.h / 2 - 34);
  ctx.lineTo(h.x + h.w / 2 + 10, h.y - h.h / 2 + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(h.x, h.y - h.h / 2 - 34); ctx.lineTo(h.x + h.w / 2 + 10, h.y - h.h / 2 + 4); ctx.lineTo(h.x, h.y - h.h / 2 + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(h.x - 9, h.y + h.h / 2 - 30, 18, 30);
  ctx.fillStyle = night ? '#ffd166' : '#bfe3f2';
  ctx.fillRect(h.x - h.w / 2 + 10, h.y - 8, 15, 15);
  ctx.fillRect(h.x + h.w / 2 - 25, h.y - 8, 15, 15);
  ctx.strokeStyle = 'rgba(90,60,30,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(h.x - h.w / 2 + 10, h.y - 8, 15, 15);
  ctx.strokeRect(h.x + h.w / 2 - 25, h.y - 8, 15, 15);
}

export function drawTree(ctx, tr, t) {
  shadow(ctx, tr.x + 6, tr.y + 8, 26 * tr.s, 9 * tr.s);
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(tr.x - 4 * tr.s, tr.y - 6, 8 * tr.s, 20 * tr.s);
  const sway = Math.sin(t * 1.3 + tr.x * 0.01) * 2;
  if (tr.palm) {
    ctx.strokeStyle = '#2e9e5b'; ctx.lineWidth = 6 * tr.s; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(tr.x, tr.y - 18 * tr.s);
      ctx.quadraticCurveTo(tr.x + Math.cos(a) * 30 * tr.s, tr.y - 38 * tr.s + sway, tr.x + Math.cos(a) * 46 * tr.s, tr.y - 16 * tr.s + Math.abs(Math.sin(a)) * 14);
      ctx.stroke();
    }
  } else if (tr.pine) {
    ctx.fillStyle = '#256b3a';
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * tr.s, y = tr.y - 8 - i * 24 * tr.s;
      ctx.beginPath(); ctx.moveTo(tr.x - w / 2 + sway * i * 0.4, y); ctx.lineTo(tr.x + sway * i * 0.4, y - 34 * tr.s); ctx.lineTo(tr.x + w / 2 + sway * i * 0.4, y); ctx.closePath(); ctx.fill();
    }
  } else {
    ellipse(ctx, tr.x + sway, tr.y - 30 * tr.s, 30 * tr.s, 26 * tr.s, '#3f9142');
    ellipse(ctx, tr.x - 16 * tr.s + sway, tr.y - 16 * tr.s, 20 * tr.s, 17 * tr.s, '#55ab52');
    ellipse(ctx, tr.x + 15 * tr.s + sway, tr.y - 18 * tr.s, 19 * tr.s, 16 * tr.s, '#2e7d32');
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.arc(tr.x - 10 * tr.s, tr.y - 26 * tr.s, 3.4, 0, 7); ctx.arc(tr.x + 12 * tr.s, tr.y - 34 * tr.s, 3.4, 0, 7); ctx.fill();
  }
}

export function drawLandmarkStructures(ctx, t, night, bellsRung) {
  // Harbour Bell Tower
  const bt = LANDMARKS[0];
  shadow(ctx, bt.x + 10, bt.y + 66, 62, 16);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(bt.x - 34, bt.y - 96, 68, 160);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(bt.x - 46, bt.y - 96); ctx.lineTo(bt.x, bt.y - 150); ctx.lineTo(bt.x + 46, bt.y - 96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2c1c'; ctx.fillRect(bt.x - 22, bt.y - 88, 44, 52);
  ctx.fillStyle = bellsRung > 0 ? '#ffd166' : '#9a8a6a';
  ctx.beginPath(); ctx.arc(bt.x, bt.y - 66, 16, Math.PI, 0); ctx.lineTo(bt.x + 16, bt.y - 44); ctx.lineTo(bt.x - 16, bt.y - 44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(bt.x - 12, bt.y + 26, 24, 38);
  ctx.fillStyle = night ? '#ffd166' : '#bfe3f2'; ctx.fillRect(bt.x - 8, bt.y - 20, 16, 20);
  // Solmara Keep
  const keep = LANDMARKS[8];
  shadow(ctx, keep.x + 14, keep.y + 96, 150, 24);
  ctx.fillStyle = '#cfc4ae'; ctx.fillRect(keep.x - 110, keep.y - 60, 220, 150);
  for (const dx of [-118, 82]) {
    ctx.fillStyle = '#bfb198'; ctx.fillRect(keep.x + dx, keep.y - 130, 38, 220);
    ctx.fillStyle = '#7d3c98';
    ctx.beginPath(); ctx.moveTo(keep.x + dx - 8, keep.y - 130); ctx.lineTo(keep.x + dx + 19, keep.y - 182); ctx.lineTo(keep.x + dx + 46, keep.y - 130); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7d3c98';
  ctx.beginPath(); ctx.moveTo(keep.x - 124, keep.y - 60); ctx.lineTo(keep.x, keep.y - 140); ctx.lineTo(keep.x + 124, keep.y - 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3520'; ctx.fillRect(keep.x - 22, keep.y + 30, 44, 60);
  ctx.fillStyle = night ? '#ffd166' : '#bfe3f2';
  for (const dx of [-80, -40, 40, 80]) ctx.fillRect(keep.x + dx - 8, keep.y - 26, 16, 24);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(keep.x, keep.y - 152, 13, Math.PI, 0); ctx.lineTo(keep.x + 13, keep.y - 134); ctx.lineTo(keep.x - 13, keep.y - 134); ctx.closePath(); ctx.fill();
  // Gullspire Lighthouse
  const lh = LANDMARKS[11];
  shadow(ctx, lh.x + 12, lh.y + 92, 66, 16);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#f4f1e6' : '#d94f30';
    const w = 58 - i * 6;
    ctx.fillRect(lh.x - w / 2, lh.y + 80 - (i + 1) * 38, w, 38);
  }
  ctx.fillStyle = '#2c3e50'; ctx.fillRect(lh.x - 20, lh.y - 140, 40, 34);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(lh.x, lh.y - 123, 13, 0, 7); ctx.fill();
  if (night) {
    const a = t * 0.5;
    const grad = ctx.createLinearGradient(lh.x, lh.y - 123, lh.x + Math.cos(a) * 520, lh.y - 123 + Math.sin(a) * 200);
    grad.addColorStop(0, 'rgba(255,220,120,0.5)'); grad.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(lh.x, lh.y - 123);
    ctx.lineTo(lh.x + Math.cos(a - 0.12) * 540, lh.y - 123 + Math.sin(a - 0.12) * 540);
    ctx.lineTo(lh.x + Math.cos(a + 0.12) * 540, lh.y - 123 + Math.sin(a + 0.12) * 540);
    ctx.closePath(); ctx.fill();
  }
  // Great Windmill
  const wm = LANDMARKS[13];
  shadow(ctx, wm.x + 10, wm.y + 78, 60, 15);
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath(); ctx.moveTo(wm.x - 42, wm.y + 76); ctx.lineTo(wm.x - 24, wm.y - 70); ctx.lineTo(wm.x + 24, wm.y - 70); ctx.lineTo(wm.x + 42, wm.y + 76); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a0402a';
  ctx.beginPath(); ctx.moveTo(wm.x - 34, wm.y - 70); ctx.lineTo(wm.x, wm.y - 112); ctx.lineTo(wm.x + 34, wm.y - 70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f7ead7'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = t * 0.7 + i * Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(wm.x, wm.y - 84);
    ctx.lineTo(wm.x + Math.cos(a) * 86, wm.y - 84 + Math.sin(a) * 86); ctx.stroke();
  }
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(wm.x - 11, wm.y + 38, 22, 38);
  // Ninth Wave Shrine: pillars + torii-like gate
  const sh = LANDMARKS[12];
  ctx.fillStyle = '#d94f30';
  ctx.fillRect(sh.x - 84, sh.y - 96, 168, 16);
  ctx.fillRect(sh.x - 64, sh.y - 96, 16, 130); ctx.fillRect(sh.x + 48, sh.y - 96, 16, 130);
  ctx.fillRect(sh.x - 70, sh.y - 58, 140, 11);
  for (const dx of [-120, -40, 40, 120]) {
    ctx.fillStyle = '#e8e0cc'; ctx.fillRect(sh.x + dx - 9, sh.y + 6, 18, 58);
    ctx.fillStyle = '#7fd4c1'; ctx.fillRect(sh.x + dx - 13, sh.y - 4, 26, 12);
  }
  // Crystal cave mouth
  const cv = LANDMARKS[14];
  ellipse(ctx, cv.x, cv.y + 30, 120, 74, '#6e7a63');
  ctx.fillStyle = '#241a33';
  ctx.beginPath(); ctx.ellipse(cv.x, cv.y + 34, 56, 48, 0, Math.PI, 0); ctx.lineTo(cv.x + 56, cv.y + 70); ctx.lineTo(cv.x - 56, cv.y + 70); ctx.closePath(); ctx.fill();
  for (const [dx, dy, s, col] of [[-96, 44, 44, '#b388ff'], [92, 40, 52, '#7fd4ff'], [-64, 66, 30, '#ff8fab'], [66, 68, 34, '#b388ff']]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(cv.x + dx - 14, cv.y + dy); ctx.lineTo(cv.x + dx, cv.y + dy - s); ctx.lineTo(cv.x + dx + 14, cv.y + dy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.moveTo(cv.x + dx, cv.y + dy - s); ctx.lineTo(cv.x + dx + 14, cv.y + dy); ctx.lineTo(cv.x + dx, cv.y + dy); ctx.closePath(); ctx.fill();
  }
  // Frostfall chapel, stone bridge, wreck, old pine, oasis, bazaar dome, arch, pier, watchtower, gardens, lava sign
  const ch = LANDMARKS[15];
  ctx.fillStyle = '#f2ede0'; ctx.fillRect(ch.x - 52, ch.y - 30, 104, 84);
  ctx.fillStyle = '#5d6d7e';
  ctx.beginPath(); ctx.moveTo(ch.x - 62, ch.y - 30); ctx.lineTo(ch.x, ch.y - 84); ctx.lineTo(ch.x + 62, ch.y - 30); ctx.closePath(); ctx.fill();
  ctx.fillRect(ch.x - 4, ch.y - 116, 8, 36); ctx.fillRect(ch.x - 14, ch.y - 104, 28, 8);
  ctx.fillStyle = night ? '#ffd166' : '#bfe3f2'; ctx.fillRect(ch.x - 11, ch.y - 8, 22, 34);
  const br = LANDMARKS[16];
  ctx.fillStyle = '#a89a80'; ctx.fillRect(br.x - 120, br.y - 26, 240, 52);
  ctx.fillStyle = '#8d7f66';
  for (let i = 0; i < 8; i++) ctx.fillRect(br.x - 116 + i * 30, br.y - 26, 5, 52);
  ctx.strokeStyle = '#7a6a50'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(br.x - 120, br.y - 32); ctx.lineTo(br.x + 120, br.y - 32); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(br.x - 120, br.y + 32); ctx.lineTo(br.x + 120, br.y + 32); ctx.stroke();
  const wr = LANDMARKS[17];
  ctx.save(); ctx.translate(wr.x, wr.y); ctx.rotate(0.32);
  ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.lineTo(56, 40); ctx.lineTo(-56, 40); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -96, 8, 96);
  ctx.fillStyle = 'rgba(247,234,215,0.92)';
  ctx.beginPath(); ctx.moveTo(4, -92); ctx.lineTo(64, -20); ctx.lineTo(4, -20); ctx.closePath(); ctx.fill();
  ctx.restore();
  const pine = LANDMARKS[3];
  drawTree(ctx, { x: pine.x, y: pine.y + 30, s: 2.3, pine: true }, t);
  const oa = LANDMARKS[6];
  ellipse(ctx, oa.x, oa.y, 120, 62, '#2b93c4');
  ellipse(ctx, oa.x, oa.y, 84, 40, '#45b3dd');
  for (const dx of [-130, -96, 104, 138]) drawTree(ctx, { x: oa.x + dx, y: oa.y - 18, s: 1.1, palm: true }, t);
  const bz = LANDMARKS[2];
  ctx.fillStyle = '#e2703a';
  ctx.beginPath(); ctx.arc(bz.x, bz.y - 10, 74, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(bz.x, bz.y - 84, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(bz.x - 74, bz.y - 12, 148, 56);
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(bz.x - 16, bz.y + 6, 32, 38);
  const pier = LANDMARKS[4];
  ctx.fillStyle = '#8a6a42';
  for (let i = 0; i < 7; i++) ctx.fillRect(pier.x - 16, pier.y + i * 26, 32, 20);
  const arch = LANDMARKS[5];
  ctx.strokeStyle = '#b8a888'; ctx.lineWidth = 22;
  ctx.beginPath(); ctx.arc(arch.x, arch.y + 40, 62, Math.PI, 0); ctx.stroke();
  const watch = LANDMARKS[7];
  ctx.fillStyle = '#c9b18a'; ctx.fillRect(watch.x - 26, watch.y - 110, 52, 150);
  ctx.fillStyle = '#a0402a';
  ctx.beginPath(); ctx.moveTo(watch.x - 38, watch.y - 110); ctx.lineTo(watch.x, watch.y - 156); ctx.lineTo(watch.x + 38, watch.y - 110); ctx.closePath(); ctx.fill();
  const gard = LANDMARKS[9];
  ctx.fillStyle = '#5da653'; ctx.fillRect(gard.x - 118, gard.y - 62, 236, 124);
  ctx.strokeStyle = '#dec493'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(gard.x - 118, gard.y); ctx.lineTo(gard.x + 118, gard.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gard.x, gard.y - 62); ctx.lineTo(gard.x, gard.y + 62); ctx.stroke();
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    ctx.fillStyle = ['#ff8fab', '#ffd166', '#c77dff', '#ff6b6b'][(i + j) % 4];
    ctx.beginPath(); ctx.arc(gard.x - 96 + i * 38, gard.y - 44 + j * 30, 8.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#2e7d32';
    ctx.beginPath(); ctx.arc(gard.x - 96 + i * 38, gard.y - 36 + j * 30, 5, 0, 7); ctx.fill();
  }
  // Glider posts
  for (const g of GLIDER_POSTS) {
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(g.x - 4, g.y - 44, 8, 52);
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.moveTo(g.x - 52, g.y - 44); ctx.lineTo(g.x + 52, g.y - 44); ctx.lineTo(g.x, g.y - 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(g.x - 52, g.y - 44); ctx.lineTo(g.x, g.y - 44); ctx.lineTo(g.x, g.y - 18); ctx.closePath(); ctx.fill();
  }
  // Bell markers: golden beacon over the next bell, calm glow over rung bells
  BELLS.forEach((b, i) => {
    if (i < bellsRung) {
      ellipse(ctx, b.x, b.y - 120, 26, 12, 'rgba(255,209,102,0.35)');
    }
  });
}

export function drawPerson(ctx, x, y, color, name, t, opts) {
  const o = opts || {};
  shadow(ctx, x, y + 16, 17, 6);
  const bob = o.moving ? Math.abs(Math.sin(t * 10)) * 3 : Math.sin(t * 2 + x) * 1;
  ctx.fillStyle = '#3a3a4a';
  ctx.fillRect(x - 9, y + 2 - bob, 7, 14); ctx.fillRect(x + 3, y + 2 - bob, 7, 14);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 22 - bob, 26, 28, 8); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x, y - 32 - bob, 11, 0, 7); ctx.fill();
  ctx.fillStyle = o.hair || '#4a3220';
  ctx.beginPath(); ctx.arc(x, y - 36 - bob, 11, Math.PI, 0); ctx.fill();
  if (o.hat) {
    ctx.fillStyle = o.hat; ctx.fillRect(x - 16, y - 40 - bob, 32, 5);
    ctx.fillRect(x - 10, y - 52 - bob, 20, 13);
  }
  if (o.sword) {
    const a = o.swing ? -1.9 + o.swing * 2.6 : 0.7;
    ctx.strokeStyle = '#e8eef2'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 14, y - 12 - bob);
    ctx.lineTo(x + 14 + Math.cos(a) * 34, y - 12 - bob + Math.sin(a) * 34); ctx.stroke();
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 11, y - 10 - bob); ctx.lineTo(x + 17, y - 14 - bob); ctx.stroke();
  }
  if (name) {
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(name).width + 14;
    ctx.fillStyle = 'rgba(24,20,14,0.72)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 76 - bob, w, 20, 9); ctx.fill();
    ctx.fillStyle = '#fdf6e0'; ctx.textBaseline = 'middle';
    ctx.fillText(name, x, y - 65 - bob);
  }
}

export function drawHorse(ctx, x, y, t, moving, rider) {
  shadow(ctx, x, y + 20, 40, 11);
  const gallop = moving ? Math.sin(t * 13) * 7 : 0;
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [dx, ph] of [[-24, 0], [-14, 3], [20, 3], [30, 0]]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y + 6);
    ctx.lineTo(x + dx + Math.sin(t * 13 + ph) * (moving ? 9 : 0), y + 30); ctx.stroke();
  }
  ctx.fillStyle = '#9c6234';
  ctx.beginPath(); ctx.ellipse(x, y - 6 + gallop * 0.3, 42, 21, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 44, y - 26 + gallop * 0.3, 20, 12, -0.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3820';
  ctx.beginPath(); ctx.ellipse(x + 30, y - 32 + gallop * 0.3, 20, 8, -0.7, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a3820'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x - 42, y - 12); ctx.quadraticCurveTo(x - 58, y + 6, x - 50, y + 26 + gallop); ctx.stroke();
  ctx.fillStyle = '#c0392b'; ctx.fillRect(x - 16, y - 28 + gallop * 0.3, 34, 15);
  ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 16, y - 16 + gallop * 0.3, 34, 4);
  ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(x + 56, y - 32 + gallop * 0.3, 3.4, 0, 7); ctx.fill();
  if (rider) drawPerson(ctx, x, y - 34 + gallop * 0.3, '#1f6f8b', null, t, { hat: '#e8b04b', sword: true });
}

export function drawSkiff(ctx, x, y, t, sailor) {
  const bobY = Math.sin(t * 2.2 + x * 0.01) * 3;
  ellipse(ctx, x, y + 20, 52, 12, 'rgba(10,50,80,0.35)');
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.moveTo(x - 54, y + bobY); ctx.lineTo(x + 58, y + bobY); ctx.lineTo(x + 36, y + 26 + bobY); ctx.lineTo(x - 34, y + 26 + bobY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a87444'; ctx.fillRect(x - 54, y - 6 + bobY, 112, 9);
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 3, y - 96 + bobY, 6, 92);
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.moveTo(x + 4, y - 94 + bobY); ctx.lineTo(x + 52, y - 14 + bobY); ctx.lineTo(x + 4, y - 14 + bobY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath(); ctx.moveTo(x - 4, y - 88 + bobY); ctx.lineTo(x - 42, y - 16 + bobY); ctx.lineTo(x - 4, y - 16 + bobY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(x, y - 96 + bobY); ctx.lineTo(x + 26, y - 90 + bobY); ctx.lineTo(x, y - 82 + bobY); ctx.closePath(); ctx.fill();
  if (sailor) drawPerson(ctx, x - 18, y - 8 + bobY, '#1f6f8b', null, t, { hat: '#e8b04b' });
}

export function drawEnemy(ctx, e, t) {
  const bob = Math.sin(t * 6 + e.x * 0.05) * 2;
  shadow(ctx, e.x, e.y + e.r * 0.8, e.r, 7);
  if (e.type === 'crab') {
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + bob * 0.4, 20, 14, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(e.x - 24, e.y - 8, 9, 0, 7); ctx.arc(e.x + 24, e.y - 8, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x - 7, e.y - 14, 5, 0, 7); ctx.arc(e.x + 7, e.y - 14, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(e.x - 7, e.y - 14, 2.4, 0, 7); ctx.arc(e.x + 7, e.y - 14, 2.4, 0, 7); ctx.fill();
  } else if (e.type === 'wolf') {
    ctx.fillStyle = '#5d6d7e';
    ctx.beginPath(); ctx.ellipse(e.x, e.y + bob * 0.4, 26, 14, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(e.x + 26, e.y - 8 + bob * 0.4, 13, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(e.x + 18, e.y - 16); ctx.lineTo(e.x + 22, e.y - 28); ctx.lineTo(e.x + 28, e.y - 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(e.x + 30, e.y - 10, 2.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d6d7e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(e.x - 26, e.y - 4); ctx.lineTo(e.x - 40, e.y - 14 + bob); ctx.stroke();
  } else if (e.type === 'golem') {
    ctx.fillStyle = '#7a6a8a';
    ctx.beginPath(); ctx.roundRect(e.x - 24, e.y - 40 + bob * 0.4, 48, 58, 12); ctx.fill();
    ctx.fillStyle = '#b388ff';
    ctx.beginPath(); ctx.moveTo(e.x - 10, e.y - 40); ctx.lineTo(e.x, e.y - 72); ctx.lineTo(e.x + 10, e.y - 40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(e.x - 34, e.y - 6); ctx.lineTo(e.x - 46, e.y - 34); ctx.lineTo(e.x - 24, e.y - 20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(e.x + 34, e.y - 6); ctx.lineTo(e.x + 46, e.y - 34); ctx.lineTo(e.x + 24, e.y - 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(e.x - 8, e.y - 24, 3.6, 0, 7); ctx.arc(e.x + 8, e.y - 24, 3.6, 0, 7); ctx.fill();
  } else {
    const big = e.type === 'warden';
    const s = big ? 1.9 : 1.05;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.moveTo(e.x - 18 * s, e.y + 20 * s);
    ctx.quadraticCurveTo(e.x - 22 * s, e.y - 30 * s + bob, e.x, e.y - 44 * s + bob);
    ctx.quadraticCurveTo(e.x + 22 * s, e.y - 30 * s + bob, e.x + 18 * s, e.y + 20 * s);
    ctx.quadraticCurveTo(e.x + 8 * s, e.y + 12 * s, e.x, e.y + 20 * s);
    ctx.quadraticCurveTo(e.x - 8 * s, e.y + 12 * s, e.x - 18 * s, e.y + 20 * s);
    ctx.fill();
    ctx.fillStyle = big ? '#ff4757' : '#ffd166';
    ctx.beginPath(); ctx.arc(e.x - 7 * s, e.y - 28 * s + bob, 3.4 * s, 0, 7); ctx.arc(e.x + 7 * s, e.y - 28 * s + bob, 3.4 * s, 0, 7); ctx.fill();
    if (big) {
      ctx.fillStyle = '#e8b04b';
      ctx.beginPath();
      ctx.moveTo(e.x - 20, e.y - 78 + bob); ctx.lineTo(e.x - 12, e.y - 104 + bob); ctx.lineTo(e.x - 3, e.y - 82 + bob);
      ctx.lineTo(e.x + 4, e.y - 108 + bob); ctx.lineTo(e.x + 12, e.y - 82 + bob); ctx.lineTo(e.x + 20, e.y - 102 + bob);
      ctx.lineTo(e.x + 20, e.y - 74 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x + 36, e.y - 10); ctx.lineTo(e.x + 62, e.y - 74 + bob); ctx.stroke();
      ctx.fillStyle = '#c77dff'; ctx.beginPath(); ctx.arc(e.x + 64, e.y - 80 + bob, 10, 0, 7); ctx.fill();
    }
  }
  // HP bar
  const w = Math.max(44, e.r * 2.2);
  ctx.fillStyle = 'rgba(20,16,12,0.75)';
  ctx.beginPath(); ctx.roundRect(e.x - w / 2, e.y - e.r - 34, w, 9, 4); ctx.fill();
  ctx.fillStyle = e.type === 'warden' ? '#ff4757' : '#e74c3c';
  ctx.beginPath(); ctx.roundRect(e.x - w / 2 + 1.5, e.y - e.r - 32.5, (w - 3) * Math.max(0, e.hp / e.maxHp), 6, 3); ctx.fill();
  if (e.type === 'warden') labelPill(ctx, e.x, e.y - e.r - 58, 'THE DUSK WARDEN', '#ff4757');
}

export function drawDistrictLabels(ctx, cam, vw, vh, player) {
  // Only nearby labels, nearest first, skipping any that would collide.
  const placed = [];
  const near = DISTRICTS
    .map((d) => ({ d, dist: Math.hypot(d.x - player.x, d.y - player.y) }))
    .filter((o) => o.d.x > cam.x - 160 && o.d.x < cam.x + vw + 160 && o.d.y > cam.y - 160 && o.d.y < cam.y + vh + 160)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 3);
  for (const { d } of near) {
    const y = d.y - 190;
    if (y - cam.y < 205) continue; // would hide under the quest banner / minimap
    if (placed.some((p) => Math.abs(p.x - d.x) < 330 && Math.abs(p.y - y) < 44)) continue;
    placed.push({ x: d.x, y });
    labelPill(ctx, d.x, y, '◆ ' + d.name, d.color);
  }
  const lm = LANDMARKS
    .map((l) => ({ l, dist: Math.hypot(l.x - player.x, l.y - player.y) }))
    .filter((o) => o.dist < 620 && o.l.x > cam.x && o.l.x < cam.x + vw && o.l.y > cam.y && o.l.y < cam.y + vh)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 2);
  for (const { l } of lm) {
    const y = l.y + 96;
    if (y - cam.y < 205) continue;
    if (y - cam.y > vh - 300 && Math.abs(l.x - (cam.x + vw / 2)) < 460) continue; // district popup zone
    if (placed.some((p) => Math.abs(p.x - l.x) < 300 && Math.abs(p.y - y) < 44)) continue;
    placed.push({ x: l.x, y });
    labelPill(ctx, l.x, y, l.name, '#7fd4c1');
  }
}

export function drawObjectiveBeacon(ctx, x, y, t, color) {
  const pulse = 26 + Math.sin(t * 4) * 7;
  ctx.strokeStyle = color || '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, pulse, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, pulse * 0.55, 0, 7); ctx.stroke();
  const grad = ctx.createLinearGradient(x, y - 240, x, y);
  grad.addColorStop(0, 'rgba(255,209,102,0)');
  grad.addColorStop(1, 'rgba(255,209,102,0.55)');
  ctx.fillStyle = grad; ctx.fillRect(x - 13, y - 240, 26, 240);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(x, y - 58 - Math.sin(t * 4) * 8); ctx.lineTo(x - 13, y - 84 - Math.sin(t * 4) * 8); ctx.lineTo(x + 13, y - 84 - Math.sin(t * 4) * 8); ctx.closePath(); ctx.fill();
}
