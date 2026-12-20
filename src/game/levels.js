// Complete Two-Level Hand-Crafted True 3D Dungeon Data
// Level 1: The Darkmoon Catacombs (Amethyst Crypt, Rust Barracks/Armory, Mossy Prison)
// Level 2: The Silver Sanctum of the Beholder

export const ENEMY_TEMPLATES = {
  hellhound: {
    type: 'hellhound',
    name: 'Two-Headed Hell Hound',
    idleTex: '/assets/enemies/hellhound_idle.png',
    attackTex: '/assets/enemies/hellhound_attack.png',
    maxHp: 34,
    ac: 5,
    thac0: 16,
    dmgMin: 4,
    dmgMax: 10,
    attackInterval: 2.5,
    xp: 175,
    scale: 1.55,
    yOffset: 0.0,
    projectile: 'fire',
    undead: false,
    drops: ['potion_red']
  },
  guard: {
    type: 'guard',
    name: 'Darkmoon Crypt Guard',
    idleTex: '/assets/enemies/guard_idle.png',
    attackTex: '/assets/enemies/guard_attack.png',
    maxHp: 38,
    ac: 4,
    thac0: 15,
    dmgMin: 5,
    dmgMax: 11,
    attackInterval: 2.3,
    xp: 200,
    scale: 1.85,
    yOffset: 0.0,
    undead: false,
    drops: ['rations', 'gold_coins']
  },
  drow: {
    type: 'drow',
    name: 'Drow Patrol Warrior',
    idleTex: '/assets/enemies/drow_idle.png',
    attackTex: '/assets/enemies/drow_attack.png',
    maxHp: 46,
    ac: 3,
    thac0: 14,
    dmgMin: 6,
    dmgMax: 14,
    attackInterval: 2.1,
    xp: 280,
    scale: 1.92,
    yOffset: 0.0,
    undead: false,
    drops: ['silver_dagger', 'potion_blue']
  },
  deathknight: {
    type: 'deathknight',
    name: 'Skeletal Death Knight',
    idleTex: '/assets/enemies/deathknight_idle.png',
    attackTex: '/assets/enemies/deathknight_attack.png',
    maxHp: 56,
    ac: 2,
    thac0: 13,
    dmgMin: 7,
    dmgMax: 16,
    attackInterval: 2.4,
    xp: 360,
    scale: 2.02,
    yOffset: 0.0,
    undead: true,
    drops: ['potion_red', 'gold_coins']
  },
  mantis: {
    type: 'mantis',
    name: 'Mantis Temple Warrior',
    idleTex: '/assets/enemies/mantis_idle.png',
    attackTex: '/assets/enemies/mantis_attack.png',
    maxHp: 60,
    ac: 2,
    thac0: 13,
    dmgMin: 7,
    dmgMax: 15,
    attackInterval: 1.95,
    xp: 400,
    scale: 2.05,
    yOffset: 0.0,
    undead: false,
    drops: ['potion_green', 'gold_coins']
  },
  beholder: {
    type: 'beholder',
    name: 'Xanathar, Beholder Overlord',
    idleTex: '/assets/enemies/beholder_idle.png',
    attackTex: '/assets/enemies/beholder_attack.png',
    maxHp: 175,
    ac: 0,
    thac0: 11,
    dmgMin: 9,
    dmgMax: 19,
    attackInterval: 2.6,
    xp: 1500,
    scale: 2.25,
    yOffset: 0.42,
    floating: true,
    boss: true,
    projectile: 'beholder',
    undead: false,
    drops: ['darkmoon_orb']
  }
};

