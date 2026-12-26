// SOLMARA — 12 Districts · 36 Contracts · 18 Landmarks · 9 Tide-Bells.
// Ride, sail and glide across one connected world to relight the bells
// before the Dusk Tide. A complete open-world action adventure in Canvas 2D.
import { WORLD, DISTRICTS, LANDMARKS, BELLS, PEOPLE, CONTRACTS, ENEMY_TYPES, GLIDER_POSTS } from './config.js';
import { buildWorld, isWater, blockedBy } from './world.js';
import { drawTerrain, drawHouse, drawTree, drawLandmarkStructures, drawPerson, drawHorse, drawSkiff, drawEnemy, drawDistrictLabels, drawObjectiveBeacon } from './render.js';
import { drawHud, drawFullMap, drawJournal, drawMenu, drawPause, drawEndScreen } from './hud.js';
import { sfx, audioState } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let vw = 1280, vh = 720;
function resize() {
  vw = window.innerWidth; vh = window.innerHeight;
  canvas.width = vw; canvas.height = vh;
}
window.addEventListener('resize', resize);
resize();

const world = buildWorld();
const ZOOM = 0.85;
const SAVE_KEY = 'solmara-save-v1';

const G = {
  screen: 'menu', // menu | play | map | journal | pause | dead | won
  menuIndex: 0, pauseIndex: 0, effects: true,
  time: 0, dayT: 0.32, rain: 0, rainTimer: 40,
  player: { x: 780, y: 3060, hp: 100, maxHp: 100, stamina: 100, level: 1, xp: 0, gold: 25, heading: -Math.PI / 2, swing: 0, hurtCd: 0 },
  mode: 'foot', // foot | horse | skiff | glide
  horse: { x: 890, y: 3080 },
  skiff: { x: 700, y: 3280 },
  bells: 0, bossSpawned: false, bossDead: false,
  contract: null, contractsDone: 0, contractState: CONTRACTS.map(() => 'open'),
  pearls: 0, kills: 0,
  npcs: PEOPLE.map((p, i) => ({ ...p, homeX: p.x, homeY: p.y, phase: i * 1.7 })),
  enemies: [],
  particles: [], floaters: [],
  dialog: null, toast: '', toastT: 0,
  district: '', districtPopup: 0,
  cam: { x: 0, y: 0 }, shotCam: null, frozen: false,
};
const keys = {};

function spawnEnemies() {
  G.enemies = [];
  const spots = [
    ['crab', 640, 3160], ['crab', 980, 3140], ['crab', 2280, 2240], ['crab', 2620, 2140],
    ['wolf', 700, 1500], ['wolf', 900, 1900], ['wolf', 1500, 1700], ['wolf', 1800, 1400],
    ['bandit', 1420, 2760], ['bandit', 1900, 2380], ['bandit', 3500, 2960], ['bandit', 3680, 2760],
    ['wraith', 1500, 760], ['wraith', 2380, 920], ['wraith', 700, 520], ['wraith', 3980, 1020],
    ['golem', 3120, 1520], ['golem', 3340, 1320], ['bandit', 4360, 2980], ['wolf', 1620, 1760],
  ];
  for (const [type, x, y] of spots) {
    const t = ENEMY_TYPES[type];
    G.enemies.push({ type, name: t.name, x, y, homeX: x, homeY: y, hp: t.hp, maxHp: t.hp, speed: t.speed, dmg: t.dmg, xp: t.xp, color: t.color, r: t.r, atkCd: 0, flash: 0 });
  }
}
spawnEnemies();

function objective() {
  if (G.contract) return { x: G.contract.tx, y: G.contract.ty, kind: 'contract' };
  if (G.bells < 9) return { x: BELLS[G.bells].x, y: BELLS[G.bells].y, kind: 'bell' };
  if (!G.bossDead) return { x: 2380, y: 980, kind: 'boss' };
  return null;
}
function distTo(o) { return Math.round(Math.hypot(o.x - G.player.x, o.y - G.player.y) / 10); }

function toast(msg) { G.toast = msg; G.toastT = 3.4; statusEl.textContent = msg; }
function floater(x, y, text, color) { G.floaters.push({ x, y, text, color: color || '#ffd166', life: 1.4 }); }
function burst(x, y, color, n) {
  for (let i = 0; i < (n || 16); i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    G.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.7 + Math.random() * 0.5, color });
  }
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      player: G.player, mode: G.mode === 'glide' ? 'foot' : G.mode, horse: G.horse, skiff: G.skiff,
      bells: G.bells, bossDead: G.bossDead, contractsDone: G.contractsDone,
      contractState: G.contractState, pearls: G.pearls, kills: G.kills, dayT: G.dayT,
      pearlsTaken: world.pearls.map((p) => p.taken), chestsOpened: world.chests.map((c) => c.opened),
    }));
  } catch (e) { /* storage unavailable: play on without saving */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    Object.assign(G.player, s.player);
    G.mode = s.mode; G.horse = s.horse; G.skiff = s.skiff;
    G.bells = s.bells; G.bossDead = s.bossDead; G.contractsDone = s.contractsDone;
    G.contractState = s.contractState; G.pearls = s.pearls; G.kills = s.kills; G.dayT = s.dayT;
    s.pearlsTaken.forEach((v, i) => { world.pearls[i].taken = v; });
    s.chestsOpened.forEach((v, i) => { world.chests[i].opened = v; });
    if (G.bells >= 9 && !G.bossDead) spawnBoss();
    return true;
  } catch (e) { return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }

