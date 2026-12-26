// SOLMARA HUD: quest banner, vitals, compass, minimap, full map, journal, menus.
import { WORLD, DISTRICTS, LANDMARKS, TITLE, TAGLINE } from './config.js';
import { ROADS, LAKE, SEA_Y } from './world.js';

function panel(ctx, x, y, w, h, r) {
  ctx.fillStyle = 'rgba(26,22,16,0.84)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,176,75,0.85)'; ctx.lineWidth = 2; ctx.stroke();
}
function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color;
  if (frac > 0.01) { ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, (w - 3) * Math.min(1, frac), h - 3, (h - 3) / 2); ctx.fill(); }
  if (label) {
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff8e6'; ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  }
}

export function drawHud(ctx, vw, vh, s) {
  // Vitals plate (top-left)
  panel(ctx, 14, 14, 292, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 21px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('✦ ' + TITLE, 28, 38);
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText('Lv ' + s.level + '  ·  ' + s.modeLabel, 168, 38);
  bar(ctx, 28, 54, 264, 17, s.hp / s.maxHp, '#e74c3c', 'HP ' + Math.ceil(s.hp) + ' / ' + s.maxHp);
  bar(ctx, 28, 76, 264, 14, s.stamina / 100, '#2ecc71', 'Stamina');
  bar(ctx, 28, 95, 264, 11, s.xpFrac, '#9b7ede', null);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#ffd166'; ctx.textAlign = 'left';
  ctx.fillText('● ' + s.gold + ' gold', 28, 120);
  ctx.fillStyle = '#bfe3f2'; ctx.fillText('◍ ' + s.pearls + '/60 pearls', 142, 120);
  ctx.fillStyle = '#ffd166'; ctx.fillText('🔔 ' + s.bells + '/9', 252, 120);

  // Quest banner (top-centre): the task, quantified, readable at a glance
  const bw = Math.min(640, vw - 660);
  const bx = (vw - bw) / 2;
  panel(ctx, bx, 14, bw, 92);
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
  ctx.fillText(s.questKicker, vw / 2, 36);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText(s.questTitle, vw / 2, 64);
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(s.questSub, vw / 2, 90);

  // Compass strip under the banner
  const cw = 420, cx = (vw - cw) / 2, cy = 116;
  panel(ctx, cx, cy, cw, 30, 15);
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  ctx.font = 'bold 14px Georgia, serif';
  for (let i = 0; i < 8; i++) {
    let rel = ((i * 45 - s.headingDeg + 540) % 360) - 180;
    if (Math.abs(rel) > 80) continue;
    const x = vw / 2 + rel * 2.4;
    ctx.fillStyle = i === 0 ? '#ff6b6b' : '#fdf6e0';
    ctx.fillText(dirs[i], x, cy + 16);
    ctx.fillRect(x - 1, cy + 22, 2, 5);
  }
  if (s.objective) {
    let rel = ((s.objectiveBearing - s.headingDeg + 540) % 360) - 180;
    const x = vw / 2 + Math.max(-190, Math.min(190, rel * 2.4));
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(x, cy - 2); ctx.lineTo(x - 8, cy - 16); ctx.lineTo(x + 8, cy - 16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 1.6; ctx.stroke();
  }

  drawMinimap(ctx, vw, s);

  // Controls footer
  panel(ctx, 14, vh - 46, 760, 34, 10);
  ctx.textAlign = 'left'; ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText('WASD move · Shift sprint · Space sword · E ride / sail / glide / talk · M map · L journal · P pause', 28, vh - 28);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(s.clockLabel, vw - 24, vh - 28);

  if (s.districtPopup > 0) {
    ctx.globalAlpha = Math.min(1, s.districtPopup);
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillStyle = 'rgba(26,22,16,0.65)';
    const w = ctx.measureText(s.districtName).width + 70;
    ctx.beginPath(); ctx.roundRect(vw / 2 - w / 2, vh - 216, w, 62, 16); ctx.fill();
    ctx.strokeStyle = '#e8b04b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fdf6e0';
    ctx.fillText('◆ ' + s.districtName, vw / 2, vh - 184);
    ctx.globalAlpha = 1;
  }
  if (s.toast) {
    ctx.textAlign = 'center'; ctx.font = 'bold 20px Georgia, serif';
    const w = ctx.measureText(s.toast).width + 56;
    panel(ctx, vw / 2 - w / 2, 162, w, 44, 12);
    ctx.fillStyle = '#ffd166'; ctx.fillText(s.toast, vw / 2, 185);
  }
  if (s.dialog) {
    panel(ctx, vw / 2 - 380, vh - 196, 760, 104);
    ctx.textAlign = 'left';
    ctx.font = 'bold 19px Georgia, serif'; ctx.fillStyle = '#ffd166';
    ctx.fillText(s.dialog.name + '  ·  ' + s.dialog.role, vw / 2 - 352, vh - 168);
    ctx.font = '17px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
    wrapText(ctx, s.dialog.line, vw / 2 - 352, vh - 140, 700, 23);
    ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
    ctx.fillText('E — continue', vw / 2 + 250, vh - 108);
  }
  if (s.prompt) {
    ctx.textAlign = 'center'; ctx.font = 'bold 18px Georgia, serif';
    const w = ctx.measureText(s.prompt).width + 48;
    panel(ctx, vw / 2 - w / 2, vh - 104, w, 40, 12);
    ctx.fillStyle = '#fdf6e0'; ctx.fillText(s.prompt, vw / 2, vh - 83);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, x, yy);
}

export function drawMinimap(ctx, vw, s) {
  const mw = 252, mh = 196, mx = vw - mw - 14, my = 14;
  panel(ctx, mx, my, mw, mh);
  const sx = (x) => mx + 10 + (x / WORLD.w) * (mw - 20);
  const sy = (y) => my + 26 + (y / WORLD.h) * (mh - 38);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx + 6, my + 22, mw - 12, mh - 30, 10); ctx.clip();
  ctx.fillStyle = '#79b657'; ctx.fillRect(mx, my, mw, mh);
  ctx.fillStyle = '#ecc987'; ctx.beginPath(); ctx.ellipse(sx(3560), sy(2860), 38, 21, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9f2f7'; ctx.beginPath(); ctx.ellipse(sx(700), sy(640), 30, 21, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6e5548'; ctx.beginPath(); ctx.ellipse(sx(3980), sy(820), 24, 19, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1f7fa8'; ctx.fillRect(mx, sy(SEA_Y), mw, mh);
  ctx.fillRect(sx(4540), my, mw, mh);
  ctx.beginPath(); ctx.ellipse(sx(LAKE.x), sy(LAKE.y), 24, 17, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#dec493'; ctx.lineWidth = 2.4;
  for (const r of ROADS) { ctx.beginPath(); ctx.moveTo(sx(r[0]), sy(r[1])); ctx.lineTo(sx(r[2]), sy(r[3])); ctx.stroke(); }
  // Route to objective
  if (s.objective) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(sx(s.player.x), sy(s.player.y)); ctx.lineTo(sx(s.objective.x), sy(s.objective.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(sx(s.objective.x), sy(s.objective.y), 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2; ctx.stroke();
  }
  for (const d of DISTRICTS) {
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(sx(d.x), sy(d.y), 4.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(26,22,16,0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // Player arrow
  const px = sx(s.player.x), py = sy(s.player.y);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(px + Math.cos(s.headingRad) * 10, py + Math.sin(s.headingRad) * 10);
  ctx.lineTo(px + Math.cos(s.headingRad + 2.5) * 7, py + Math.sin(s.headingRad + 2.5) * 7);
  ctx.lineTo(px + Math.cos(s.headingRad - 2.5) * 7, py + Math.sin(s.headingRad - 2.5) * 7);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'left'; ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('✦ SOLMARA — M for full map', mx + 14, my + 16);
}

export function drawFullMap(ctx, vw, vh, s) {
  ctx.fillStyle = 'rgba(20,26,34,0.72)'; ctx.fillRect(0, 0, vw, vh);
  const mw = Math.min(vw - 80, 1120), mh = Math.min(vh - 70, 640);
  const mx = (vw - mw) / 2, my = (vh - mh) / 2;
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 18); ctx.fill();
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 4; ctx.stroke();
  const sx = (x) => mx + 26 + (x / WORLD.w) * (mw - 52);
  const sy = (y) => my + 74 + (y / WORLD.h) * (mh - 104);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(mx + 18, my + 64, mw - 36, mh - 88, 12); ctx.clip();
  ctx.fillStyle = '#8fbf6a'; ctx.fillRect(mx, my, mw, mh);
  const blob = (x, y, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(sx(x), sy(y), rx, ry, 0, 0, 7); ctx.fill(); };
  blob(700, 640, 104, 64, '#e9f2f7'); blob(680, 1820, 102, 80, '#4e8f46');
  blob(1620, 1560, 84, 56, '#c9d64f'); blob(3560, 2860, 140, 64, '#ecc987');
  blob(3980, 820, 88, 62, '#8a6a58'); blob(3220, 1420, 76, 54, '#a8b894');
  blob(780, 2980, 108, 50, '#dcc493');
  ctx.fillStyle = '#1f7fa8'; ctx.fillRect(mx, sy(SEA_Y), mw, mh);
  ctx.fillRect(sx(4540), my, mw, mh);
  blob(LAKE.x, LAKE.y, 96, 52, '#2b93c4');
  ctx.strokeStyle = '#b99a63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const r of ROADS) { ctx.beginPath(); ctx.moveTo(sx(r[0]), sy(r[1])); ctx.lineTo(sx(r[2]), sy(r[3])); ctx.stroke(); }
  if (s.objective) {
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(sx(s.player.x), sy(s.player.y)); ctx.lineTo(sx(s.objective.x), sy(s.objective.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(sx(s.objective.x), sy(s.objective.y), 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c0392b'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('★', sx(s.objective.x), sy(s.objective.y) + 1);
  }
  ctx.restore();
  // Labels: districts bold with dots, landmarks smaller — placed to avoid overlap.
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Hand-tuned label offsets so no two labels collide on the parchment.
  const districtOff = { tidehaven: [-46, -34], windmill: [0, -36], mirrorlake: [-30, -36], lighthouse: [-30, -40], goldunes: [-84, -36] };
  const landmarkOff = { 'bell-tower': [58, 10], 'great-windmill': [64, 12], 'sunken-arch': [62, 12], 'mirror-pier': [-76, 16], 'gullspire': [-6, 14], 'oasis': [-40, 14], 'dune-watch': [0, 14] };
  for (const d of DISTRICTS) {
    const off = districtOff[d.id] || [0, -30];
    ctx.fillStyle = d.color; ctx.beginPath(); ctx.arc(sx(d.x), sy(d.y), 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = 'bold 16px Georgia, serif';
    const w = ctx.measureText(d.name).width + 16;
    ctx.fillStyle = 'rgba(253,246,224,0.92)';
    ctx.beginPath(); ctx.roundRect(sx(d.x) + off[0] - w / 2, sy(d.y) + off[1], w, 22, 8); ctx.fill();
    ctx.fillStyle = '#3a2c1c'; ctx.fillText(d.name, sx(d.x) + off[0], sy(d.y) + off[1] + 12);
  }
  ctx.font = 'bold 12.5px Georgia, serif';
  for (const l of LANDMARKS) {
    const off = landmarkOff[l.id] || [0, 7];
    ctx.fillStyle = '#1f6f8b'; ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), 4, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(253,246,224,0.85)';
    const w = ctx.measureText(l.name).width + 10;
    ctx.beginPath(); ctx.roundRect(sx(l.x) + off[0] - w / 2, sy(l.y) + off[1], w, 17, 6); ctx.fill();
    ctx.fillStyle = '#2c4a5a'; ctx.fillText(l.name, sx(l.x) + off[0], sy(l.y) + off[1] + 9);
  }
  // You are here
  const px = sx(s.player.x), py = sy(s.player.y);
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  const label = 'YOU ARE HERE';
  const w = ctx.measureText(label).width + 16;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.roundRect(px + 16, py - 40, w, 22, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(label, px + 16 + w / 2, py - 28);
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif'; ctx.fillStyle = '#3a2c1c';
  ctx.fillText('✦ ' + TITLE + ' — ' + TAGLINE, vw / 2, my + 34);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#8a6a42';
  ctx.fillText(s.mapSub, vw / 2, my + mh - 16);
}

export function drawJournal(ctx, vw, vh, s) {
  ctx.fillStyle = 'rgba(20,26,34,0.66)'; ctx.fillRect(0, 0, vw, vh);
  const w = 760, h = 540, x = (vw - w) / 2, y = (vh - h) / 2;
  panel(ctx, x, y, w, h, 18);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 28px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('📖 Journal & Inventory', x + 34, y + 44);
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
  ctx.fillText('Main quest — the Nine Tide-Bells', x + 34, y + 88);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  s.bellLines.forEach((line, i) => ctx.fillText(line, x + 44, y + 118 + i * 24));
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
  ctx.fillText('Contracts (' + s.contractsDone + ' / 36 done)', x + 400, y + 88);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  wrapText(ctx, s.contractLine, x + 410, y + 120, 310, 24);
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
  ctx.fillText('Inventory', x + 400, y + 250);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  s.inventoryLines.forEach((line, i) => ctx.fillText(line, x + 410, y + 282 + i * 26));
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('L or Esc — close · progress saves automatically', x + 34, y + h - 30);
}

export function drawMenu(ctx, vw, vh, s) {
  const grad = ctx.createLinearGradient(0, 0, 0, vh);
  grad.addColorStop(0, 'rgba(24,32,52,0.25)');
  grad.addColorStop(1, 'rgba(24,22,16,0.78)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillStyle = 'rgba(26,22,16,0.55)'; ctx.fillText('☀ ' + TITLE, vw / 2 + 4, vh * 0.3 + 4);
  ctx.fillStyle = '#ffd166'; ctx.fillText('☀ ' + TITLE, vw / 2, vh * 0.3);
  ctx.font = 'bold 26px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText(TAGLINE, vw / 2, vh * 0.3 + 66);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Ride, sail and glide across one connected world to relight the nine bells before the Dusk Tide.', vw / 2, vh * 0.3 + 102);
  const buttons = s.hasSave ? ['▶  Continue', '✦  New Game'] : ['✦  New Game'];
  buttons.forEach((label, i) => {
    const bw = 340, bh = 58, bx = vw / 2 - bw / 2, by = vh * 0.56 + i * 76;
    ctx.fillStyle = s.menuIndex === i ? '#e8b04b' : 'rgba(26,22,16,0.85)';
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 16); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = s.menuIndex === i ? '#3a2c1c' : '#fdf6e0';
    ctx.fillText(label, vw / 2, by + bh / 2 + 1);
  });
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText('WASD move · Space sword · E ride/sail/glide/talk · M map · L journal · P pause', vw / 2, vh - 44);
}

export function drawPause(ctx, vw, vh, s) {
  ctx.fillStyle = 'rgba(20,26,34,0.62)'; ctx.fillRect(0, 0, vw, vh);
  const w = 520, h = 380, x = (vw - w) / 2, y = (vh - h) / 2;
  panel(ctx, x, y, w, h, 18);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText('⏸ Paused', vw / 2, y + 52);
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  const rows = [
    'Sound: ' + (s.muted ? 'OFF' : 'ON') + '  (←/→)',
    'Volume: ' + Math.round(s.volume * 100) + '%  (←/→)',
    'Effects (rain & glow): ' + (s.effects ? 'ON' : 'OFF') + '  (←/→)',
    'Save & resume',
    'Back to menu',
  ];
  rows.forEach((row, i) => {
    if (s.pauseIndex === i) {
      ctx.fillStyle = 'rgba(232,176,75,0.35)';
      ctx.beginPath(); ctx.roundRect(x + 50, y + 92 + i * 48, w - 100, 42, 12); ctx.fill();
    }
    ctx.fillStyle = s.pauseIndex === i ? '#ffd166' : '#fdf6e0';
    ctx.fillText(row, vw / 2, y + 114 + i * 48);
  });
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#7fd4c1';
  ctx.fillText('↑↓ choose · Enter confirm · P / Esc resume', vw / 2, y + h - 26);
}

export function drawEndScreen(ctx, vw, vh, s) {
  ctx.fillStyle = s.won ? 'rgba(46,36,10,0.66)' : 'rgba(30,10,14,0.72)';
  ctx.fillRect(0, 0, vw, vh);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillStyle = s.won ? '#ffd166' : '#ff8fab';
  ctx.fillText(s.won ? '🔔 THE BELLS RING AGAIN' : '🌊 THE DUSK TIDE TOOK YOU', vw / 2, vh * 0.36);
  ctx.font = '22px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  wrapText(ctx, s.endLine, vw / 2 - 420, vh * 0.36 + 70, 840, 32);
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(s.endStats, vw / 2, vh * 0.36 + 170);
  ctx.font = 'bold 18px Georgia, serif'; ctx.fillStyle = '#fdf6e0';
  ctx.fillText(s.won ? 'Enter — keep exploring Solmara' : 'Enter — wake at Tidehaven Harbour', vw / 2, vh * 0.36 + 220);
}
