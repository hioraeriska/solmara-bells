// SOLMARA — world data: districts, landmarks, tide-bells, people, contracts.
// Every number in the title is a real, playable thing defined in this file.

export const WORLD = { w: 4800, h: 3600 };

export const DISTRICTS = [
  { id: 'tidehaven', name: 'Tidehaven Harbour', x: 780, y: 2980, kind: 'harbour', color: '#e8b04b' },
  { id: 'market', name: 'Lantern Market', x: 1420, y: 2620, kind: 'market', color: '#e2703a' },
  { id: 'pinewood', name: 'Pinewood Village', x: 760, y: 1780, kind: 'village', color: '#4e9a51' },
  { id: 'mirrorlake', name: 'Mirrorlake Shore', x: 2380, y: 1960, kind: 'lake', color: '#3a9ad9' },
  { id: 'goldunes', name: 'Goldune Caravanserai', x: 3560, y: 2860, kind: 'dunes', color: '#d9a441' },
  { id: 'castle', name: 'Castle Solmara', x: 2380, y: 760, kind: 'castle', color: '#9b7ede' },
  { id: 'emberpeak', name: 'Emberpeak Volcano', x: 3980, y: 820, kind: 'volcano', color: '#d94f30' },
  { id: 'lighthouse', name: 'Gullspire Lighthouse', x: 4360, y: 2820, kind: 'lighthouse', color: '#f2e3c6' },
  { id: 'shrine', name: 'Shrine of the Ninth Wave', x: 1500, y: 900, kind: 'shrine', color: '#7fd4c1' },
  { id: 'windmill', name: 'Wheatwind Farm', x: 1620, y: 1560, kind: 'farm', color: '#c9d64f' },
  { id: 'crystal', name: 'Crystal Cave Mouth', x: 3220, y: 1420, kind: 'cave', color: '#b388ff' },
  { id: 'frostfall', name: 'Frostfall Hamlet', x: 700, y: 640, kind: 'snow', color: '#cfe8f5' },
];

export const LANDMARKS = [
  { id: 'bell-tower', name: 'Harbour Bell Tower', x: 900, y: 2820, icon: 'bell' },
  { id: 'fishmarket', name: 'Fishmarket Row', x: 640, y: 3120, icon: 'stall' },
  { id: 'grand-bazaar', name: 'Grand Bazaar', x: 1420, y: 2560, icon: 'stall' },
  { id: 'old-pine', name: 'The Old Pine', x: 700, y: 1660, icon: 'tree' },
  { id: 'mirror-pier', name: 'Mirrorlake Pier', x: 2240, y: 2080, icon: 'pier' },
  { id: 'sunken-arch', name: 'Sunken Arch', x: 2620, y: 1820, icon: 'arch' },
  { id: 'oasis', name: 'Goldune Oasis', x: 3420, y: 2720, icon: 'oasis' },
  { id: 'dune-watch', name: 'Dune Watchtower', x: 3760, y: 2980, icon: 'tower' },
  { id: 'keep', name: 'Solmara Keep', x: 2380, y: 700, icon: 'castle' },
  { id: 'royal-gardens', name: 'Royal Gardens', x: 2180, y: 920, icon: 'garden' },
  { id: 'lava-falls', name: 'Lava Falls', x: 4100, y: 980, icon: 'lava' },
  { id: 'gullspire', name: 'Gullspire Light', x: 4360, y: 2760, icon: 'lighthouse' },
  { id: 'ninth-wave', name: 'Ninth Wave Shrine', x: 1500, y: 860, icon: 'shrine' },
  { id: 'great-windmill', name: 'Great Windmill', x: 1620, y: 1480, icon: 'windmill' },
  { id: 'crystal-mouth', name: 'Crystal Cave Mouth', x: 3220, y: 1380, icon: 'crystal' },
  { id: 'frost-chapel', name: 'Frostfall Chapel', x: 700, y: 580, icon: 'chapel' },
  { id: 'stone-bridge', name: 'Stone Bridge', x: 1900, y: 2320, icon: 'bridge' },
  { id: 'wreck', name: 'Wreck of the Albatross', x: 1180, y: 3320, icon: 'wreck' },
];