function spawnBoss() {
  if (G.bossSpawned) return;
  G.bossSpawned = true;
  const t = ENEMY_TYPES.warden;
  G.enemies.push({ type: 'warden', name: t.name, x: 2380, y: 980, homeX: 2380, homeY: 980, hp: t.hp, maxHp: t.hp, speed: t.speed, dmg: t.dmg, xp: t.xp, color: t.color, r: t.r, atkCd: 0, flash: 0 });
  toast('⚠ THE DUSK WARDEN waits below Castle Solmara!');
}

function gainXp(n) {
  G.player.xp += n;
  const need = G.player.level * 100;
  if (G.player.xp >= need) {
    G.player.xp -= need; G.player.level++;
    G.player.maxHp += 15; G.player.hp = G.player.maxHp;
    sfx.level(); toast('⭐ Level ' + G.player.level + '! Max HP up.');
    burst(G.player.x, G.player.y - 20, '#ffd166', 30);
  }
}

function nearestInteract() {
  const p = G.player;
  const near = (x, y, r) => Math.hypot(x - p.x, y - p.y) < r;
  if (G.mode === 'horse') return { action: 'dismount', prompt: 'E — dismount Biscuit' };
  if (G.mode === 'skiff') return { action: 'dock', prompt: 'E — step ashore' };
  if (G.mode === 'glide') return { action: 'land', prompt: 'E — land the glider' };
  if (G.bells < 9 && near(BELLS[G.bells].x, BELLS[G.bells].y, 120)) {
    return { action: 'bell', prompt: 'E — ring the ' + BELLS[G.bells].name + ' 🔔' };
  }
  if (near(G.horse.x, G.horse.y, 90)) return { action: 'horse', prompt: 'E — ride Biscuit the horse 🐴' };
  if (near(G.skiff.x, G.skiff.y, 110)) return { action: 'skiff', prompt: 'E — sail the skiff ⛵' };
  for (const g of GLIDER_POSTS) {
    if (near(g.x, g.y, 95)) return { action: 'glide', prompt: 'E — launch the glider from ' + g.name + ' 🪂' };
  }
  for (let i = 0; i < G.npcs.length; i++) {
    if (near(G.npcs[i].x, G.npcs[i].y, 120)) {
      const offer = CONTRACTS.findIndex((c, ci) => c.giver === i && G.contractState[ci] === 'open');
      if (!G.contract && offer >= 0) return { action: 'contract', npc: i, ci: offer, prompt: 'E — ' + G.npcs[i].name + ': contract "' + CONTRACTS[offer].title + '" (' + CONTRACTS[offer].reward + 'g)' };
      return { action: 'talk', npc: i, prompt: 'E — talk to ' + G.npcs[i].name };
    }
  }
  return null;
}

function interact() {
  if (G.dialog) { G.dialog = null; return; }
  const it = nearestInteract();
  if (!it) return;
  const p = G.player;
  if (it.action === 'horse') { G.mode = 'horse'; sfx.quest(); toast('🐴 Riding Biscuit — fast on roads and fields.'); }
  else if (it.action === 'dismount') { G.mode = 'foot'; G.horse.x = p.x + 46; G.horse.y = p.y + 10; }
  else if (it.action === 'skiff') { G.mode = 'skiff'; p.x = G.skiff.x; p.y = G.skiff.y; sfx.splash(); toast('⛵ Sailing — deep blue water only.'); }
  else if (it.action === 'dock') {
    // Step to the nearest shore point.
    for (let r = 40; r < 260; r += 20) {
      let done = false;
      for (let a = 0; a < Math.PI * 2; a += 0.4) {
        const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (!isWater(x, y)) { G.skiff.x = p.x; G.skiff.y = p.y; p.x = x; p.y = y; G.mode = 'foot'; done = true; break; }
      }
      if (done) break;
    }
    if (G.mode === 'skiff') toast('No shore in reach — sail closer to land.');
  }
  else if (it.action === 'glide') { G.mode = 'glide'; p.stamina = 100; sfx.glide(); toast('🪂 Gliding! Stamina drains — land before it runs out.'); }
  else if (it.action === 'land') {
    if (isWater(p.x, p.y)) { toast('Cannot land on water!'); return; }
    G.mode = 'foot';
  }
  else if (it.action === 'bell') {
    G.bells++;
    sfx.bell(); burst(BELLS[G.bells - 1].x, BELLS[G.bells - 1].y - 90, '#ffd166', 46);
    gainXp(60);
    if (G.bells >= 9) { toast('🔔 All nine bells ring! Face THE DUSK WARDEN below the castle!'); spawnBoss(); }
    else toast('🔔 ' + BELLS[G.bells - 1].name + ' rings! (' + G.bells + '/9) Next: ' + BELLS[G.bells].name + '.');
    saveGame();
  }
  else if (it.action === 'contract') {
    const c = CONTRACTS[it.ci];
    G.contract = { ...c, ci: it.ci, progress: c.type === 'collect' ? 0 : 0 };
    G.contractState[it.ci] = 'active';
    sfx.quest();
    toast('📜 Contract accepted: ' + c.title + ' — follow the golden route.');
    G.dialog = { name: G.npcs[it.npc].name, role: G.npcs[it.npc].role, line: contractBrief(c) };
  }
  else if (it.action === 'talk') {
    const n = G.npcs[it.npc];
    G.dialog = { name: n.name, role: n.role, line: n.line };
    sfx.talk();
  }
}