export const LEVELS = [
  // =========================================================================
  // LEVEL 1: THE DARKMOON CATACOMBS
  // =========================================================================
  {
    id: 0,
    name: 'LVL 1: DARKMOON CATACOMBS',
    subtitle: 'THE SUNKEN CRYPTS & PRISON CELLS',
    defaultWall: 'amethyst',
    floorTex: 'floor_crypt',
    ceilingColor: 0x161221,
    fogColor: 0x0b0812,
    fogDensity: 0.085,
    ambientColor: 0x3b3154,
    ambientIntensity: 0.9,
    spawn: { x: 7, y: 13, dir: 0 },
    // Legend:
    // # = amethyst wall, R = rustbrick wall, M = mossy wall, V = silver wall
    // . = walkable floor, D = portcullis door, S = secret movable wall, X = stairs down
    grid: [
      '###############',
      '######.X.######',
      '#######D#######',
      '#MMMMM#.#RRRRR#',
      '#M...M#.#R...R#',
      '#M...D...D...R#',
      '#M...M#.#R...R#',
      '#MMMMM#.#RRRRR#',
      '##...##.##...##',
      '##...D...D...##',
      '##...##.##...##',
      '######...######',
      '##..S.....#####',
      '##..#.....#####',
      '###############'
    ],
    doors: [
      { id: 'crypt_door', x: 5, y: 9, axis: 'ew', locked: null, name: 'Amethyst Crypt Gate' },
      { id: 'barracks_door', x: 9, y: 9, axis: 'ew', locked: null, name: 'Garrison Barracks Gate' },
      { id: 'armory_gate', x: 9, y: 5, axis: 'ew', locked: 'lever', leverId: 'armory_lever', name: 'Reinforced Armory Portcullis' },
      { id: 'cell_gate', x: 5, y: 5, axis: 'ew', locked: 'key', keyId: 'iron_cell', name: 'Mossy Prison Cell Gate' },
      { id: 'moonstone_gate', x: 7, y: 2, axis: 'ns', locked: 'key', keyId: 'moonstone', name: 'Moonstone Sanctum Gate' }
    ],
    secrets: [
      { id: 'secret_vault_1', x: 4, y: 12, wallType: 'amethyst', opened: false, hint: 'Loose Carved Stone' }
    ],
    wallProps: [
      // Levers
      { id: 'armory_lever', kind: 'lever', x: 12, y: 8, face: 'north', targetDoor: 'armory_gate', pulled: false, label: 'Armory Portcullis Lever' },
      // Keyholes flush on solid walls right next to locked gates
      { id: 'kh_cell', kind: 'keyhole', x: 6, y: 5, face: 'north', targetDoor: 'cell_gate', keyId: 'iron_cell', label: 'Iron Cell Keyhole' },
      { id: 'kh_moon', kind: 'keyhole', x: 7, y: 3, face: 'west', targetDoor: 'moonstone_gate', keyId: 'moonstone', label: 'Moonstone Sanctum Lock' },
      // Wall Torches flush on verified solid walls (cast dynamic flickering 3D point lights!)
      { kind: 'torch', x: 5, y: 12, face: 'north', color: 0xff9238 },
      { kind: 'torch', x: 9, y: 12, face: 'north', color: 0xff9238 },
      { kind: 'torch', x: 6, y: 11, face: 'west', color: 0xff9838 },
      { kind: 'torch', x: 8, y: 11, face: 'east', color: 0xff9838 },
      { kind: 'torch', x: 7, y: 8, face: 'west', color: 0xff8c30 },
      { kind: 'torch', x: 3, y: 8, face: 'north', color: 0xd06bff },
      { kind: 'torch', x: 11, y: 8, face: 'north', color: 0xff8c28 },
      { kind: 'torch', x: 7, y: 6, face: 'west', color: 0xc26eff },
      { kind: 'torch', x: 3, y: 4, face: 'north', color: 0x7be06c },
      { kind: 'torch', x: 11, y: 4, face: 'north', color: 0xff7b28 },
      { kind: 'torch', x: 7, y: 3, face: 'east', color: 0x6cb8ff },
      { kind: 'torch', x: 6, y: 1, face: 'north', color: 0x6cb8ff },
      { kind: 'torch', x: 8, y: 1, face: 'north', color: 0x6cb8ff }
    ],
    floorProps: [
      { id: 'barrel_entry', kind: 'barrel', x: 5, y: 12, offset: [-0.3, -0.25] },
      { id: 'barrel_barracks', kind: 'barrel', x: 10, y: 10, offset: [0.25, 0.25] },
      { id: 'barrel_cell', kind: 'barrel', x: 2, y: 6, offset: [-0.25, 0.25] },
      { id: 'fern_cell', kind: 'fern', x: 4, y: 6, offset: [0.25, 0.25] },
      {
        id: 'chest_secret1',
        kind: 'chest',
        x: 2,
        y: 12,
        opened: false,
        name: 'Hidden Crypt Coffer',
        loot: ['plate_armor', 'ring_ruby', 'potion_blue', 'gold_coins']
      },
      {
        id: 'chest_crypt',
        kind: 'chest',
        x: 2,
        y: 10,
        opened: false,
        name: 'Weathered Adventurer Chest',
        loot: ['rations', 'potion_red', 'arrows', 'gold_coins']
      },
      {
        id: 'chest_armory',
        kind: 'chest',
        x: 12,
        y: 4,
        opened: false,
        name: 'Gilded Armory Reliquary',
        loot: ['key_iron', 'flaming_runeblade', 'knight_helmet', 'scroll_fireball']
      },
      {
        id: 'chest_stairs',
        kind: 'chest',
        x: 6,
        y: 1,
        opened: false,
        name: 'Sanctum Supply Chest',
        loot: ['potion_red', 'potion_blue', 'rations', 'gold_coins']
      }
    ],
    groundItems: [
      { itemId: 'potion_red', x: 6, y: 12, offset: [-0.2, 0.1] },
      { itemId: 'arrows', x: 8, y: 12, offset: [0.2, 0.15] },
      { itemId: 'rations', x: 9, y: 12, offset: [0.25, -0.2] },
      { itemId: 'kenku_egg', x: 2, y: 8, offset: [0.0, 0.0] },
      { itemId: 'oak_shortbow', x: 4, y: 10, offset: [0.15, 0.1] },
      { itemId: 'potion_green', x: 12, y: 10, offset: [0.1, 0.1] },
      { itemId: 'ring_emerald', x: 3, y: 6, offset: [0.0, 0.1] },
      { itemId: 'potion_red', x: 8, y: 1, offset: [0.0, 0.0] }
    ],
    npcs: [
      {
        id: 'prince_keirgar',
        name: 'Prince Keirgar',
        tex: '/assets/enemies/keirgar_chained.png',
        x: 2,
        y: 4,
        scale: 1.9,
        freed: false,
        dialogueId: 'keirgar_rescue'
      }
    ],
    triggers: [
      {
        id: 'drow_patrol_event',
        x: 7,
        y: 6,
        fired: false,
        dialogueId: 'drow_patrol'
      }
    ],
    enemies: [
      { id: 'l1_hound_1', type: 'hellhound', x: 7, y: 10, slot: 0 },
      { id: 'l1_hound_2', type: 'hellhound', x: 3, y: 9, slot: 0 },
      { id: 'l1_guard_1', type: 'guard', x: 11, y: 9, slot: 0 },
      { id: 'l1_guard_2', type: 'guard', x: 12, y: 9, slot: 1 },
      { id: 'l1_dk_1', type: 'deathknight', x: 11, y: 5, slot: 0 },
      { id: 'l1_dk_2', type: 'deathknight', x: 11, y: 5, slot: 1 }
    ],
    stairsDown: { x: 7, y: 1, targetLevel: 1 }
  },

  // =========================================================================
  // LEVEL 2: THE SILVER SANCTUM OF THE BEHOLDER
  // =========================================================================
  {
    id: 1,
    name: 'LVL 2: THE SILVER SANCTUM',
    subtitle: 'TEMPLE OF DARKMOON & THE BEHOLDER',
    defaultWall: 'silver',
    floorTex: 'floor_sanctum',
    ceilingColor: 0x161b26,
    fogColor: 0x090d16,
    fogDensity: 0.072,
    ambientColor: 0x506182,
    ambientIntensity: 1.05,
    spawn: { x: 7, y: 12, dir: 0 },
    grid: [
      '###############',
      '####.......####',
      '####.......####',
      '####.......####',
      '####.......####',
      '#######D#######',
      '#V...V#.#V...V#',
      '#V...D...D...V#',
      '#V...V#.#V...V#',
      '#VVVVV#.#VVVVV#',
      '#####.....#####',
      '#####.....#####',
      '#####.....#####',
      '#######.#######',
      '###############'
    ],
    doors: [
      { id: 'west_vault_door', x: 5, y: 7, axis: 'ew', locked: null, name: 'Silver Stasis Vault Door' },
      { id: 'east_reliquary_door', x: 9, y: 7, axis: 'ew', locked: null, name: 'Silver Reliquary Gate' },
      { id: 'beholder_gate', x: 7, y: 5, axis: 'ns', locked: 'lever', leverId: 'sanctum_lever', name: 'Grand Sanctum Portcullis' }
    ],
    secrets: [],
    wallProps: [
      { id: 'sanctum_lever', kind: 'lever', x: 12, y: 6, face: 'north', targetDoor: 'beholder_gate', pulled: false, label: 'Grand Sanctum Gate Lever' },
      // Cool arcane blue-gold torches flush on verified Silver Sanctum walls
      { kind: 'torch', x: 5, y: 11, face: 'west', color: 0x8bc2ff },
      { kind: 'torch', x: 9, y: 11, face: 'east', color: 0x8bc2ff },
      { kind: 'torch', x: 7, y: 9, face: 'west', color: 0x99ccff },
      { kind: 'torch', x: 3, y: 6, face: 'north', color: 0x99ccff },
      { kind: 'torch', x: 11, y: 6, face: 'north', color: 0xffaa44 },
      { kind: 'torch', x: 7, y: 6, face: 'east', color: 0x77baff },
      { kind: 'torch', x: 4, y: 4, face: 'west', color: 0x6ce0ff },
      { kind: 'torch', x: 10, y: 4, face: 'east', color: 0x6ce0ff },
      { kind: 'torch', x: 5, y: 1, face: 'north', color: 0xc27bff },
      { kind: 'torch', x: 9, y: 1, face: 'north', color: 0xc27bff }
    ],
    floorProps: [
      { id: 'fern_s1', kind: 'fern', x: 6, y: 10, offset: [-0.28, -0.22] },
      { id: 'fern_s2', kind: 'fern', x: 8, y: 10, offset: [0.28, -0.22] },
      { id: 'fern_s3', kind: 'fern', x: 5, y: 1, offset: [-0.25, -0.25] },
      { id: 'fern_s4', kind: 'fern', x: 9, y: 1, offset: [0.25, -0.25] },
      {
        id: 'chest_l2_entry',
        kind: 'chest',
        x: 5,
        y: 11,
        opened: false,
        name: 'Temple Provision Coffer',
        loot: ['potion_red', 'potion_blue', 'scroll_fireball', 'rations']
      },
      {
        id: 'chest_l2_amber',
        kind: 'chest',
        x: 2,
        y: 8,
        opened: false,
        name: 'Arcane Stasis Coffer',
        loot: ['scroll_disintegrate', 'ring_emerald', 'potion_blue', 'gold_coins']
      },
      {
        id: 'chest_l2_reliquary',
        kind: 'chest',
        x: 12,
        y: 8,
        opened: false,
        name: 'Silver Sanctum Reliquary',
        loot: ['amber_amulet', 'leather_boots', 'potion_red', 'gold_coins']
      },
      {
        id: 'chest_l2_boss_left',
        kind: 'chest',
        x: 4,
        y: 2,
        opened: false,
        name: 'Sanctum War Chest',
        loot: ['potion_red', 'potion_green', 'arrows']
      }
    ],
    groundItems: [
      { itemId: 'potion_red', x: 9, y: 11, offset: [0.1, 0.1] },
      { itemId: 'darkmoon_orb', x: 7, y: 1, offset: [0.0, 0.0], protectedByBoss: true }
    ],
    npcs: [
      {
        id: 'amber_captive',
        name: 'Amber the Battlemage',
        tex: '/assets/portraits/amber.png',
        isPortraitBillboard: true,
        x: 2,
        y: 6,
        scale: 1.55,
        freed: false,
        dialogueId: 'amber_rescue'
      }
    ],
    triggers: [
      {
        id: 'malakor_taunt',
        x: 7,
        y: 4,
        fired: false,
        dialogueId: 'malakor_confrontation'
      }
    ],
    enemies: [
      { id: 'l2_mantis_1', type: 'mantis', x: 7, y: 8, slot: 0 },
      { id: 'l2_mantis_2', type: 'mantis', x: 7, y: 8, slot: 1 },
      { id: 'l2_mantis_3', type: 'mantis', x: 3, y: 7, slot: 0 },
      { id: 'l2_dk_1', type: 'deathknight', x: 11, y: 7, slot: 0 },
      { id: 'l2_drow_1', type: 'drow', x: 11, y: 7, slot: 1 },
      { id: 'l2_beholder_boss', type: 'beholder', x: 7, y: 2, slot: 0 }
    ],
    stairsUp: { x: 7, y: 13, targetLevel: 0 }
  }
];
