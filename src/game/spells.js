// Authentic Eye of the Beholder Cleric & Mage Spells (Circles 1-6)

export const SPELLS = {
  // === CLERIC SPELLS ===
  bless: {
    id: 'bless',
    name: 'BLESS',
    school: 'cleric',
    circle: 1,
    kind: 'buff',
    buff: 'bless',
    duration: 45,
    sound: 'holy',
    desc: 'Blesses entire party (+2 Hit, +2 Damage) for 45s.'
  },
  cure_light: {
    id: 'cure_light',
    name: 'CURE LIGHT WNDS',
    school: 'cleric',
    circle: 1,
    kind: 'heal_party_lowest',
    amount: 18,
    sound: 'heal',
    desc: 'Heals the most wounded hero for 18 HP.'
  },
  protect_evil: {
    id: 'protect_evil',
    name: 'PROTECT EVIL',
    school: 'cleric',
    circle: 1,
    kind: 'buff',
    buff: 'ward',
    duration: 45,
    sound: 'holy',
    desc: 'Shields the party against evil foes (+2 AC) for 45s.'
  },
  aid: {
    id: 'aid',
    name: 'AID',
    school: 'cleric',
    circle: 2,
    kind: 'heal_all',
    amount: 14,
    sound: 'heal',
    desc: 'Infuses all heroes with divine vigor (+14 HP each).'
  },
  hold_person: {
    id: 'hold_person',
    name: 'HOLD PERSON',
    school: 'cleric',
    circle: 2,
    kind: 'stun_front',
    duration: 6,
    dmgMin: 6,
    dmgMax: 12,
    sound: 'holy',
    desc: 'Paralyzes enemies ahead for 6s and deals 6-12 radiant damage.'
  },
  turn_undead: {
    id: 'turn_undead',
    name: 'TURN UNDEAD',
    school: 'cleric',
    circle: 3,
    kind: 'aoe_undead',
    dmgMin: 24,
    dmgMax: 42,
    nonUndeadMin: 10,
    nonUndeadMax: 18,
    sound: 'holy',
    desc: 'Sears undead foes ahead with holy fire (24-42 dmg vs Undead, stuns 4s).'
  },
  cure_serious: {
    id: 'cure_serious',
    name: 'CURE SERIOUS',
    school: 'cleric',
    circle: 3,
    kind: 'heal_party_lowest',
    amount: 34,
    sound: 'heal',
    desc: 'Restores 34 HP to the most injured hero.'
  },
  prayer: {
    id: 'prayer',
    name: 'PRAYER',
    school: 'cleric',
    circle: 4,
    kind: 'buff',
    buff: 'bless',
    duration: 65,
    sound: 'holy',
    desc: 'Long-lasting divine favor (+3 Hit, +3 Damage) for entire party.'
  },
  flame_strike: {
    id: 'flame_strike',
    name: 'FLAME STRIKE',
    school: 'cleric',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 26,
    dmgMax: 42,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Calls down a roaring pillar of holy fire (26-42 damage to all foes ahead).'
  },
  heal_full: {
    id: 'heal_full',
    name: 'HEAL',
    school: 'cleric',
    circle: 6,
    kind: 'heal_all',
    amount: 99,
    sound: 'heal',
    desc: 'Miraculously restores every living party member to full HP!'
  },

  // === MAGE SPELLS ===
  magic_missile: {
    id: 'magic_missile',
    name: 'MAGIC MISSILE',
    school: 'mage',
    circle: 1,
    kind: 'single_damage',
    dmgMin: 13,
    dmgMax: 21,
    projectile: 'arcane',
    sound: 'arcane',
    desc: 'Launches three unerring arcane force darts (13-21 damage).'
  },
  armor: {
    id: 'armor',
    name: 'ARMOR',
    school: 'mage',
    circle: 1,
    kind: 'buff',
    buff: 'ward',
    duration: 60,
    sound: 'arcane',
    desc: 'Surrounds the party in arcane force plating (+2 AC) for 60s.'
  },
  burning_hands: {
    id: 'burning_hands',
    name: 'BURNING HANDS',
    school: 'mage',
    circle: 1,
    kind: 'aoe_damage',
    dmgMin: 11,
    dmgMax: 18,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Fan of scorching flame hits all foes in front tile (11-18 dmg).'
  },
  acid_arrow: {
    id: 'acid_arrow',
    name: 'ACID ARROW',
    school: 'mage',
    circle: 2,
    kind: 'single_damage',
    dmgMin: 18,
    dmgMax: 28,
    projectile: 'acid',
    sound: 'arcane',
    desc: 'Conjures a searing emerald arrow of acid (18-28 dmg).'
  },
  fireball: {
    id: 'fireball',
    name: 'FIREBALL',
    school: 'mage',
    circle: 3,
    kind: 'aoe_damage',
    dmgMin: 26,
    dmgMax: 44,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Hurls an explosive fireball down the corridor (26-44 dmg to all foes in tile).'
  },
  haste: {
    id: 'haste',
    name: 'HASTE',
    school: 'mage',
    circle: 3,
    kind: 'buff',
    buff: 'haste',
    duration: 35,
    sound: 'arcane',
    desc: 'Doubles party attack speed for 35s!'
  },
  ice_storm: {
    id: 'ice_storm',
    name: 'ICE STORM',
    school: 'mage',
    circle: 4,
    kind: 'aoe_damage',
    dmgMin: 24,
    dmgMax: 38,
    projectile: 'ice',
    sound: 'arcane',
    desc: 'Crushing hailstones batter and slow enemies ahead (24-38 dmg).'
  },
  chain_lightning: {
    id: 'chain_lightning',
    name: 'CHAIN LIGHTNING',
    school: 'mage',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 34,
    dmgMax: 52,
    projectile: 'lightning',
    sound: 'arcane',
    desc: 'Arcing bolts of lightning sear every monster ahead (34-52 dmg).'
  },
  disintegrate: {
    id: 'disintegrate',
    name: 'DISINTEGRATE',
    school: 'mage',
    circle: 6,
    kind: 'single_damage',
    dmgMin: 55,
    dmgMax: 80,
    projectile: 'emerald',
    sound: 'arcane',
    desc: 'Devastating green beam of annihilation (55-80 dmg to target).'
  }
};

export function getDefaultSpellSlots(school) {
  if (school === 'cleric') {
    return {
      1: ['bless', 'bless', 'cure_light', 'cure_light', 'cure_light', 'protect_evil'],
      2: ['aid', 'aid', 'hold_person'],
      3: ['turn_undead', 'turn_undead', 'cure_serious'],
      4: ['prayer', 'cure_serious'],
      5: ['flame_strike'],
      6: ['heal_full']
    };
  }
  return {
    1: ['magic_missile', 'magic_missile', 'magic_missile', 'burning_hands', 'armor'],
    2: ['acid_arrow', 'acid_arrow', 'magic_missile'],
    3: ['fireball', 'fireball', 'haste'],
    4: ['ice_storm', 'fireball'],
    5: ['chain_lightning'],
    6: ['disintegrate']
  };
}