function contractBrief(c) {
  if (c.type === 'deliver') return 'Take this to the marked place, follow the golden route on your map. ' + c.reward + ' gold when you arrive.';
  if (c.type === 'collect') return 'Gather ' + c.need + ' tide pearls anywhere in Solmara, then the reward is yours: ' + c.reward + ' gold.';
  return 'Drive off ' + c.need + ' foes near the marked place. ' + c.reward + ' gold, and my thanks.';
}

function completeContract() {
  const c = G.contract;
  G.contractState[c.ci] = 'done';
  G.contractsDone++;
  G.player.gold += c.reward;
  gainXp(35);
  sfx.coin();
  toast('✅ Contract done: ' + c.title + '  +' + c.reward + ' gold (' + G.contractsDone + '/36)');
  floater(G.player.x, G.player.y - 70, '+' + c.reward + ' gold', '#ffd166');
  G.contract = null;
  saveGame();
}

function attack() {
  const p = G.player;
  if (p.swing > 0 || G.mode === 'skiff' || G.mode === 'glide') return;
  p.swing = 0.28;
  sfx.swing();
  const reach = G.mode === 'horse' ? 105 : 88;
  for (const e of G.enemies) {
    if (e.hp <= 0) continue;
    if (Math.hypot(e.x - p.x, e.y - p.y) < reach + e.r) {
      const dmg = 22 + G.player.level * 4 + Math.round(Math.random() * 10);
      e.hp -= dmg; e.flash = 0.18;
      floater(e.x, e.y - e.r - 46, '-' + dmg, '#fff');
      burst(e.x, e.y - 10, '#e74c3c', 8);
      sfx.hit();
      const a = Math.atan2(e.y - p.y, e.x - p.x);
      e.x += Math.cos(a) * 26; e.y += Math.sin(a) * 26;
      if (e.hp <= 0) killEnemy(e);
    }
  }
}

function killEnemy(e) {
  G.kills++;
  gainXp(e.xp);
  const gold = 6 + Math.round(Math.random() * 14);
  G.player.gold += gold;
  floater(e.x, e.y - 60, '+' + gold + ' gold', '#ffd166');
  burst(e.x, e.y - 14, e.color, 26);
  if (G.contract && G.contract.type === 'defeat' && Math.hypot(e.x - G.contract.tx, e.y - G.contract.ty) < 620) {
    G.contract.progress++;
    toast('📜 ' + G.contract.title + ': ' + G.contract.progress + ' / ' + G.contract.need);
    if (G.contract.progress >= G.contract.need) completeContract();
  }
  if (e.type === 'warden') {
    G.bossDead = true;
    sfx.win();
    G.screen = 'won';
    saveGame();
  }
  // Respawn ordinary foes at home after a while so contracts stay possible.
  if (e.type !== 'warden') setTimeout(() => { e.hp = e.maxHp; e.x = e.homeX; e.y = e.homeY; }, 45000);
}

function hurtPlayer(dmg) {
  const p = G.player;
  if (p.hurtCd > 0 || G.mode === 'glide') return;
  p.hurtCd = 0.7;
  p.hp -= dmg;
  sfx.hurt();
  floater(p.x, p.y - 66, '-' + dmg + ' HP', '#ff8fab');
  if (p.hp <= 0) {
    p.hp = 0;
    sfx.death();
    G.screen = 'dead';
  }
}