// The main quest: ring the nine tide-bells in order, then face the Dusk Warden.
export const BELLS = [
  { name: 'Bell of First Light', x: 900, y: 2820, place: 'Harbour Bell Tower' },
  { name: 'Bell of Lanterns', x: 1420, y: 2500, place: 'Grand Bazaar' },
  { name: 'Bell of Pines', x: 700, y: 1660, place: 'The Old Pine' },
  { name: 'Bell of Still Water', x: 2240, y: 2080, place: 'Mirrorlake Pier' },
  { name: 'Bell of Wheat', x: 1620, y: 1480, place: 'Great Windmill' },
  { name: 'Bell of the Ninth Wave', x: 1500, y: 860, place: 'Ninth Wave Shrine' },
  { name: 'Bell of Embers', x: 3980, y: 700, place: 'Emberpeak Rim' },
  { name: 'Bell of Crystals', x: 3220, y: 1380, place: 'Crystal Cave Mouth' },
  { name: 'Bell of the Crown', x: 2380, y: 640, place: 'Solmara Keep' },
];

export const PEOPLE = [
  { name: 'Mara the Harbourmaster', role: 'Harbourmaster', x: 820, y: 2920, color: '#2e6fb7', line: 'Nine bells silent, and the Dusk Tide already smells of iron. Start with our tower, love.' },
  { name: 'Old Tobin', role: 'Ferryman', x: 660, y: 3080, color: '#8a6d3b', line: 'My skiff is yours. Sail her anywhere the water is deep and blue.' },
  { name: 'Sef the Spice Merchant', role: 'Merchant', x: 1380, y: 2580, color: '#c0392b', line: 'Contracts on my board, gold in my purse. The market never sleeps, only naps.' },
  { name: 'Wren', role: 'Stablehand', x: 980, y: 3020, color: '#27ae60', line: 'Biscuit the horse knows every road in Solmara. Press E and hold on.' },
  { name: 'Elder Fenn', role: 'Village Elder', x: 760, y: 1740, color: '#16a085', line: 'The pines remember the last time the bells rang. So do I, worse luck.' },
  { name: 'Lio the Fisher', role: 'Fisher', x: 2280, y: 2020, color: '#2980b9', line: 'Mirrorlake shows you the sky twice. Mind the crabs, they charge rent.' },
  { name: 'Zahra of the Dunes', role: 'Caravan Guide', x: 3520, y: 2820, color: '#d35400', line: 'Goldune gold is just sand that learned manners. Water first, glory second.' },
  { name: 'Captain Rook', role: 'Castle Guard', x: 2320, y: 820, color: '#7d3c98', line: 'The Crown Bell hangs above the keep. The Warden watches it. So do I.' },
  { name: 'Sister Alba', role: 'Shrine Keeper', x: 1460, y: 940, color: '#ecf0f1', line: 'Each bell you ring pushes the dusk back one honest hour.' },
  { name: 'Pell the Miller', role: 'Miller', x: 1660, y: 1600, color: '#b7950b', line: 'Windmill turns, wheat falls, wolves circle. That is the whole poem.' },
  { name: 'Ivo the Crystal Cutter', role: 'Miner', x: 3180, y: 1480, color: '#8e44ad', line: 'Crystals sing when the bells ring. Lately they only hum, nervous-like.' },
  { name: 'Nixie', role: 'Lighthouse Keeper', x: 4320, y: 2880, color: '#f39c12', line: 'Gullspire light has never gone out. I intend to keep it that way.' },
  { name: 'Brother Ansel', role: 'Chapel Keeper', x: 740, y: 660, color: '#5d6d7e', line: 'Frostfall is small, cold, and entirely unbothered by the end of the world.' },
  { name: 'Vex the Mapmaker', role: 'Mapmaker', x: 1900, y: 2280, color: '#1abc9c', line: 'Twelve districts, eighteen landmarks. I counted twice. Press M and see.' },
];

