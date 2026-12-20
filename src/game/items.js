// Complete D&D 2e Item Catalog mapped to Ultra-HD Nano Banana Assets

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
    desc: 'Fine steel-tipped arrows for bows. Equip in Quiver.'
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
  holy_ankh: {
    id: 'holy_ankh',
    name: 'Golden Holy Symbol',
    icon: '/assets/items/ankh.png',
    type: 'focus',
    castClass: 'cleric',
    slots: ['mainHand', 'offHand'],
    desc: 'Click in combat to open Cleric Prayer Book (Bless, Heal, Turn Undead).'
  },
  spellbook: {
    id: 'spellbook',
    name: 'Arcane Spellbook',
    icon: '/assets/items/spellbook.png',
    type: 'focus',
    castClass: 'mage',
    slots: ['mainHand', 'offHand'],
    desc: 'Click in combat to open Wizard Grimoire (Magic Missile, Fireball, Haste).'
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
    amount: 28,
    slots: ['belt0', 'belt1', 'belt2', 'mainHand', 'offHand'],
    desc: 'Restores 28 HP instantly. Right-click or drop on portrait to drink.'
  },
  potion_green: {
    id: 'potion_green',
    name: 'Elixir of Antidote & Vigor',
    icon: '/assets/items/potion_green.png',
    type: 'consumable',
    effect: 'antidote',
    amount: 16,
    slots: ['belt0', 'belt1', 'belt2', 'mainHand', 'offHand'],
    desc: 'Cures poison and restores 16 HP + 25% Food.'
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
    desc: 'Restores 45% Food & 5 HP. Click Plate icon or Right-click to eat.'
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
    desc: 'Crescent silver-sapphire key unlocking the Grand Gate to Level 2: The Silver Sanctum.'
  },
  kenku_egg: {
    id: 'kenku_egg',
    name: 'Speckled Kenku Egg',
    icon: '/assets/items/kenku_egg.png',
    type: 'quest',
    slots: ['mainHand', 'offHand'],
    desc: 'Prized by Darkmoon Drow patrols—may grant safe passage without bloodshed.'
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