function update(dt) {
  G.time += dt;
  if (!G.frozen && G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0) G.toast = ''; }
  if (!G.frozen && G.districtPopup > 0) G.districtPopup -= dt * 0.5;
  // Day cycle + weather
  G.dayT = (G.dayT + dt / 240) % 1;
  G.rainTimer -= dt;
  if (G.rainTimer <= 0) { G.rain = G.rain > 0 ? 0 : 1; G.rainTimer = 35 + Math.random() * 50; }
  const p = G.player;
  if (p.swing > 0) p.swing -= dt;
  if (p.hurtCd > 0) p.hurtCd -= dt;

  // Movement
  let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
  let dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
  const moving = dx !== 0 || dy !== 0;
  if (moving) {
    const len = Math.hypot(dx, dy); dx /= len; dy /= len;
    p.heading = Math.atan2(dy, dx);
    let speed = 235;
    if (G.mode === 'horse') speed = 430;
    else if (G.mode === 'skiff') speed = 330;
    else if (G.mode === 'glide') speed = 520;
    else if ((keys.shift) && p.stamina > 1) { speed = 360; p.stamina = Math.max(0, p.stamina - dt * 26); }
    const nx = Math.max(50, Math.min(WORLD.w - 50, p.x + dx * speed * dt));
    const ny = Math.max(50, Math.min(WORLD.h - 50, p.y + dy * speed * dt));
    const tryMove = (x, y) => {
      if (G.mode === 'skiff') return isWater(x, y);
      if (G.mode === 'glide') return true;
      if (isWater(x, y)) return false;
      return !blockedBy(world, x, y, 16);
    };
    if (tryMove(nx, ny)) { p.x = nx; p.y = ny; }
    else if (tryMove(nx, p.y)) p.x = nx;
    else if (tryMove(p.x, ny)) p.y = ny;
    if (G.mode === 'horse') { G.horse.x = p.x; G.horse.y = p.y; }
    if (G.mode === 'skiff') { G.skiff.x = p.x; G.skiff.y = p.y; }
  }
  if (G.mode === 'glide') {
    p.stamina -= dt * 11;
    if (p.stamina <= 0) {
      p.stamina = 0;
      if (isWater(p.x, p.y)) { p.x = G.skiff.x; p.y = G.skiff.y; G.mode = 'skiff'; toast('Splashed down beside your skiff!'); sfx.splash(); }
      else { G.mode = 'foot'; toast('Glider folded — safely down.'); }
    }
  } else if (!keys.shift) p.stamina = Math.min(100, p.stamina + dt * 18);

  // NPCs amble around home
  for (const n of G.npcs) {
    if (G.frozen) break;
    n.x = n.homeX + Math.sin(G.time * 0.24 + n.phase) * 52;
    n.y = n.homeY + Math.cos(G.time * 0.19 + n.phase) * 34;
  }
  // Enemies chase / return
  for (const e of G.enemies) {
    if (G.frozen) break;
    if (e.hp <= 0) continue;
    if (e.flash > 0) e.flash -= dt;
    if (e.atkCd > 0) e.atkCd -= dt;
    const d = Math.hypot(p.x - e.x, p.y - e.y);
    const aggro = e.type === 'warden' ? 720 : 330;
    if (d < aggro && G.mode !== 'glide') {
      if (d > e.r + 30) {
        const a = Math.atan2(p.y - e.y, p.x - e.x);
        const nx = e.x + Math.cos(a) * e.speed * dt, ny = e.y + Math.sin(a) * e.speed * dt;
        if (!isWater(nx, ny) || e.type === 'crab') { e.x = nx; e.y = ny; }
      } else if (e.atkCd <= 0) {
        e.atkCd = 1.05;
        hurtPlayer(e.dmg);
      }
    } else if (Math.hypot(e.homeX - e.x, e.homeY - e.y) > 30) {
      const a = Math.atan2(e.homeY - e.y, e.homeX - e.x);
      e.x += Math.cos(a) * e.speed * 0.5 * dt;
      e.y += Math.sin(a) * e.speed * 0.5 * dt;
    }
  }
  // Pearls + chests
  for (const pearl of world.pearls) {
    if (!pearl.taken && Math.hypot(pearl.x - p.x, pearl.y - p.y) < 42) {
      pearl.taken = true; G.pearls++;
      sfx.coin(); floater(pearl.x, pearl.y - 34, '◍ pearl ' + G.pearls + '/60', '#bfe3f2');
      if (G.contract && G.contract.type === 'collect') {
        G.contract.progress++;
        toast('📜 ' + G.contract.title + ': ' + G.contract.progress + ' / ' + G.contract.need + ' pearls');
        if (G.contract.progress >= G.contract.need) completeContract();
      }
    }
  }
  for (const chest of world.chests) {
    if (!chest.opened && Math.hypot(chest.x - p.x, chest.y - p.y) < 52) {
      chest.opened = true; p.gold += chest.gold;
      sfx.coin(); toast('🎁 Chest opened: +' + chest.gold + ' gold!');
      burst(chest.x, chest.y - 16, '#ffd166', 22);
    }
  }
  // Contract delivery arrival
  if (G.contract && G.contract.type === 'deliver' && Math.hypot(G.contract.tx - p.x, G.contract.ty - p.y) < 110) {
    completeContract();
  }
  // District popup
  let nearest = null, nd = 1e9;
  for (const d of DISTRICTS) {
    const dd = Math.hypot(d.x - p.x, d.y - p.y);
    if (dd < nd) { nd = dd; nearest = d; }
  }
  if (nearest && nd < 460 && G.district !== nearest.name) {
    G.district = nearest.name; G.districtPopup = 2.6;
  }
  // Particles / floaters
  G.particles = G.particles.filter((q) => (q.life -= dt) > 0);
  for (const q of G.particles) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 190 * dt; }
  G.floaters = G.floaters.filter((f) => (f.life -= dt) > 0);
  for (const f of G.floaters) f.y -= dt * 42;
  // Camera (zoomed out a touch so the world reads dense and complete)
  const viewW = vw / ZOOM, viewH = vh / ZOOM;
  if (G.shotCam) { G.cam.x = G.shotCam.x; G.cam.y = G.shotCam.y; }
  else {
    G.cam.x = Math.max(0, Math.min(WORLD.w - viewW, p.x - viewW / 2));
    G.cam.y = Math.max(0, Math.min(WORLD.h - viewH, p.y - viewH / 2));
  }
}

function nightFactor() {
  // dayT 0.25 = morning, 0.5 = noon, 0.75 = dusk, 0/1 = midnight
  const sun = Math.sin((G.dayT - 0.25) * Math.PI * 2);
  return Math.max(0, Math.min(0.62, 0.34 - sun * 0.5));
}
function clockLabel() {
  const hours = Math.floor(G.dayT * 24), mins = Math.floor((G.dayT * 24 - hours) * 60);
  const phase = G.dayT < 0.27 ? '☾ Night' : G.dayT < 0.42 ? '✦ Morning' : G.dayT < 0.62 ? '✦ Day' : G.dayT < 0.78 ? '✦ Dusk' : '☾ Night';
  return phase + ' ' + String(hours).padStart(2, '0') + ':' + String(mins).padStart(2, '0') + (G.rain ? ' · rain' : '');
}

