// Complete D&D 2e Item Catalog (36 Ultra-HD Illustrated Items & Legendary Relics)

export const ITEMS = {
  longsword: {
    id: 'longsword',
    name: 'Steel Longsword',
    icon: '/assets/items/sword.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 4,
    dmgMax: 11,
    hitBonus: 1,
    cooldown: 1.5,
    range: 'melee',
    desc: 'Balanced forged steel blade (1d8+3).'
  },
  battle_axe: {
    id: 'battle_axe',
    name: 'Dwarven Battle Axe',
    icon: '/assets/items/axe.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 6,
    dmgMax: 15,
    hitBonus: 1,
    cooldown: 1.85,
    range: 'melee',
    desc: 'Heavy twin-bladed dwarven axe (1d10+5).'
  },
  spiked_mace: {
    id: 'spiked_mace',
    name: 'Blessed Iron Mace',
    icon: '/assets/items/mace.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 5,
    dmgMax: 12,
    hitBonus: 1,
    cooldown: 1.6,
    range: 'melee',
    undeadBonus: 5,
    desc: 'Crushing mace effective against skeletal undead (+5 vs Undead).'
  },
  silver_dagger: {
    id: 'silver_dagger',
    name: 'Silver Dagger +1',
    icon: '/assets/items/dagger.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    dmgMin: 4,
    dmgMax: 9,
    hitBonus: 2,
    cooldown: 1.05,
    range: 'melee',
    desc: 'Fast silvered dagger ideal for dual-wielding strikes.'
  },
  flaming_runeblade: {
    id: 'flaming_runeblade',
    name: 'Sunfire Runeblade +3',
    icon: '/assets/items/runeblade.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 11,
    dmgMax: 22,
    hitBonus: 3,
    cooldown: 1.35,
    range: 'melee',
    undeadBonus: 6,
    desc: 'Legendary enchanted flame blade (+3 hit, scorching radiant strikes).'
  },
  frost_greatsword: {
    id: 'frost_greatsword',
    name: 'Frostbrand Greatsword +4',
    icon: '/assets/items/frostblade.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 14,
    dmgMax: 27,
    hitBonus: 4,
    cooldown: 1.5,
    range: 'melee',
    desc: 'Glacial silver greatsword forged in the Sunken Cisterns (+4 Hit, devastating vs fire foes).'
  },
  forge_warhammer: {
    id: 'forge_warhammer',
    name: 'Bloodstone Warhammer +4',
    icon: '/assets/items/warhammer.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 15,
    dmgMax: 29,
    hitBonus: 4,
    cooldown: 1.75,
    range: 'melee',
    undeadBonus: 8,
    desc: 'Molten-gold warhammer blessed by Thane Grimrock (+8 vs Undead & Golems).'
  },
  ruby_scimitar: {
    id: 'ruby_scimitar',
    name: 'Crimson Fang Scimitar +4',
    icon: '/assets/items/ruby_scimitar.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 13,
    dmgMax: 25,
    hitBonus: 4,
    cooldown: 1.15,
    range: 'melee',
    desc: 'Razor-swift ruby-bladed elven scimitar capable of blindingly fast strikes.'
  },
  angelic_halberd: {
    id: 'angelic_halberd',
    name: 'Dawnwing Halberd +5',
    icon: '/assets/items/halberd.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 17,
    dmgMax: 33,
    hitBonus: 5,
    cooldown: 1.7,
    range: 'melee',
    undeadBonus: 10,
    desc: 'Sacred winged polearm forged to shatter demons and aberrations (+10 vs Undead).'
  },
  viper_crossbow: {
    id: 'viper_crossbow',
    name: 'Viperfang Crossbow +3',
    icon: '/assets/items/crossbow.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 12,
    dmgMax: 22,
    hitBonus: 3,
    cooldown: 1.55,
    range: 'ranged',
    usesArrows: true,
    projectile: 'acid',
    desc: 'Underdark venomous crossbow that launches acidic bolts from any row.'
  },
  dragonbone_staff: {
    id: 'dragonbone_staff',
    name: 'Staff of the Archmagi +4',
    icon: '/assets/items/archstaff.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 13,
    dmgMax: 24,
    hitBonus: 4,
    cooldown: 1.45,
    range: 'ranged',
    projectile: 'lightning',
    desc: 'Dragonbone archmage staff radiating raw amethyst lightning bolts.'
  },
  mage_wand: {
    id: 'mage_wand',
    name: 'Sapphire Wand of Bolts',
    icon: '/assets/items/wand.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    dmgMin: 6,
    dmgMax: 13,
    hitBonus: 3,
    cooldown: 1.7,
    range: 'ranged',
    projectile: 'arcane',
    desc: 'Fires crackling bolts of arcane force from any party row.'
  },
  oak_shortbow: {
    id: 'oak_shortbow',
    name: 'Elven Shortbow +1',
    icon: '/assets/items/bow.png',
    type: 'weapon',
    slots: ['mainHand', 'offHand'],
    dmgMin: 6,
    dmgMax: 14,
    hitBonus: 2,
    cooldown: 1.65,
    range: 'ranged',
    usesArrows: true,
    projectile: 'arrow',
    desc: 'Fires arrows from back or front row. Uses Quiver arrows if stocked.'
  },
  arrows: {
    id: 'arrows',
    name: 'Crimson Arrows',
    icon: '/assets/items/arrows.png',
    type: 'ammo',
    slots: ['quiver', 'belt0', 'belt1', 'belt2'],
    stackable: true,
    qty: 12,
    desc: 'Fine steel-tipped arrows for bows & crossbows. Equip in Quiver.'
  },
  knight_shield: {
    id: 'knight_shield',
    name: 'Darkmoon Crest Shield',
    icon: '/assets/items/shield.png',
    type: 'shield',
    slots: ['offHand', 'mainHand'],
    acBonus: 2,
    desc: 'Steel round shield emblazoned with cobalt ward (+2 AC).'
  },
  lion_tower_shield: {
    id: 'lion_tower_shield',
    name: 'Lionheart Aegis Shield +4',
    icon: '/assets/items/tower_shield.png',
    type: 'shield',
    slots: ['offHand', 'mainHand'],
    acBonus: 4,
    hpBonus: 12,
    desc: 'Royal golden paladin tower shield (+4 AC, +12 Max HP).'
  },
  holy_ankh: {
    id: 'holy_ankh',
    name: 'Golden Holy Symbol',
    icon: '/assets/items/ankh.png',
    type: 'focus',
    castClass: 'cleric',
    slots: ['mainHand', 'offHand'],
    desc: 'Click in combat to open Cleric Prayer Book (Bless, Heal, Turn Undead, Sunbeam).'
  },
  spellbook: {
    id: 'spellbook',
    name: 'Arcane Spellbook',
    icon: '/assets/items/spellbook.png',
    type: 'focus',
    castClass: 'mage',
    slots: ['mainHand', 'offHand'],
    desc: 'Click in combat to open Wizard Grimoire (Magic Missile, Fireball, Cone of Cold, Meteor).'
  },
  frost_orb_relic: {
    id: 'frost_orb_relic',
    name: 'Orb of Winter Lore',
    icon: '/assets/items/frost_orb.png',
    type: 'jewelry',
    slots: ['neck', 'offHand'],
    acBonus: 3,
    hpBonus: 15,
    desc: 'Sacred relic of Elder Morvath (+3 AC, +15 Max HP).'
  },
  scroll_fireball: {
    id: 'scroll_fireball',
    name: 'Scroll of Fireball',
    icon: '/assets/items/scroll.png',
    type: 'scroll',
    spellId: 'fireball',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    desc: 'Single-use arcane scroll: unleashes an explosive 3D Fireball!'
  },
  scroll_disintegrate: {
    id: 'scroll_disintegrate',
    name: 'Scroll of Disintegrate',
    icon: '/assets/items/scroll.png',
    type: 'scroll',
    spellId: 'disintegrate',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    desc: 'Ancient 6th-circle scroll dealing devastating arcane damage to bosses!'
  },
  scroll_meteor: {
    id: 'scroll_meteor',
    name: 'Scroll of Meteor Swarm',
    icon: '/assets/items/scroll.png',
    type: 'scroll',
    spellId: 'meteor_swarm',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    desc: 'Apocalyptic 6th-circle scroll raining fire across all foes ahead!'
  },
  knight_helmet: {
    id: 'knight_helmet',
    name: 'Tempered Steel Helm',
    icon: '/assets/items/helmet.png',
    type: 'armor',
    slots: ['head'],
    acBonus: 2,
    desc: 'Forged visor helmet (+2 AC).'
  },
  plate_armor: {
    id: 'plate_armor',
    name: 'Dwarven Plate Cuirass',
    icon: '/assets/items/armor.png',
    type: 'armor',
    slots: ['chest'],
    acBonus: 4,
    desc: 'Masterwork fluted steel plate (+4 AC).'
  },
  leather_boots: {
    id: 'leather_boots',
    name: 'Boots of Striding',
    icon: '/assets/items/boots.png',
    type: 'armor',
    slots: ['feet'],
    acBonus: 1,
    desc: 'Reinforced dungeon boots (+1 AC).'
  },
  amber_amulet: {
    id: 'amber_amulet',
    name: 'Amulet of Warding',
    icon: '/assets/items/amulet.png',
    type: 'jewelry',
    slots: ['neck'],
    acBonus: 2,
    hpBonus: 10,
    desc: 'Radiant amber pendant (+2 AC, +10 Max HP).'
  },
  ring_emerald: {
    id: 'ring_emerald',
    name: 'Ring of Protection +2',
    icon: '/assets/items/ring_emerald.png',
    type: 'jewelry',
    slots: ['ring0', 'ring1'],
    acBonus: 2,
    desc: 'Emerald signet warding off blows (+2 AC).'
  },
  ring_ruby: {
    id: 'ring_ruby',
    name: 'Ring of Might',
    icon: '/assets/items/ring_ruby.png',
    type: 'jewelry',
    slots: ['ring0', 'ring1'],
    dmgBonus: 3,
    hitBonus: 1,
    desc: 'Ruby ring empowering weapon strikes (+1 Hit, +3 Damage).'
  },
  potion_red: {
    id: 'potion_red',
    name: 'Potion of Extra Healing',
    icon: '/assets/items/potion_red.png',
    type: 'consumable',
    effect: 'heal',
    amount: 32,
    slots: ['belt0', 'belt1', 'belt2', 'mainHand', 'offHand'],
    desc: 'Restores 32 HP instantly. Right-click or drop on portrait to drink.'
  },
  potion_green: {
    id: 'potion_green',
    name: 'Elixir of Antidote & Vigor',
    icon: '/assets/items/potion_green.png',
    type: 'consumable',
    effect: 'antidote',
    amount: 20,
    slots: ['belt0', 'belt1', 'belt2', 'mainHand', 'offHand'],
    desc: 'Cures poison and restores 20 HP + 25% Food.'
  },
  potion_blue: {
    id: 'potion_blue',
    name: 'Potion of Arcane Clarity',
    icon: '/assets/items/potion_blue.png',
    type: 'consumable',
    effect: 'mana',
    slots: ['belt0', 'belt1', 'belt2', 'mainHand', 'offHand'],
    desc: 'Refreshes memorized spells for this caster immediately.'
  },
  rations: {
    id: 'rations',
    name: 'Iron Dungeon Rations',
    icon: '/assets/items/rations.png',
    type: 'food',
    foodAmount: 45,
    slots: ['belt0', 'belt1', 'belt2'],
    desc: 'Restores 45% Food & 6 HP. Click Plate icon or Right-click to eat.'
  },
  key_iron: {
    id: 'key_iron',
    name: 'Iron Cell Key',
    icon: '/assets/items/key_iron.png',
    type: 'key',
    keyId: 'iron_cell',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    desc: 'Heavy skeleton key that unlocks the Mossy Prison Cell holding Prince Keirgar.'
  },
  key_moonstone: {
    id: 'key_moonstone',
    name: 'Moonstone Sanctum Key',
    icon: '/assets/items/key_moonstone.png',
    type: 'key',
    keyId: 'moonstone',
    slots: ['mainHand', 'offHand', 'belt0', 'belt1', 'belt2'],
    desc: 'Crescent silver-sapphire key unlocking deeper vault gates across Darkmoon.'
  },
  kenku_egg: {
    id: 'kenku_egg',
    name: 'Speckled Kenku Egg',
    icon: '/assets/items/kenku_egg.png',
    type: 'quest',
    slots: ['mainHand', 'offHand'],
    desc: 'Prized by Darkmoon Drow patrols—may grant safe passage without bloodshed.'
  },
  darkmoon_crown: {
    id: 'darkmoon_crown',
    name: 'Crown of Darkmoon',
    icon: '/assets/items/darkmoon_crown.png',
    type: 'jewelry',
    slots: ['head'],
    acBonus: 4,
    hpBonus: 20,
    hitBonus: 2,
    dmgBonus: 3,
    desc: 'Lost golden crown of the Dwarven Kings (+4 AC, +20 HP, +2 Hit, +3 Dmg).'
  },
  gold_coins: {
    id: 'gold_coins',
    name: 'Pouch of Gold & Gems',
    icon: '/assets/items/gold.png',
    type: 'treasure',
    value: 250,
    slots: [],
    desc: '250 gold sovereigns and uncut dungeon jewels.'
  },
  darkmoon_orb: {
    id: 'darkmoon_orb',
    name: 'The Darkmoon Crystal Orb',
    icon: '/assets/items/darkmoon_orb.png',
    type: 'quest',
    slots: ['mainHand', 'offHand'],
    desc: 'Ancient relic of immense power guarded by the Beholder Overlord.'
  }
};

export function createItemInstance(itemId, overrides = {}) {
  const def = ITEMS[itemId];
  if (!def) return null;
  return {
    uid: `${itemId}_${Math.random().toString(36).slice(2, 9)}`,
    itemId,
    qty: def.qty || 1,
    ...overrides
  };
}
