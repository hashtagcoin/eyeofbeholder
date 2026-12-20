// Complete Five-Level Epic Campaign: "THE SHATTERED CROWN OF DARKMOON"
// Level I:   The Darkmoon Catacombs (Amethyst Crypts, Rust Barracks, Mossy Prison)
// Level II:  The Sunken Cisterns (Flooded Aqueducts & Blind Oracle Morvath)
// Level III: The Bloodstone Foundry (Volcanic Dwarven Forge & Thane Grimrock)
// Level IV:  The Spiderweb Underdark (Obsidian Drow Citadel & Sera Vaelen)
// Level V:   The Silver Sanctum (Temple of Darkmoon, Malakor & Xanathar the Beholder)

import { ENEMY_TEMPLATES } from './enemies.js';
export { ENEMY_TEMPLATES };

export const LEVELS = [
  // =========================================================================
  // LEVEL I: THE DARKMOON CATACOMBS
  // =========================================================================
  {
    id: 0,
    name: 'LVL 1: DARKMOON CATACOMBS',
    subtitle: 'ACT I — THE SUNKEN CRYPTS & PRISON CELLS',
    music: 'catacombs',
    cutscene: '/assets/cutscenes/title_cover.jpg',
    transitionDesc:
      'Ancient footsteps echo through the amethyst crypts beneath Waterdeep. Archmage Malakor has seized the Crown of Darkmoon—descend through five cursed realms to reclaim the Darkmoon Orb.',
    defaultWall: 'amethyst',
    ornateWall: 'amethyst_ornate',
    floorTex: 'floor_crypt',
    ceilTex: 'ceil_vault',
    ceilingColor: 0x3b354a,
    fogColor: 0x050409,
    fogDensity: 0.095,
    ambientColor: 0x382e52,
    ambientIntensity: 0.42,
    spawn: { x: 7, y: 13, dir: 0 },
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
      { id: 'armory_lever', kind: 'lever', x: 12, y: 8, face: 'north', targetDoor: 'armory_gate', pulled: false, label: 'Armory Portcullis Lever' },
      { id: 'kh_cell', kind: 'keyhole', x: 6, y: 5, face: 'north', targetDoor: 'cell_gate', keyId: 'iron_cell', label: 'Iron Cell Keyhole' },
      { id: 'kh_moon', kind: 'keyhole', x: 7, y: 3, face: 'west', targetDoor: 'moonstone_gate', keyId: 'moonstone', label: 'Moonstone Sanctum Lock' },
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
      { id: 'chest_secret1', kind: 'chest', x: 2, y: 12, opened: false, name: 'Hidden Crypt Coffer', loot: ['plate_armor', 'ring_ruby', 'potion_blue', 'gold_coins'] },
      { id: 'chest_crypt', kind: 'chest', x: 2, y: 10, opened: false, name: 'Weathered Adventurer Chest', loot: ['rations', 'potion_red', 'arrows', 'gold_coins'] },
      { id: 'chest_armory', kind: 'chest', x: 12, y: 4, opened: false, name: 'Gilded Armory Reliquary', loot: ['key_iron', 'flaming_runeblade', 'knight_helmet', 'scroll_fireball'] },
      { id: 'chest_stairs', kind: 'chest', x: 6, y: 1, opened: false, name: 'Sanctum Supply Chest', loot: ['potion_red', 'potion_blue', 'rations', 'gold_coins'] }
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
      { id: 'prince_keirgar', name: 'Prince Keirgar', tex: '/assets/enemies/keirgar_chained.png', x: 2, y: 4, scale: 1.9, freed: false, dialogueId: 'keirgar_rescue' }
    ],
    triggers: [
      { id: 'drow_patrol_event', x: 7, y: 6, fired: false, dialogueId: 'drow_patrol' }
    ],
    enemies: [
      { id: 'l1_hound_1', type: 'hellhound', x: 7, y: 10, slot: 0 },
      { id: 'l1_ash_1', type: 'ash_hound', x: 3, y: 9, slot: 0 },
      { id: 'l1_plague_1', type: 'plague_hound', x: 4, y: 8, slot: 0 },
      { id: 'l1_sentry_1', type: 'crypt_sentry', x: 11, y: 9, slot: 0 },
      { id: 'l1_guard_1', type: 'guard', x: 12, y: 9, slot: 1 },
      { id: 'l1_warden_1', type: 'tomb_warden', x: 11, y: 8, slot: 0 },
      { id: 'l1_spider_1', type: 'crypt_stalker', x: 3, y: 12, slot: 0 },
      { id: 'l1_reaver_1', type: 'bone_reaver', x: 11, y: 5, slot: 0 },
      { id: 'l1_dk_1', type: 'deathknight', x: 11, y: 5, slot: 1 },
      { id: 'l1_acolyte_1', type: 'shadow_acolyte', x: 7, y: 4, slot: 0 }
    ],
    stairsDown: { x: 7, y: 1, targetLevel: 1, label: 'STAIRS DOWN TO LEVEL II: SUNKEN CISTERNS' }
  },

  // =========================================================================
  // LEVEL II: THE SUNKEN CISTERNS
  // =========================================================================
  {
    id: 1,
    name: 'LVL 2: THE SUNKEN CISTERNS',
    subtitle: 'ACT II — FLOODED AQUEDUCTS & THE BLIND ORACLE',
    music: 'cisterns',
    cutscene: '/assets/cutscenes/sunken_cisterns.jpg',
    transitionDesc:
      'Damp teal mist rises from flooded limestone aqueducts. The Blind Oracle Morvath waits upon the drowned shrine—bearing grim prophecies of the Bloodstone Foundry and the dwarven Crown of Darkmoon.',
    defaultWall: 'mossy',
    ornateWall: 'crypt_frieze',
    floorTex: 'floor_cistern',
    ceilTex: 'ceil_vault',
    ceilingColor: 0x263f47,
    fogColor: 0x030a0d,
    fogDensity: 0.092,
    ambientColor: 0x264854,
    ambientIntensity: 0.42,
    spawn: { x: 7, y: 12, dir: 0 },
    grid: [
      'MMMMMMMMMMMMMMM',
      'MMMMMM.X.MMMMMM',
      'MMMMMMMDMMMMMMM',
      'M...M.....M...M',
      'M...D.....D...M',
      'M...M..M..M...M',
      'MMM.MMMMMMM.MMM',
      'MM..D.....D..MM',
      'MM..M.....M..MM',
      'MM..S.....M..MM',
      'MM..MMM.MMM..MM',
      'MMMMM.....MMMMM',
      'MMMMM.....MMMMM',
      'MMMMMM...MMMMMM',
      'MMMMMMMMMMMMMMM'
    ],
    doors: [
      { id: 'cist_w_door', x: 4, y: 7, axis: 'ew', locked: null, name: 'West Sluice Gate' },
      { id: 'cist_e_door', x: 10, y: 7, axis: 'ew', locked: null, name: 'East Aqueduct Gate' },
      { id: 'cist_nw_door', x: 4, y: 4, axis: 'ew', locked: null, name: 'Oracle Shrine Gate' },
      { id: 'cist_ne_door', x: 10, y: 4, axis: 'ew', locked: null, name: 'Tideborn Vault Gate' },
      { id: 'cist_exit', x: 7, y: 2, axis: 'ns', locked: 'lever', leverId: 'cist_lever', name: 'Foundry Floodgate' }
    ],
    secrets: [
      { id: 'cist_secret', x: 4, y: 9, wallType: 'mossy', opened: false, hint: 'Sunken Keystone Shortcut' }
    ],
    wallProps: [
      { id: 'cist_lever', kind: 'lever', x: 13, y: 3, face: 'north', targetDoor: 'cist_exit', pulled: false, label: 'Foundry Floodgate Wheel' },
      { kind: 'torch', x: 5, y: 12, face: 'west', color: 0x4de6ff },
      { kind: 'torch', x: 9, y: 12, face: 'east', color: 0x4de6ff },
      { kind: 'torch', x: 5, y: 8, face: 'west', color: 0x52ffca },
      { kind: 'torch', x: 9, y: 8, face: 'east', color: 0x52ffca },
      { kind: 'torch', x: 2, y: 3, face: 'north', color: 0x62f5d4 },
      { kind: 'torch', x: 12, y: 3, face: 'north', color: 0xffaa44 },
      { kind: 'torch', x: 6, y: 1, face: 'north', color: 0xff8833 },
      { kind: 'torch', x: 8, y: 1, face: 'north', color: 0xff8833 }
    ],
    floorProps: [
      { id: 'fern_c1', kind: 'fern', x: 5, y: 11, offset: [-0.25, -0.25] },
      { id: 'fern_c2', kind: 'fern', x: 9, y: 11, offset: [0.25, -0.25] },
      { id: 'chest_c1', kind: 'chest', x: 12, y: 4, opened: false, name: 'Drowned Mariner Coffer', loot: ['frost_greatsword', 'potion_red', 'potion_blue', 'gold_coins'] },
      { id: 'chest_c2', kind: 'chest', x: 2, y: 5, opened: false, name: 'Oracle Offering Chest', loot: ['frost_orb_relic', 'scroll_fireball', 'rations'] },
      { id: 'chest_c3', kind: 'chest', x: 7, y: 8, opened: false, name: 'Secret Cistern Reliquary', loot: ['ring_emerald', 'potion_green', 'gold_coins'] }
    ],
    groundItems: [
      { itemId: 'potion_green', x: 6, y: 11, offset: [-0.2, 0.1] },
      { itemId: 'arrows', x: 8, y: 11, offset: [0.2, 0.1] },
      { itemId: 'rations', x: 6, y: 8, offset: [0.0, 0.0] }
    ],
    npcs: [
      { id: 'elder_morvath', name: 'Elder Morvath', tex: '/assets/portraits/morvath.png', isPortraitBillboard: true, x: 2, y: 3, scale: 1.55, freed: false, dialogueId: 'morvath_oracle' }
    ],
    triggers: [
      { id: 'cisterns_intro', x: 7, y: 11, fired: false, dialogueId: 'cisterns_intro_cutscene' }
    ],
    enemies: [
      { id: 'l2c_hound_1', type: 'cistern_hound', x: 7, y: 8, slot: 0 },
      { id: 'l2c_guard_1', type: 'sunken_guard', x: 6, y: 7, slot: 0 },
      { id: 'l2c_spider_1', type: 'aquatic_spider', x: 2, y: 7, slot: 0 },
      { id: 'l2c_troll_1', type: 'bog_troll', x: 11, y: 7, slot: 0 },
      { id: 'l2c_slime_1', type: 'slime_troll', x: 12, y: 7, slot: 1 },
      { id: 'l2c_wraith_1', type: 'cistern_wraith', x: 7, y: 4, slot: 0 },
      { id: 'l2c_drowned_1', type: 'drowned_knight', x: 8, y: 4, slot: 1 },
      { id: 'l2c_elem_1', type: 'frost_elemental', x: 11, y: 4, slot: 0 },
      { id: 'l2c_mantis_1', type: 'marsh_mantis', x: 3, y: 4, slot: 0 },
      { id: 'l2c_garg_1', type: 'oracle_gargoyle', x: 7, y: 3, slot: 0 }
    ],
    stairsUp: { x: 7, y: 13, targetLevel: 0 },
    stairsDown: { x: 7, y: 1, targetLevel: 2, label: 'STAIRS DOWN TO LEVEL III: BLOODSTONE FOUNDRY' }
  },

  // =========================================================================
  // LEVEL III: THE BLOODSTONE FOUNDRY
  // =========================================================================
  {
    id: 2,
    name: 'LVL 3: BLOODSTONE FOUNDRY',
    subtitle: 'ACT III — THE VOLCANIC DWARVEN FORGE',
    music: 'foundry',
    cutscene: '/assets/cutscenes/bloodstone_foundry.jpg',
    transitionDesc:
      'Heat blasts from rivers of molten slag beneath iron bridges. Here the ancient dwarves forged the Crown of Darkmoon—now guarded by the Bronze Anvil Colossus and corrupted Forge Golems.',
    defaultWall: 'foundry',
    ornateWall: 'crypt_frieze',
    floorTex: 'floor_foundry',
    ceilTex: 'ceil_coffered',
    ceilingColor: 0x47281d,
    fogColor: 0x0d0402,
    fogDensity: 0.088,
    ambientColor: 0x5c2e1c,
    ambientIntensity: 0.44,
    spawn: { x: 7, y: 12, dir: 0 },
    grid: [
      'FFFFFFFFFFFFFFF',
      'FFFFFF.X.FFFFFF',
      'FFFFFFFDFFFFFFF',
      'FF...F...F...FF',
      'FF...D...D...FF',
      'FF...F...F...FF',
      'FFFFF..F..FFFFF',
      'FF...F...F...FF',
      'FF...D...D...FF',
      'FF...F...F...FF',
      'FFFFF.....FFFFF',
      'FFFFF.....FFFFF',
      'FFFFFF...FFFFFF',
      'FFFFFF...FFFFFF',
      'FFFFFFFFFFFFFFF'
    ],
    doors: [
      { id: 'fnd_sw', x: 5, y: 8, axis: 'ew', locked: null, name: 'West Smelter Gate' },
      { id: 'fnd_se', x: 9, y: 8, axis: 'ew', locked: null, name: 'East Anvil Gate' },
      { id: 'fnd_nw', x: 5, y: 4, axis: 'ew', locked: null, name: 'Grimrock Workshop Door' },
      { id: 'fnd_ne', x: 9, y: 4, axis: 'ew', locked: null, name: 'Crucible Chamber Gate' },
      { id: 'fnd_exit', x: 7, y: 2, axis: 'ns', locked: 'lever', leverId: 'fnd_lever', name: 'Underdark Descent Gate' }
    ],
    secrets: [],
    wallProps: [
      { id: 'fnd_lever', kind: 'lever', x: 12, y: 3, face: 'north', targetDoor: 'fnd_exit', pulled: false, label: 'Crucible Iron Lever' },
      { kind: 'torch', x: 5, y: 11, face: 'west', color: 0xff6b22 },
      { kind: 'torch', x: 9, y: 11, face: 'east', color: 0xff6b22 },
      { kind: 'torch', x: 6, y: 7, face: 'west', color: 0xff8c28 },
      { kind: 'torch', x: 8, y: 7, face: 'east', color: 0xff8c28 },
      { kind: 'torch', x: 3, y: 7, face: 'north', color: 0xff5518 },
      { kind: 'torch', x: 11, y: 7, face: 'north', color: 0xff5518 },
      { kind: 'torch', x: 3, y: 3, face: 'north', color: 0xffaa33 },
      { kind: 'torch', x: 11, y: 3, face: 'north', color: 0xff3b18 },
      { kind: 'torch', x: 6, y: 1, face: 'north', color: 0xb366ff },
      { kind: 'torch', x: 8, y: 1, face: 'north', color: 0xb366ff }
    ],
    floorProps: [
      { id: 'barrel_f1', kind: 'barrel', x: 5, y: 11, offset: [-0.25, -0.2] },
      { id: 'chest_f1', kind: 'chest', x: 12, y: 9, opened: false, name: 'Foundry Master Chest', loot: ['forge_warhammer', 'potion_red', 'gold_coins'] },
      { id: 'chest_f2', kind: 'chest', x: 2, y: 9, opened: false, name: 'Dwarven Ingot Coffer', loot: ['plate_armor', 'scroll_fireball', 'rations'] },
      { id: 'chest_f3', kind: 'chest', x: 12, y: 5, opened: false, name: 'Royal Crown Vault', loot: ['darkmoon_crown', 'potion_blue', 'scroll_meteor'] }
    ],
    groundItems: [
      { itemId: 'potion_red', x: 6, y: 11, offset: [-0.2, 0.1] },
      { itemId: 'potion_red', x: 8, y: 11, offset: [0.2, 0.1] }
    ],
    npcs: [
      { id: 'thane_grimrock', name: 'Thane Grimrock', tex: '/assets/portraits/grimrock.png', isPortraitBillboard: true, x: 2, y: 3, scale: 1.55, freed: false, dialogueId: 'grimrock_forge' }
    ],
    triggers: [
      { id: 'foundry_intro', x: 7, y: 10, fired: false, dialogueId: 'foundry_intro_cutscene' }
    ],
    enemies: [
      { id: 'l3_hound_1', type: 'ember_hound', x: 7, y: 8, slot: 0 },
      { id: 'l3_guard_1', type: 'soot_guard', x: 6, y: 7, slot: 0 },
      { id: 'l3_troll_1', type: 'ash_troll', x: 2, y: 8, slot: 0 },
      { id: 'l3_spider_1', type: 'furnace_spider', x: 11, y: 8, slot: 0 },
      { id: 'l3_golem_1', type: 'iron_golem', x: 7, y: 5, slot: 0 },
      { id: 'l3_elem_1', type: 'lava_elemental', x: 11, y: 4, slot: 0 },
      { id: 'l3_cinder_1', type: 'cinder_demon', x: 12, y: 4, slot: 1 },
      { id: 'l3_knight_1', type: 'forge_knight', x: 7, y: 4, slot: 0 },
      { id: 'l3_lich_1', type: 'pyre_lich', x: 3, y: 4, slot: 0 },
      { id: 'l3_boss_colossus', type: 'bronze_colossus', x: 7, y: 3, slot: 0 }
    ],
    stairsUp: { x: 7, y: 13, targetLevel: 1 },
    stairsDown: { x: 7, y: 1, targetLevel: 3, label: 'STAIRS DOWN TO LEVEL IV: SPIDERWEB UNDERDARK' }
  },

  // =========================================================================
  // LEVEL IV: THE SPIDERWEB UNDERDARK
  // =========================================================================
  {
    id: 3,
    name: 'LVL 4: SPIDERWEB UNDERDARK',
    subtitle: 'ACT IV — THE OBSIDIAN DROW CITADEL',
    music: 'underdark',
    cutscene: '/assets/cutscenes/underdark_citadel.jpg',
    transitionDesc:
      'Giant silver webs span towering obsidian spires bathed in bioluminescent violet crystal glow. Here Sera Vaelen rebels against the Illithid-corrupted House Darkmoon.',
    defaultWall: 'underdark',
    ornateWall: 'amethyst_ornate',
    floorTex: 'floor_crypt',
    ceilTex: 'ceil_vault',
    ceilingColor: 0x221d42,
    fogColor: 0x05030d,
    fogDensity: 0.092,
    ambientColor: 0x362d61,
    ambientIntensity: 0.42,
    spawn: { x: 7, y: 12, dir: 0 },
    grid: [
      'UUUUUUUUUUUUUUU',
      'UUUUUU.X.UUUUUU',
      'UUUUUUUDUUUUUUU',
      'UU...U...U...UU',
      'UU...D...D...UU',
      'UU...U...U...UU',
      'UUUUU..U..UUUUU',
      'UU...U...U...UU',
      'UU...D...D...UU',
      'UU...U...U...UU',
      'UUUUU.....UUUUU',
      'UUUUU.....UUUUU',
      'UUUUUU...UUUUUU',
      'UUUUUU...UUUUUU',
      'UUUUUUUUUUUUUUU'
    ],
    doors: [
      { id: 'ud_sw', x: 5, y: 8, axis: 'ew', locked: null, name: 'Silk Gallery Door' },
      { id: 'ud_se', x: 9, y: 8, axis: 'ew', locked: null, name: 'Vaelen Outpost Door' },
      { id: 'ud_nw', x: 5, y: 4, axis: 'ew', locked: null, name: 'Illithid Cloister Gate' },
      { id: 'ud_ne', x: 9, y: 4, axis: 'ew', locked: null, name: 'Obsidian Armory Gate' },
      { id: 'ud_exit', x: 7, y: 2, axis: 'ns', locked: 'lever', leverId: 'ud_lever', name: 'Silver Sanctum Portal' }
    ],
    secrets: [],
    wallProps: [
      { id: 'ud_lever', kind: 'lever', x: 12, y: 3, face: 'north', targetDoor: 'ud_exit', pulled: false, label: 'Obsidian Portal Seal' },
      { kind: 'torch', x: 5, y: 11, face: 'west', color: 0xa666ff },
      { kind: 'torch', x: 9, y: 11, face: 'east', color: 0x42e8ff },
      { kind: 'torch', x: 6, y: 7, face: 'west', color: 0x9966ff },
      { kind: 'torch', x: 3, y: 7, face: 'north', color: 0x52ffca },
      { kind: 'torch', x: 11, y: 7, face: 'north', color: 0x9966ff },
      { kind: 'torch', x: 3, y: 3, face: 'north', color: 0x4de6ff },
      { kind: 'torch', x: 11, y: 3, face: 'north', color: 0xc266ff },
      { kind: 'torch', x: 6, y: 1, face: 'north', color: 0x99ccff },
      { kind: 'torch', x: 8, y: 1, face: 'north', color: 0x99ccff }
    ],
    floorProps: [
      { id: 'chest_u1', kind: 'chest', x: 12, y: 9, opened: false, name: 'Drow Assassin Cache', loot: ['ruby_scimitar', 'viper_crossbow', 'arrows'] },
      { id: 'chest_u2', kind: 'chest', x: 2, y: 9, opened: false, name: 'Web-Bound Relic Chest', loot: ['dragonbone_staff', 'potion_blue', 'gold_coins'] },
      { id: 'chest_u3', kind: 'chest', x: 12, y: 5, opened: false, name: 'Illithid Vault Coffer', loot: ['scroll_disintegrate', 'potion_red', 'lion_tower_shield'] }
    ],
    groundItems: [
      { itemId: 'potion_blue', x: 6, y: 11, offset: [-0.2, 0.1] },
      { itemId: 'potion_red', x: 8, y: 11, offset: [0.2, 0.1] }
    ],
    npcs: [
      { id: 'sera_vaelen', name: 'Sera Vaelen', tex: '/assets/portraits/sera.png', isPortraitBillboard: true, x: 2, y: 3, scale: 1.55, freed: false, dialogueId: 'sera_rebel' }
    ],
    triggers: [
      { id: 'underdark_intro', x: 7, y: 10, fired: false, dialogueId: 'underdark_intro_cutscene' }
    ],
    enemies: [
      { id: 'l4_sp1', type: 'drider_spider', x: 7, y: 8, slot: 0 },
      { id: 'l4_sp2', type: 'phase_spider', x: 2, y: 8, slot: 0 },
      { id: 'l4_d1', type: 'drow_blade', x: 11, y: 8, slot: 0 },
      { id: 'l4_d2', type: 'drow_assassin', x: 12, y: 8, slot: 1 },
      { id: 'l4_m1', type: 'underdark_mantis', x: 7, y: 5, slot: 0 },
      { id: 'l4_g1', type: 'shadow_gargoyle', x: 6, y: 4, slot: 0 },
      { id: 'l4_thrall', type: 'illithid_thrall', x: 3, y: 4, slot: 0 },
      { id: 'l4_mf1', type: 'mind_flayer', x: 11, y: 4, slot: 0 },
      { id: 'l4_mf2', type: 'illithid_elder', x: 12, y: 4, slot: 1 },
      { id: 'l4_capt', type: 'drow_captain', x: 7, y: 3, slot: 0 },
      { id: 'l4_lich', type: 'void_lich', x: 7, y: 3, slot: 1 }
    ],
    stairsUp: { x: 7, y: 13, targetLevel: 2 },
    stairsDown: { x: 7, y: 1, targetLevel: 4, label: 'STAIRS DOWN TO LEVEL V: THE SILVER SANCTUM' }
  },

  // =========================================================================
  // LEVEL V: THE SILVER SANCTUM OF THE BEHOLDER (GRAND FINALE)
  // =========================================================================
  {
    id: 4,
    name: 'LVL 5: THE SILVER SANCTUM',
    subtitle: 'FINALE — MALAKOR & THE BEHOLDER OVERLORD',
    music: 'sanctum',
    cutscene: '/assets/cutscenes/malakor.jpg',
    transitionDesc:
      'Cold starlight illuminates the carved silver bas-reliefs of the final temple. Beyond the Grand Sanctum Portcullis awaits Archmage Malakor and Xanathar, the Beholder Overlord, guarding the Darkmoon Crystal Orb!',
    defaultWall: 'silver',
    ornateWall: 'silver',
    floorTex: 'floor_sanctum',
    ceilTex: 'ceil_coffered',
    ceilingColor: 0x3b4863,
    fogColor: 0x050810,
    fogDensity: 0.085,
    ambientColor: 0x3c4b69,
    ambientIntensity: 0.48,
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
      { id: 'chest_l2_entry', kind: 'chest', x: 5, y: 11, opened: false, name: 'Temple Provision Coffer', loot: ['potion_red', 'potion_blue', 'scroll_meteor', 'rations'] },
      { id: 'chest_l2_amber', kind: 'chest', x: 2, y: 8, opened: false, name: 'Arcane Stasis Coffer', loot: ['scroll_disintegrate', 'ring_emerald', 'potion_blue', 'gold_coins'] },
      { id: 'chest_l2_reliquary', kind: 'chest', x: 12, y: 8, opened: false, name: 'Silver Sanctum Reliquary', loot: ['angelic_halberd', 'amber_amulet', 'leather_boots', 'potion_red'] },
      { id: 'chest_l2_boss_left', kind: 'chest', x: 4, y: 2, opened: false, name: 'Sanctum War Chest', loot: ['potion_red', 'potion_green', 'arrows'] }
    ],
    groundItems: [
      { itemId: 'potion_red', x: 9, y: 11, offset: [0.1, 0.1] },
      { itemId: 'darkmoon_orb', x: 7, y: 1, offset: [0.0, 0.0], protectedByBoss: true }
    ],
    npcs: [
      { id: 'amber_captive', name: 'Amber the Battlemage', tex: '/assets/portraits/amber.png', isPortraitBillboard: true, x: 2, y: 6, scale: 1.55, freed: false, dialogueId: 'amber_rescue' }
    ],
    triggers: [
      { id: 'malakor_taunt', x: 7, y: 4, fired: false, dialogueId: 'malakor_confrontation' }
    ],
    enemies: [
      { id: 'l5_mantis_1', type: 'sanctum_mantis', x: 7, y: 8, slot: 0 },
      { id: 'l5_elem_1', type: 'star_elemental', x: 7, y: 8, slot: 1 },
      { id: 'l5_gauth_1', type: 'eye_tyrant_kin', x: 3, y: 7, slot: 0 },
      { id: 'l5_golem_1', type: 'sanctum_golem', x: 11, y: 7, slot: 0 },
      { id: 'l5_knight_1', type: 'sanctum_knight', x: 11, y: 7, slot: 1 },
      { id: 'l5_flayer_1', type: 'astral_flayer', x: 5, y: 3, slot: 0 },
      { id: 'l5_lich_1', type: 'sanctum_lich', x: 9, y: 3, slot: 0 },
      { id: 'l5_beholder_boss', type: 'beholder', x: 7, y: 2, slot: 0 }
    ],
    stairsUp: { x: 7, y: 13, targetLevel: 3 }
  }
];