function questHud() {
  const o = objective();
  if (G.contract) {
    const c = G.contract;
    const prog = c.type === 'deliver' ? 'deliver to the marker' : c.progress + ' / ' + c.need + (c.type === 'collect' ? ' pearls' : ' defeated');
    return {
      kicker: '📜 CONTRACT ' + (G.contractsDone + 1) + ' OF 36 · ' + c.reward + ' GOLD',
      title: c.title + ' — ' + prog,
      sub: '12 districts · 18 landmarks · follow the golden route · ' + distTo(o) + 'm',
    };
  }
  if (G.bells < 9) {
    return {
      kicker: '🔔 TIDE-BELL ' + (G.bells + 1) + ' OF 9 · MAIN QUEST',
      title: 'Ring the ' + BELLS[G.bells].name + ' at ' + BELLS[G.bells].place,
      sub: '12 districts · 36 contracts · 18 landmarks · route ' + distTo(o) + 'm',
    };
  }
  if (!G.bossDead) {
    return {
      kicker: '⚔ FINAL BOSS · ALL 9 BELLS RINGING',
      title: 'Defeat THE DUSK WARDEN below Castle Solmara',
      sub: '12 districts · 36 contracts · 18 landmarks · route ' + distTo(o) + 'm',
    };
  }
  return {
    kicker: '☀ SOLMARA IS SAVED',
    title: 'Free-roam: finish all 36 contracts, find 60 pearls',
    sub: '12 districts · 18 landmarks · 9 bells ringing',
  };
}

