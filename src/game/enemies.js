// Bestiary of Darkmoon — 60 Distinct D&D Monsters across 5 Biomes!
// Powered by 13 unique Nano Banana 2-frame sprite sheets + custom tint/scale/FX variants

const S = (base) => ({
  idleTex: `/assets/enemies/${base}_idle.png`,
  attackTex: `/assets/enemies/${base}_attack.png`
});

export const ENEMY_TEMPLATES = {
  // === 1. CLASSIC CORE ICONIC FOES (6) ===
  hellhound:       { type: 'hellhound', name: 'Two-Headed Hell Hound', ...S('hellhound'), maxHp: 34, ac: 5, thac0: 16, dmgMin: 4, dmgMax: 10, attackInterval: 2.5, xp: 175, scale: 1.55, projectile: 'fire', drops: ['potion_red'] },
  guard:           { type: 'guard', name: 'Darkmoon Crypt Guard', ...S('guard'), maxHp: 38, ac: 4, thac0: 15, dmgMin: 5, dmgMax: 11, attackInterval: 2.3, xp: 200, scale: 1.85, drops: ['rations', 'gold_coins'] },
  drow:            { type: 'drow', name: 'Drow Patrol Warrior', ...S('drow'), maxHp: 46, ac: 3, thac0: 14, dmgMin: 6, dmgMax: 14, attackInterval: 2.1, xp: 280, scale: 1.92, drops: ['silver_dagger', 'potion_blue'] },
  deathknight:     { type: 'deathknight', name: 'Skeletal Death Knight', ...S('deathknight'), maxHp: 56, ac: 2, thac0: 13, dmgMin: 7, dmgMax: 16, attackInterval: 2.4, xp: 360, scale: 2.02, undead: true, drops: ['potion_red', 'gold_coins'] },
  mantis:          { type: 'mantis', name: 'Mantis Temple Warrior', ...S('mantis'), maxHp: 60, ac: 2, thac0: 13, dmgMin: 7, dmgMax: 15, attackInterval: 1.95, xp: 400, scale: 2.05, drops: ['potion_green', 'gold_coins'] },
  beholder:        { type: 'beholder', name: 'Xanathar, Beholder Overlord', ...S('beholder'), maxHp: 210, ac: -1, thac0: 10, dmgMin: 11, dmgMax: 22, attackInterval: 2.4, xp: 2500, scale: 2.35, yOffset: 0.42, floating: true, boss: true, projectile: 'beholder', drops: ['darkmoon_orb'] },

  // === 2. NEW FEATURED NANO BANANA ARCHETYPES (7) ===
  giant_spider:    { type: 'giant_spider', name: 'Giant Underdark Spider', ...S('spider'), maxHp: 42, ac: 4, thac0: 15, dmgMin: 5, dmgMax: 12, attackInterval: 2.0, xp: 240, scale: 1.68, projectile: 'acid', drops: ['potion_green'] },
  iron_golem:      { type: 'iron_golem', name: 'Iron Forge Golem', ...S('golem'), maxHp: 88, ac: 0, thac0: 12, dmgMin: 10, dmgMax: 20, attackInterval: 2.7, xp: 520, scale: 2.15, drops: ['gold_coins', 'forge_warhammer'] },
  mind_flayer:     { type: 'mind_flayer', name: 'Mind Flayer Psion', ...S('mindflayer'), maxHp: 68, ac: 2, thac0: 13, dmgMin: 9, dmgMax: 18, attackInterval: 2.3, xp: 560, scale: 2.0, projectile: 'arcane', drops: ['potion_blue', 'scroll_disintegrate'] },
  lich:            { type: 'lich', name: 'Necromancer Lich', ...S('lich'), maxHp: 74, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 19, attackInterval: 2.4, xp: 640, scale: 2.0, yOffset: 0.25, floating: true, undead: true, projectile: 'emerald', drops: ['potion_blue', 'scroll_fireball'] },
  cave_troll:      { type: 'cave_troll', name: 'Cave Troll Brute', ...S('troll'), maxHp: 66, ac: 4, thac0: 14, dmgMin: 8, dmgMax: 16, attackInterval: 2.4, xp: 390, scale: 2.05, drops: ['potion_red', 'rations'] },
  fire_elemental:  { type: 'fire_elemental', name: 'Blazing Fire Elemental', ...S('elemental'), maxHp: 72, ac: 2, thac0: 13, dmgMin: 10, dmgMax: 19, attackInterval: 2.1, xp: 480, scale: 2.02, yOffset: 0.2, floating: true, projectile: 'fire', drops: ['scroll_fireball'] },
  stone_gargoyle:  { type: 'stone_gargoyle', name: 'Stone Gargoyle Guardian', ...S('gargoyle'), maxHp: 58, ac: 2, thac0: 14, dmgMin: 7, dmgMax: 14, attackInterval: 2.1, xp: 340, scale: 1.9, drops: ['gold_coins', 'potion_red'] },

  // === 3. CATACOMBS & CRYPT VARIANTS (10) ===
  ash_hound:       { type: 'ash_hound', name: 'Ashen Hound', ...S('hellhound'), tint: 0xa89b99, maxHp: 30, ac: 6, thac0: 17, dmgMin: 3, dmgMax: 8, attackInterval: 2.4, xp: 150, scale: 1.42, drops: ['rations'] },
  plague_hound:    { type: 'plague_hound', name: 'Plague Death-Dog', ...S('hellhound'), tint: 0x76b85c, maxHp: 36, ac: 5, thac0: 16, dmgMin: 4, dmgMax: 10, attackInterval: 2.3, xp: 185, scale: 1.52, projectile: 'acid', drops: ['potion_green'] },
  crypt_sentry:    { type: 'crypt_sentry', name: 'Crypt Gate Sentry', ...S('guard'), tint: 0x99a6cc, maxHp: 36, ac: 5, thac0: 16, dmgMin: 4, dmgMax: 10, attackInterval: 2.3, xp: 180, scale: 1.82, drops: ['arrows', 'gold_coins'] },
  tomb_warden:     { type: 'tomb_warden', name: 'Tomb Iron Warden', ...S('guard'), tint: 0x806e60, maxHp: 44, ac: 4, thac0: 15, dmgMin: 6, dmgMax: 12, attackInterval: 2.2, xp: 225, scale: 1.88, drops: ['potion_red'] },
  crypt_sellsword: { type: 'crypt_sellsword', name: 'Fallen Sellsword', ...S('guard'), tint: 0xc29166, maxHp: 40, ac: 4, thac0: 15, dmgMin: 5, dmgMax: 12, attackInterval: 2.1, xp: 210, scale: 1.85, drops: ['gold_coins'] },
  bone_reaver:     { type: 'bone_reaver', name: 'Bone Reaver', ...S('deathknight'), tint: 0xbdaea0, maxHp: 50, ac: 3, thac0: 14, dmgMin: 6, dmgMax: 14, attackInterval: 2.3, xp: 310, scale: 1.92, undead: true, drops: ['potion_red'] },
  grave_paladin:   { type: 'grave_paladin', name: 'Grave Paladin', ...S('deathknight'), tint: 0x7987b8, maxHp: 62, ac: 2, thac0: 13, dmgMin: 8, dmgMax: 16, attackInterval: 2.3, xp: 390, scale: 2.02, undead: true, drops: ['gold_coins'] },
  crypt_gargoyle:  { type: 'crypt_gargoyle', name: 'Amethyst Gargoyle', ...S('gargoyle'), tint: 0xa275c7, maxHp: 48, ac: 3, thac0: 14, dmgMin: 6, dmgMax: 12, attackInterval: 2.1, xp: 270, scale: 1.78, drops: ['gold_coins'] },
  crypt_stalker:   { type: 'crypt_stalker', name: 'Crypt Weaver Spider', ...S('spider'), tint: 0x7e688f, maxHp: 35, ac: 5, thac0: 16, dmgMin: 4, dmgMax: 10, attackInterval: 2.0, xp: 195, scale: 1.48, drops: ['potion_green'] },
  shadow_acolyte:  { type: 'shadow_acolyte', name: 'Darkmoon Acolyte', ...S('lich'), tint: 0x8966b8, maxHp: 44, ac: 5, thac0: 15, dmgMin: 6, dmgMax: 13, attackInterval: 2.4, xp: 290, scale: 1.82, yOffset: 0.15, floating: true, undead: true, projectile: 'arcane', drops: ['potion_blue'] },

  // === 4. SUNKEN CISTERNS BIOME (10) ===
  bog_troll:       { type: 'bog_troll', name: 'Mossy Cistern Troll', ...S('troll'), tint: 0x5ca88a, maxHp: 60, ac: 4, thac0: 14, dmgMin: 7, dmgMax: 15, attackInterval: 2.3, xp: 360, scale: 2.0, drops: ['potion_green'] },
  slime_troll:     { type: 'slime_troll', name: 'Mire Scavenger Troll', ...S('troll'), tint: 0x7ca648, maxHp: 68, ac: 4, thac0: 14, dmgMin: 8, dmgMax: 16, attackInterval: 2.4, xp: 400, scale: 2.08, drops: ['potion_red'] },
  drowned_knight:  { type: 'drowned_knight', name: 'Drowned Sentinel', ...S('deathknight'), tint: 0x4b99b0, maxHp: 64, ac: 2, thac0: 13, dmgMin: 7, dmgMax: 15, attackInterval: 2.4, xp: 380, scale: 2.0, undead: true, drops: ['gold_coins'] },
  cistern_wraith:  { type: 'cistern_wraith', name: 'Tideborn Wraith', ...S('lich'), tint: 0x55d8f0, maxHp: 58, ac: 2, thac0: 13, dmgMin: 7, dmgMax: 16, attackInterval: 2.1, xp: 410, scale: 1.92, yOffset: 0.25, floating: true, undead: true, projectile: 'ice', drops: ['potion_blue'] },
  aquatic_spider:  { type: 'aquatic_spider', name: 'Sewer Widow Spider', ...S('spider'), tint: 0x4a828f, maxHp: 44, ac: 4, thac0: 15, dmgMin: 6, dmgMax: 12, attackInterval: 1.95, xp: 260, scale: 1.62, projectile: 'acid', drops: ['potion_green'] },
  frost_elemental: { type: 'frost_elemental', name: 'Brine Ice Elemental', ...S('elemental'), tint: 0x52c8ff, maxHp: 74, ac: 2, thac0: 13, dmgMin: 9, dmgMax: 17, attackInterval: 2.1, xp: 460, scale: 2.0, yOffset: 0.2, floating: true, projectile: 'ice', drops: ['potion_blue'] },
  cistern_hound:   { type: 'cistern_hound', name: 'Feral Aqueduct Hound', ...S('hellhound'), tint: 0x578ab0, maxHp: 40, ac: 5, thac0: 15, dmgMin: 5, dmgMax: 11, attackInterval: 2.2, xp: 220, scale: 1.56, drops: ['rations'] },
  sunken_guard:    { type: 'sunken_guard', name: 'Sunken Sluice Guard', ...S('guard'), tint: 0x5c807c, maxHp: 46, ac: 4, thac0: 15, dmgMin: 6, dmgMax: 12, attackInterval: 2.2, xp: 250, scale: 1.86, drops: ['arrows'] },
  marsh_mantis:    { type: 'marsh_mantis', name: 'Reed Stalker Mantis', ...S('mantis'), tint: 0x52b87b, maxHp: 56, ac: 3, thac0: 13, dmgMin: 7, dmgMax: 14, attackInterval: 1.9, xp: 340, scale: 1.95, drops: ['potion_green'] },
  oracle_gargoyle: { type: 'oracle_gargoyle', name: 'Aqueduct Gargoyle', ...S('gargoyle'), tint: 0x5f8fa8, maxHp: 62, ac: 2, thac0: 13, dmgMin: 7, dmgMax: 15, attackInterval: 2.0, xp: 370, scale: 1.92, drops: ['frost_orb_relic'] },

  // === 5. BLOODSTONE FOUNDRY BIOME (10) ===
  magma_golem:     { type: 'magma_golem', name: 'Magma Forge Golem', ...S('golem'), tint: 0xff7040, maxHp: 96, ac: 0, thac0: 12, dmgMin: 11, dmgMax: 22, attackInterval: 2.6, xp: 580, scale: 2.2, projectile: 'fire', drops: ['gold_coins'] },
  bronze_colossus: { type: 'bronze_colossus', name: 'Bronze Anvil Colossus', ...S('golem'), tint: 0xd9a84c, maxHp: 110, ac: -1, thac0: 11, dmgMin: 12, dmgMax: 23, attackInterval: 2.8, xp: 660, scale: 2.25, boss: true, drops: ['darkmoon_crown'] },
  cinder_demon:    { type: 'cinder_demon', name: 'Cinder Gargoyle', ...S('gargoyle'), tint: 0xd95f36, maxHp: 66, ac: 2, thac0: 13, dmgMin: 9, dmgMax: 16, attackInterval: 2.0, xp: 420, scale: 1.95, projectile: 'fire', drops: ['potion_red'] },
  ember_hound:     { type: 'ember_hound', name: 'Brimstone Hell Hound', ...S('hellhound'), tint: 0xff8022, maxHp: 50, ac: 4, thac0: 14, dmgMin: 7, dmgMax: 14, attackInterval: 2.1, xp: 310, scale: 1.65, projectile: 'fire', drops: ['potion_red'] },
  forge_knight:    { type: 'forge_knight', name: 'Scorched Death Knight', ...S('deathknight'), tint: 0xe66530, maxHp: 74, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 18, attackInterval: 2.2, xp: 490, scale: 2.05, undead: true, drops: ['scroll_fireball'] },
  lava_elemental:  { type: 'lava_elemental', name: 'Molten Core Elemental', ...S('elemental'), tint: 0xff4518, maxHp: 82, ac: 1, thac0: 12, dmgMin: 11, dmgMax: 21, attackInterval: 2.0, xp: 540, scale: 2.08, yOffset: 0.22, floating: true, projectile: 'fire', drops: ['scroll_fireball'] },
  soot_guard:      { type: 'soot_guard', name: 'Foundry Iron Guard', ...S('guard'), tint: 0x7a5c4f, maxHp: 54, ac: 3, thac0: 14, dmgMin: 7, dmgMax: 14, attackInterval: 2.2, xp: 310, scale: 1.9, drops: ['gold_coins'] },
  ash_troll:       { type: 'ash_troll', name: 'Slag-Hide Troll', ...S('troll'), tint: 0xa66448, maxHp: 76, ac: 3, thac0: 13, dmgMin: 9, dmgMax: 18, attackInterval: 2.3, xp: 440, scale: 2.1, drops: ['potion_red'] },
  furnace_spider:  { type: 'furnace_spider', name: 'Cinder Widow Spider', ...S('spider'), tint: 0xe0582b, maxHp: 52, ac: 3, thac0: 14, dmgMin: 7, dmgMax: 14, attackInterval: 1.9, xp: 320, scale: 1.65, projectile: 'fire', drops: ['potion_green'] },
  pyre_lich:       { type: 'pyre_lich', name: 'Pyre Arch-Lich', ...S('lich'), tint: 0xff9238, maxHp: 80, ac: 1, thac0: 12, dmgMin: 10, dmgMax: 20, attackInterval: 2.2, xp: 620, scale: 2.02, yOffset: 0.25, floating: true, undead: true, projectile: 'fire', drops: ['scroll_meteor'] },

  // === 6. SPIDERWEB UNDERDARK BIOME (10) ===
  drow_blade:      { type: 'drow_blade', name: 'Drow Blade Dancer', ...S('drow'), tint: 0xb380ff, maxHp: 64, ac: 2, thac0: 12, dmgMin: 9, dmgMax: 17, attackInterval: 1.85, xp: 450, scale: 1.92, drops: ['ruby_scimitar'] },
  drow_assassin:   { type: 'drow_assassin', name: 'House Vaelen Assassin', ...S('drow'), tint: 0x6280c7, maxHp: 58, ac: 1, thac0: 12, dmgMin: 10, dmgMax: 18, attackInterval: 1.75, xp: 470, scale: 1.88, drops: ['viper_crossbow'] },
  drow_captain:    { type: 'drow_captain', name: 'Drow War Captain', ...S('drow'), tint: 0xff6b88, maxHp: 84, ac: 0, thac0: 11, dmgMin: 11, dmgMax: 21, attackInterval: 1.9, xp: 620, scale: 2.02, drops: ['gold_coins', 'potion_red'] },
  drider_spider:   { type: 'drider_spider', name: 'Abyssal Silk Widow', ...S('spider'), tint: 0x9966ff, maxHp: 62, ac: 2, thac0: 13, dmgMin: 8, dmgMax: 16, attackInterval: 1.9, xp: 410, scale: 1.78, projectile: 'acid', drops: ['potion_green'] },
  phase_spider:    { type: 'phase_spider', name: 'Phase Shadow Spider', ...S('spider'), tint: 0x4de6ff, maxHp: 66, ac: 2, thac0: 12, dmgMin: 9, dmgMax: 17, attackInterval: 1.8, xp: 440, scale: 1.75, projectile: 'arcane', drops: ['potion_blue'] },
  illithid_elder:  { type: 'illithid_elder', name: 'Elder Mind Flayer', ...S('mindflayer'), tint: 0xc27bff, maxHp: 88, ac: 1, thac0: 11, dmgMin: 11, dmgMax: 21, attackInterval: 2.1, xp: 720, scale: 2.1, projectile: 'arcane', drops: ['dragonbone_staff'] },
  illithid_thrall: { type: 'illithid_thrall', name: 'Illithid Thrall Knight', ...S('deathknight'), tint: 0x9c66e0, maxHp: 74, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 18, attackInterval: 2.2, xp: 480, scale: 2.02, undead: true, drops: ['potion_blue'] },
  underdark_mantis:{ type: 'underdark_mantis', name: 'Obsidian Mantis Hunter', ...S('mantis'), tint: 0x8090d9, maxHp: 70, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 17, attackInterval: 1.8, xp: 460, scale: 2.05, drops: ['potion_green'] },
  shadow_gargoyle: { type: 'shadow_gargoyle', name: 'Obsidian Winged Horror', ...S('gargoyle'), tint: 0x62528f, maxHp: 72, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 18, attackInterval: 1.95, xp: 450, scale: 2.0, drops: ['gold_coins'] },
  void_lich:       { type: 'void_lich', name: 'Void Necromancer', ...S('lich'), tint: 0x7058ff, maxHp: 88, ac: 0, thac0: 11, dmgMin: 12, dmgMax: 22, attackInterval: 2.2, xp: 740, scale: 2.08, yOffset: 0.25, floating: true, undead: true, projectile: 'emerald', drops: ['scroll_disintegrate'] },

  // === 7. SILVER SANCTUM ELITE GUARD (7) ===
  sanctum_mantis:  { type: 'sanctum_mantis', name: 'Silver Temple Mantis', ...S('mantis'), tint: 0xc2d8ff, maxHp: 78, ac: 0, thac0: 11, dmgMin: 10, dmgMax: 19, attackInterval: 1.8, xp: 520, scale: 2.08, drops: ['potion_red'] },
  sanctum_golem:   { type: 'sanctum_golem', name: 'Runed Silver Golem', ...S('golem'), tint: 0xa8c8ff, maxHp: 115, ac: -1, thac0: 11, dmgMin: 12, dmgMax: 24, attackInterval: 2.5, xp: 720, scale: 2.2, drops: ['lion_tower_shield'] },
  sanctum_knight:  { type: 'sanctum_knight', name: 'Sanctum Death Lord', ...S('deathknight'), tint: 0xd9c2ff, maxHp: 90, ac: 0, thac0: 11, dmgMin: 11, dmgMax: 22, attackInterval: 2.1, xp: 640, scale: 2.08, undead: true, drops: ['angelic_halberd'] },
  eye_tyrant_kin:  { type: 'eye_tyrant_kin', name: 'Gauth Eye-Tyrant', ...S('beholder'), tint: 0xa680ff, maxHp: 96, ac: 1, thac0: 12, dmgMin: 9, dmgMax: 18, attackInterval: 2.3, xp: 760, scale: 1.65, yOffset: 0.35, floating: true, projectile: 'beholder', drops: ['potion_blue'] },
  astral_flayer:   { type: 'astral_flayer', name: 'Astral Mind Flayer', ...S('mindflayer'), tint: 0x6ce8ff, maxHp: 94, ac: 0, thac0: 11, dmgMin: 12, dmgMax: 22, attackInterval: 2.0, xp: 790, scale: 2.12, projectile: 'lightning', drops: ['scroll_meteor'] },
  sanctum_lich:    { type: 'sanctum_lich', name: 'High Lich of Darkmoon', ...S('lich'), tint: 0x66f0ff, maxHp: 105, ac: -1, thac0: 10, dmgMin: 13, dmgMax: 24, attackInterval: 2.1, xp: 880, scale: 2.1, yOffset: 0.25, floating: true, undead: true, projectile: 'emerald', drops: ['scroll_disintegrate'] },
  star_elemental:  { type: 'star_elemental', name: 'Arcane Nova Elemental', ...S('elemental'), tint: 0xb380ff, maxHp: 92, ac: 0, thac0: 11, dmgMin: 11, dmgMax: 22, attackInterval: 2.0, xp: 680, scale: 2.08, yOffset: 0.22, floating: true, projectile: 'arcane', drops: ['potion_blue'] }
};