// 36 working contracts: deliver, collect, or defeat. Givers are the people above.
const C = (giver, type, title, tx, ty, need, reward) => ({ giver, type, title, tx, ty, need, reward });
export const CONTRACTS = [
  C(0, 'deliver', 'Ledger to the Bazaar', 1420, 2560, 1, 40),
  C(0, 'collect', 'Harbour Pearls', 780, 2980, 3, 45),
  C(0, 'defeat', 'Crabs on the Dock', 780, 2980, 3, 50),
  C(1, 'deliver', 'Nets to Mirrorlake', 2240, 2080, 1, 55),
  C(1, 'collect', 'Wreck Salvage Pearls', 1180, 3320, 2, 60),
  C(1, 'defeat', 'Dockside Bandits', 900, 2820, 2, 65),
  C(2, 'deliver', 'Saffron to the Keep', 2380, 700, 1, 80),
  C(2, 'collect', 'Market Pearl Tax', 1420, 2620, 4, 60),
  C(2, 'defeat', 'Bazaar Pickpockets', 1420, 2620, 3, 70),
  C(3, 'deliver', 'Horseshoes to Pinewood', 760, 1780, 1, 45),
  C(3, 'collect', 'Stable Pearls', 980, 3020, 2, 35),
  C(3, 'defeat', 'Wolves at the Fence', 1620, 1560, 3, 60),
  C(4, 'deliver', 'Herbs to the Shrine', 1500, 860, 1, 55),
  C(4, 'collect', 'Pinewood Pearls', 760, 1780, 3, 50),
  C(4, 'defeat', 'Wraiths in the Pines', 700, 1660, 2, 75),
  C(5, 'deliver', 'Fresh Catch to Market', 1420, 2560, 1, 50),
  C(5, 'collect', 'Lake Pearls', 2380, 1960, 4, 65),
  C(5, 'defeat', 'Mirrorlake Crabs', 2380, 1960, 4, 55),
  C(6, 'deliver', 'Water to Dune Watch', 3760, 2980, 1, 60),
  C(6, 'collect', 'Oasis Pearls', 3420, 2720, 3, 70),
  C(6, 'defeat', 'Dune Bandits', 3560, 2860, 3, 85),
  C(7, 'deliver', 'Orders to Gullspire', 4360, 2760, 1, 90),
  C(7, 'collect', 'Garden Pearls', 2180, 920, 3, 70),
  C(7, 'defeat', 'Keep Wraiths', 2380, 760, 3, 110),
  C(8, 'deliver', 'Incense to Frostfall', 700, 580, 1, 65),
  C(8, 'collect', 'Shrine Pearls', 1500, 900, 3, 60),
  C(8, 'defeat', 'Shrine Wraiths', 1500, 860, 2, 90),
  C(9, 'deliver', 'Flour to Tidehaven', 780, 2980, 1, 50),
  C(9, 'collect', 'Wheatwind Pearls', 1620, 1560, 3, 45),
  C(9, 'defeat', 'Farm Wolves', 1620, 1560, 4, 65),
  C(10, 'deliver', 'Crystals to the Keep', 2380, 700, 1, 95),
  C(10, 'collect', 'Cave Pearls', 3220, 1420, 4, 90),
  C(10, 'defeat', 'Crystal Golems', 3220, 1420, 2, 120),
  C(11, 'deliver', 'Lamp Oil to the Wreck', 1180, 3320, 1, 70),
  C(12, 'collect', 'Frost Pearls', 700, 640, 3, 65),
  C(13, 'defeat', 'Bridge Bandits', 1900, 2320, 3, 80),
];

export const ENEMY_TYPES = {
  crab: { name: 'Tide Crab', hp: 30, speed: 70, dmg: 6, xp: 12, color: '#e74c3c', r: 16 },
  wolf: { name: 'Pine Wolf', hp: 45, speed: 130, dmg: 9, xp: 18, color: '#5d6d7e', r: 17 },
  bandit: { name: 'Dusk Bandit', hp: 70, speed: 105, dmg: 12, xp: 26, color: '#6c3483', r: 17 },
  wraith: { name: 'Dusk Wraith', hp: 60, speed: 95, dmg: 14, xp: 34, color: '#2c3e50', r: 17 },
  golem: { name: 'Crystal Golem', hp: 140, speed: 55, dmg: 18, xp: 55, color: '#8e44ad', r: 24 },
  warden: { name: 'THE DUSK WARDEN', hp: 650, speed: 85, dmg: 24, xp: 500, color: '#1a1a2e', r: 34 },
};

export const GLIDER_POSTS = [
  { name: 'Keep Glider Post', x: 2520, y: 820 },
  { name: 'Emberpeak Glider Post', x: 3980, y: 640 },
  { name: 'Gullspire Glider Post', x: 4280, y: 2680 },
  { name: 'Shrine Glider Post', x: 1620, y: 780 },
];

export const TITLE = 'SOLMARA';
export const TAGLINE = '12 Districts · 36 Contracts · 18 Landmarks · 9 Tide-Bells';