function drawWorld() {
  const cam = G.cam, t = G.time;
  const viewW = vw / ZOOM, viewH = vh / ZOOM;
  const night = nightFactor() > 0.22;
  ctx.save();
  ctx.scale(ZOOM, ZOOM);
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, cam, viewW, viewH, t);
  const inView = (x, y, m) => x > cam.x - m && x < cam.x + viewW + m && y > cam.y - m && y < cam.y + viewH + m;
  // Docks into the harbour sea
  ctx.fillStyle = '#8a6a42';
  for (const dx of [520, 700, 880, 1060]) {
    for (let i = 0; i < 6; i++) ctx.fillRect(dx - 20, 3150 + i * 30, 40, 24);
  }
  for (const b of world.boats) if (inView(b.x, b.y, 160)) drawSkiff(ctx, b.x, b.y, t, false);
  for (const s of world.stalls) {
    if (!inView(s.x, s.y, 120)) continue;
    ctx.fillStyle = 'rgba(20,30,20,0.28)';
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 26, 44, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a87444'; ctx.fillRect(s.x - 38, s.y - 6, 76, 32);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#fdf6e0' : s.color;
      ctx.fillRect(s.x - 46 + i * 19, s.y - 40, 19, 30);
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(s.x - 20, s.y + 8, 7, 0, 7); ctx.arc(s.x, s.y + 10, 7, 0, 7); ctx.arc(s.x + 20, s.y + 8, 7, 0, 7); ctx.fill();
  }
  for (const pr of world.props) {
    if (!inView(pr.x, pr.y, 80)) continue;
    if (pr.kind === 'crate') {
      ctx.fillStyle = '#b08348'; ctx.fillRect(pr.x - 14, pr.y - 14, 28, 28);
      ctx.strokeStyle = '#7a5a2e'; ctx.lineWidth = 3; ctx.strokeRect(pr.x - 14, pr.y - 14, 28, 28);
      ctx.beginPath(); ctx.moveTo(pr.x - 14, pr.y - 14); ctx.lineTo(pr.x + 14, pr.y + 14); ctx.stroke();
    } else {
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 13, 16, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a3c20'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 13, 16, 0, 0, 7); ctx.stroke();
    }
  }
  const sorted = [
    ...world.houses.filter((h) => inView(h.x, h.y, 220)).map((h) => ({ y: h.y + h.h / 2, draw: () => drawHouse(ctx, h, night) })),
    ...world.trees.filter((tr) => inView(tr.x, tr.y, 140)).map((tr) => ({ y: tr.y + 14, draw: () => drawTree(ctx, tr, t) })),
    ...world.rocks.filter((r) => inView(r.x, r.y, 120)).map((r) => ({
      y: r.y + 12,
      draw: () => {
        if (r.crystal) {
          ctx.fillStyle = '#b388ff';
          ctx.beginPath(); ctx.moveTo(r.x - 16 * r.s, r.y + 12); ctx.lineTo(r.x, r.y - 44 * r.s); ctx.lineTo(r.x + 16 * r.s, r.y + 12); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath(); ctx.moveTo(r.x, r.y - 44 * r.s); ctx.lineTo(r.x + 16 * r.s, r.y + 12); ctx.lineTo(r.x, r.y + 12); ctx.closePath(); ctx.fill();
        } else {
          ctx.fillStyle = '#8d8578';
          ctx.beginPath(); ctx.ellipse(r.x, r.y, 24 * r.s, 17 * r.s, 0, 0, 7); ctx.fill();
          ctx.fillStyle = '#a89e8c';
          ctx.beginPath(); ctx.ellipse(r.x - 6 * r.s, r.y - 7 * r.s, 14 * r.s, 9 * r.s, 0, 0, 7); ctx.fill();
        }
      },
    })),
  ].sort((a, b) => a.y - b.y);
  for (const item of sorted) item.draw();
  drawLandmarkStructures(ctx, t, night, G.bells);
  // Lamps
  for (const l of world.lamps) {
    if (!inView(l.x, l.y, 90)) continue;
    ctx.fillStyle = '#3a3a4a'; ctx.fillRect(l.x - 3, l.y - 44, 6, 48);
    ctx.fillStyle = night ? '#ffd166' : '#e8e0cc';
    ctx.beginPath(); ctx.arc(l.x, l.y - 52, 9, 0, 7); ctx.fill();
    if (night && G.effects) {
      const g = ctx.createRadialGradient(l.x, l.y - 52, 4, l.x, l.y - 52, 90);
      g.addColorStop(0, 'rgba(255,209,102,0.4)'); g.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y - 52, 90, 0, 7); ctx.fill();
    }
  }
  // Pearls + chests
  for (const pearl of world.pearls) {
    if (pearl.taken || !inView(pearl.x, pearl.y, 70)) continue;
    const bobY = Math.sin(t * 3 + pearl.x) * 4;
    ctx.fillStyle = 'rgba(191,227,242,0.45)';
    ctx.beginPath(); ctx.arc(pearl.x, pearl.y - 12 + bobY, 17, 0, 7); ctx.fill();
    ctx.fillStyle = '#eaf7ff'; ctx.beginPath(); ctx.arc(pearl.x, pearl.y - 12 + bobY, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fd4ff'; ctx.beginPath(); ctx.arc(pearl.x - 3, pearl.y - 16 + bobY, 3.4, 0, 7); ctx.fill();
  }
  for (const chest of world.chests) {
    if (!inView(chest.x, chest.y, 90)) continue;
    ctx.fillStyle = chest.opened ? '#7a6a55' : '#8a5a34';
    ctx.fillRect(chest.x - 24, chest.y - 16, 48, 30);
    ctx.fillStyle = chest.opened ? '#5a4c3c' : '#a87444';
    ctx.fillRect(chest.x - 24, chest.y - (chest.opened ? 34 : 28), 48, 14);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(chest.x - 6, chest.y - 12, 12, 14);
  }
  // Route dots to objective
  const o = objective();
  if (o) {
    ctx.fillStyle = 'rgba(255,209,102,0.95)';
    const steps = Math.floor(Math.hypot(o.x - G.player.x, o.y - G.player.y) / 64);
    for (let i = 1; i < Math.min(steps, 26); i++) {
      const x = G.player.x + (o.x - G.player.x) * (i / Math.max(steps, 1));
      const y = G.player.y + (o.y - G.player.y) * (i / Math.max(steps, 1));
      if (!inView(x, y, 40)) continue;
      ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 7); ctx.fill();
    }
    if (inView(o.x, o.y, 300)) drawObjectiveBeacon(ctx, o.x, o.y, t);
  }
  // Vehicles + people + enemies + player (y-sorted-ish)
  if (G.mode !== 'horse') drawHorse(ctx, G.horse.x, G.horse.y, t, false, false);
  if (G.mode !== 'skiff') drawSkiff(ctx, G.skiff.x, G.skiff.y, t, false);
  for (const n of G.npcs) {
    if (!inView(n.x, n.y, 160)) continue;
    drawPerson(ctx, n.x, n.y, n.color, n.name, t, {});
    // Contract giver marker
    const idx = PEOPLE.findIndex((pp) => pp.name === n.name);
    if (CONTRACTS.some((c, ci) => c.giver === idx && G.contractState[ci] === 'open')) {
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('!', n.x, n.y - 92 + Math.sin(t * 4) * 4);
    }
  }
  for (const e of G.enemies) {
    if (e.hp <= 0 || !inView(e.x, e.y, 220)) continue;
    drawEnemy(ctx, e, t);
    if (e.flash > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(e.x, e.y - 14, e.r + 8, 0, 7); ctx.fill();
    }
  }
  const p = G.player;
  const moving = keys.w || keys.a || keys.s || keys.d || keys.arrowup || keys.arrowdown || keys.arrowleft || keys.arrowright;
  if (G.mode === 'horse') drawHorse(ctx, p.x, p.y, t, moving, true);
  else if (G.mode === 'skiff') drawSkiff(ctx, p.x, p.y, t, true);
  else if (G.mode === 'glide') {
    ctx.fillStyle = 'rgba(20,30,20,0.3)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 46, 30, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.moveTo(p.x - 78, p.y - 66); ctx.lineTo(p.x + 78, p.y - 66); ctx.lineTo(p.x, p.y - 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(p.x - 78, p.y - 66); ctx.lineTo(p.x, p.y - 66); ctx.lineTo(p.x, p.y - 30); ctx.closePath(); ctx.fill();
    drawPerson(ctx, p.x, p.y - 6, '#1f6f8b', 'YOU', t, { hat: '#e8b04b' });
  } else {
    if (p.hurtCd > 0.45) {
      ctx.strokeStyle = 'rgba(255,80,80,0.8)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(p.x, p.y - 16, 34, 0, 7); ctx.stroke();
    }
    drawPerson(ctx, p.x, p.y, '#1f6f8b', 'YOU', t, { hat: '#e8b04b', sword: true, moving, swing: p.swing > 0 ? 1 - p.swing / 0.28 : 0 });
  }
  for (const q of G.particles) {
    ctx.globalAlpha = Math.max(0, q.life);
    ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, 4.4, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  for (const f of G.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.fillStyle = 'rgba(26,22,16,0.75)';
    const w = ctx.measureText(f.text).width + 16;
    ctx.beginPath(); ctx.roundRect(f.x - w / 2, f.y - 15, w, 27, 9); ctx.fill();
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  drawDistrictLabels(ctx, cam, viewW, viewH, p);
  ctx.restore();
  // Day / dusk / night tint + rain
  const nf = nightFactor();
  if (nf > 0.02) {
    ctx.fillStyle = 'rgba(18,24,58,' + nf.toFixed(3) + ')';
    ctx.fillRect(0, 0, vw, vh);
    const dusk = Math.max(0, 1 - Math.abs(G.dayT - 0.72) * 9);
    if (dusk > 0) { ctx.fillStyle = 'rgba(255,130,60,' + (dusk * 0.16).toFixed(3) + ')'; ctx.fillRect(0, 0, vw, vh); }
  }
  if (G.rain && G.effects) {
    ctx.strokeStyle = 'rgba(180,220,255,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (i * 137 + t * 420) % vw, y = (i * 211 + t * 760) % vh;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  }
}

function hudState() {
  const p = G.player, o = objective(), q = questHud();
  const it = G.screen === 'play' ? nearestInteract() : null;
  return {
    level: p.level, hp: p.hp, maxHp: p.maxHp, stamina: p.stamina,
    xpFrac: p.xp / (p.level * 100), gold: p.gold, pearls: G.pearls, bells: G.bells,
    modeLabel: { foot: 'on foot', horse: 'riding Biscuit', skiff: 'sailing', glide: 'gliding' }[G.mode],
    questKicker: q.kicker, questTitle: q.title, questSub: q.sub,
    headingDeg: (p.heading * 180 / Math.PI + 90 + 360) % 360,
    headingRad: p.heading,
    objective: o,
    objectiveBearing: o ? (Math.atan2(o.y - p.y, o.x - p.x) * 180 / Math.PI + 90 + 360) % 360 : 0,
    player: p, clockLabel: clockLabel(),
    districtName: G.district, districtPopup: G.districtPopup,
    toast: G.toast, dialog: G.dialog, prompt: G.dialog ? null : (it ? it.prompt : null),
  };
}

function draw() {
  ctx.clearRect(0, 0, vw, vh);
  drawWorld();
  if (G.screen === 'menu') {
    drawMenu(ctx, vw, vh, { hasSave: hasSave(), menuIndex: G.menuIndex });
    return;
  }
  drawHud(ctx, vw, vh, hudState());
  if (G.screen === 'map') {
    const o = objective();
    drawFullMap(ctx, vw, vh, {
      player: G.player, objective: o,
      mapSub: o ? 'Golden route to your objective · ' + distTo(o) + 'm · M or Esc to close' : 'M or Esc to close',
    });
  } else if (G.screen === 'journal') {
    drawJournal(ctx, vw, vh, {
      bellLines: BELLS.map((b, i) => (i < G.bells ? '🔔 ' : i === G.bells ? '➤ ' : '○ ') + (i + 1) + '. ' + b.name + ' — ' + b.place),
      contractsDone: G.contractsDone,
      contractLine: G.contract ? 'Active: ' + G.contract.title + ' (' + G.contract.reward + ' gold). ' + contractBrief(G.contract) : 'No active contract. Talk to people marked ! — 36 contracts across 12 districts.',
      inventoryLines: [
        '🪙 Gold: ' + G.player.gold,
        '◍ Tide pearls: ' + G.pearls + ' / 60',
        '🔔 Bells rung: ' + G.bells + ' / 9',
        '⚔ Foes defeated: ' + G.kills,
        '🐴 Biscuit the horse · ⛵ skiff · 🪂 glider posts ×4',
      ],
    });
  } else if (G.screen === 'pause') {
    drawPause(ctx, vw, vh, { pauseIndex: G.pauseIndex, muted: audioState.muted, volume: audioState.volume, effects: G.effects });
  } else if (G.screen === 'dead') {
    drawEndScreen(ctx, vw, vh, {
      won: false,
      endLine: 'The tide carries you back to Tidehaven. The bells you rang still ring — get up and finish the song.',
      endStats: '🔔 ' + G.bells + '/9 bells · 📜 ' + G.contractsDone + '/36 contracts · 🪙 ' + G.player.gold + ' gold · Lv ' + G.player.level,
    });
  } else if (G.screen === 'won') {
    drawEndScreen(ctx, vw, vh, {
      won: true,
      endLine: 'Nine bells sing over twelve districts and the Dusk Warden dissolves into harbour mist. Solmara is saved — by you, on foot, horseback, sail and wing.',
      endStats: '🔔 9/9 bells · 📜 ' + G.contractsDone + '/36 contracts · ◍ ' + G.pearls + '/60 pearls · 🪙 ' + G.player.gold + ' gold · Lv ' + G.player.level,
    });
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (G.screen === 'play') update(dt);
  else {
    G.time += dt;
    if (G.shotCam) { G.cam.x = G.shotCam.x; G.cam.y = G.shotCam.y; }
    else {
      G.cam.x = Math.max(0, Math.min(WORLD.w - vw / ZOOM, G.player.x - vw / ZOOM / 2));
      G.cam.y = Math.max(0, Math.min(WORLD.h - vh / ZOOM, G.player.y - vh / ZOOM / 2));
    }
  }
  draw();
  requestAnimationFrame(frame);
}

function startNew() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  G.screen = 'play';
  toast('🔔 Ring the Bell of First Light at the Harbour Bell Tower!');
  statusEl.textContent = 'Solmara: ring the nine tide-bells.';
}

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  keys[k] = true;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (G.screen === 'menu') {
    const count = hasSave() ? 2 : 1;
    if (k === 'arrowup' || k === 'w') G.menuIndex = (G.menuIndex + count - 1) % count;
    if (k === 'arrowdown' || k === 's') G.menuIndex = (G.menuIndex + 1) % count;
    if (k === 'enter' || k === ' ') {
      if (hasSave() && G.menuIndex === 0) { loadGame(); G.screen = 'play'; toast('Welcome back to Solmara!'); }
      else startNew();
    }
    return;
  }
  if (G.screen === 'dead' && k === 'enter') {
    G.player.hp = G.player.maxHp; G.player.x = 780; G.player.y = 3060; G.mode = 'foot';
    G.screen = 'play'; toast('You wake at Tidehaven Harbour.');
    return;
  }
  if (G.screen === 'won' && k === 'enter') { G.screen = 'play'; return; }
  if (k === 'm') { G.screen = G.screen === 'map' ? 'play' : 'map'; return; }
  if (k === 'l') { G.screen = G.screen === 'journal' ? 'play' : 'journal'; return; }
  if (k === 'p' || (k === 'escape' && G.screen !== 'pause')) {
    G.screen = G.screen === 'pause' ? 'play' : (G.screen === 'play' ? 'pause' : 'play');
    return;
  }
  if (G.screen === 'pause') {
    if (k === 'arrowup' || k === 'w') G.pauseIndex = (G.pauseIndex + 4) % 5;
    if (k === 'arrowdown' || k === 's') G.pauseIndex = (G.pauseIndex + 1) % 5;
    if (k === 'arrowleft' || k === 'arrowright') {
      const dir = k === 'arrowright' ? 1 : -1;
      if (G.pauseIndex === 0) audioState.muted = !audioState.muted;
      if (G.pauseIndex === 1) audioState.volume = Math.max(0, Math.min(1, audioState.volume + dir * 0.1));
      if (G.pauseIndex === 2) G.effects = !G.effects;
    }
    if (k === 'enter') {
      if (G.pauseIndex === 3) { saveGame(); G.screen = 'play'; toast('💾 Saved.'); }
      if (G.pauseIndex === 4) { saveGame(); G.screen = 'menu'; }
    }
    return;
  }
  if (G.screen !== 'play') return;
  if (k === 'e') interact();
  if (k === ' ' || k === 'j') attack();
});
window.addEventListener('keyup', (ev) => { keys[ev.key.toLowerCase()] = false; });
canvas.addEventListener('mousedown', (ev) => {
  if (G.screen === 'menu') {
    const count = hasSave() ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const by = vh * 0.56 + i * 76;
      if (Math.abs(ev.clientX - vw / 2) < 170 && ev.clientY > by && ev.clientY < by + 58) {
        G.menuIndex = i;
        if (hasSave() && i === 0) { loadGame(); G.screen = 'play'; }
        else startNew();
      }
    }
    return;
  }
  if (G.screen === 'play') attack();
});

// Screenshot staging: ?shot=cover|sail|boss|map renders the real game in a
// representative state (same code paths as play, no mockups).
function stageShot(name) {
  G.screen = 'play';
  G.rain = 0; G.rainTimer = 999;
  G.frozen = true;
  if (name === 'cover') {
    G.dayT = 0.64; // golden afternoon light
    G.bells = 2; G.contractsDone = 5; G.pearls = 14;
    Object.assign(G.player, { x: 800, y: 3010, hp: 92, maxHp: 115, stamina: 84, level: 4, xp: 160, gold: 386, heading: -0.6 });
    G.mode = 'foot';
    G.horse.x = 636; G.horse.y = 3026;
    G.skiff.x = 1010; G.skiff.y = 3290;
    G.npcs[0].x = 892; G.npcs[0].y = 3074; // Mara by the bell tower road
    G.npcs[1].x = 556; G.npcs[1].y = 3136; // Old Tobin at the dock
    G.npcs[2].x = 1430; G.npcs[2].y = 2910; // Sef down the market road
    G.npcs[3].x = 982; G.npcs[3].y = 3046; // Wren by the stalls
    G.district = 'Tidehaven Harbour'; G.districtPopup = 2.4;
    G.shotCam = { x: 120, y: 2500 };
  } else if (name === 'sail') {
    G.dayT = 0.6;
    G.bells = 5; G.contractsDone = 11; G.pearls = 23;
    Object.assign(G.player, { x: 4240, y: 3240, hp: 108, maxHp: 130, stamina: 100, level: 6, xp: 220, gold: 642, heading: -0.5 });
    G.mode = 'skiff'; G.skiff.x = 4240; G.skiff.y = 3240;
    G.horse.x = 4300; G.horse.y = 2920;
    G.district = 'Gullspire Lighthouse'; G.districtPopup = 2.4;
    G.shotCam = { x: 3260, y: 2470 };
  } else if (name === 'boss') {
    G.dayT = 0.72;
    G.bells = 9; G.contractsDone = 21; G.pearls = 38;
    Object.assign(G.player, { x: 2380, y: 1140, hp: 124, maxHp: 160, stamina: 76, level: 9, xp: 300, gold: 1180, heading: -Math.PI / 2 });
    G.mode = 'foot';
    G.horse.x = 2152; G.horse.y = 1072;
    spawnBoss();
    const boss = G.enemies.find((e) => e.type === 'warden');
    if (boss) { boss.x = 2380; boss.y = 972; boss.hp = 430; }
    G.toast = ''; G.toastT = 0;
    G.district = 'Castle Solmara'; G.districtPopup = 2.4;
    G.shotCam = { x: 1300, y: 560 };
  } else if (name === 'map') {
    G.dayT = 0.5;
    G.bells = 3; G.contractsDone = 8; G.pearls = 19;
    Object.assign(G.player, { x: 1900, y: 2320, hp: 100, maxHp: 115, level: 5, gold: 512, heading: -Math.PI / 2 });
    G.screen = 'map';
  }
  if (G.shotCam) { G.cam.x = G.shotCam.x; G.cam.y = G.shotCam.y; }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
window.__solmara = { G, objective, interact, attack, stageShot, CONTRACTS, BELLS, DISTRICTS, LANDMARKS };
requestAnimationFrame(frame);
