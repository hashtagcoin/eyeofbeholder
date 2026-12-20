// Expanded Eye of Darkmoon Cleric & Mage Spells (30+ Classic D&D Spells across Circles 1-6)

export const SPELLS = {
  // === CLERIC SPELLS ===
  bless: {
    id: 'bless',
    name: 'BLESS',
    school: 'cleric',
    circle: 1,
    kind: 'buff',
    buff: 'bless',
    duration: 50,
    sound: 'holy',
    desc: 'Blesses entire party (+2 Hit, +2 Damage) for 50s.'
  },
  cure_light: {
    id: 'cure_light',
    name: 'CURE LIGHT WNDS',
    school: 'cleric',
    circle: 1,
    kind: 'heal_party_lowest',
    amount: 20,
    sound: 'heal',
    desc: 'Heals the most wounded hero for 20 HP.'
  },
  protect_evil: {
    id: 'protect_evil',
    name: 'PROTECT EVIL',
    school: 'cleric',
    circle: 1,
    kind: 'buff',
    buff: 'ward',
    duration: 50,
    sound: 'holy',
    desc: 'Shields the party against evil foes (+2 AC) for 50s.'
  },
  remove_fear: {
    id: 'remove_fear',
    name: 'REMOVE FEAR',
    school: 'cleric',
    circle: 1,
    kind: 'heal_all',
    amount: 10,
    sound: 'holy',
    desc: 'Bolsters party courage and restores 10 HP each.'
  },
  aid: {
    id: 'aid',
    name: 'AID',
    school: 'cleric',
    circle: 2,
    kind: 'heal_all',
    amount: 18,
    sound: 'heal',
    desc: 'Infuses all heroes with divine vigor (+18 HP each).'
  },
  hold_person: {
    id: 'hold_person',
    name: 'HOLD PERSON',
    school: 'cleric',
    circle: 2,
    kind: 'stun_front',
    duration: 6.5,
    dmgMin: 8,
    dmgMax: 15,
    sound: 'holy',
    desc: 'Paralyzes enemies ahead for 6.5s and deals 8-15 radiant damage.'
  },
  spiritual_hammer: {
    id: 'spiritual_hammer',
    name: 'SPIRIT HAMMER',
    school: 'cleric',
    circle: 2,
    kind: 'single_damage',
    dmgMin: 18,
    dmgMax: 30,
    projectile: 'holy',
    sound: 'holy',
    desc: 'Hurls a glowing hammer of pure faith (18-30 damage).'
  },
  turn_undead: {
    id: 'turn_undead',
    name: 'TURN UNDEAD',
    school: 'cleric',
    circle: 3,
    kind: 'aoe_undead',
    dmgMin: 28,
    dmgMax: 48,
    nonUndeadMin: 12,
    nonUndeadMax: 20,
    sound: 'holy',
    desc: 'Sears undead foes ahead with holy fire (28-48 dmg vs Undead, stuns 4.5s).'
  },
  cure_serious: {
    id: 'cure_serious',
    name: 'CURE SERIOUS',
    school: 'cleric',
    circle: 3,
    kind: 'heal_party_lowest',
    amount: 42,
    sound: 'heal',
    desc: 'Restores 42 HP to the most injured hero.'
  },
  call_lightning: {
    id: 'call_lightning',
    name: 'CALL LIGHTNING',
    school: 'cleric',
    circle: 3,
    kind: 'aoe_damage',
    dmgMin: 24,
    dmgMax: 38,
    projectile: 'lightning',
    sound: 'thunder',
    desc: 'Summons thunderbolts down onto every enemy ahead (24-38 dmg).'
  },
  prayer: {
    id: 'prayer',
    name: 'PRAYER',
    school: 'cleric',
    circle: 4,
    kind: 'buff',
    buff: 'bless',
    duration: 75,
    sound: 'holy',
    desc: 'Long-lasting divine favor (+2 Hit, +2 Damage) for entire party.'
  },
  neutralize_poison: {
    id: 'neutralize_poison',
    name: 'CURE POISON',
    school: 'cleric',
    circle: 4,
    kind: 'heal_all',
    amount: 28,
    sound: 'heal',
    desc: 'Purges toxins and restores 28 HP to every living hero.'
  },
  flame_strike: {
    id: 'flame_strike',
    name: 'FLAME STRIKE',
    school: 'cleric',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 32,
    dmgMax: 52,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Calls down a roaring pillar of holy fire (32-52 damage to all foes ahead).'
  },
  blade_barrier: {
    id: 'blade_barrier',
    name: 'BLADE BARRIER',
    school: 'cleric',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 30,
    dmgMax: 48,
    projectile: 'holy',
    sound: 'holy',
    desc: 'Conjures spinning divine blades slicing every enemy ahead.'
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
  sunbeam: {
    id: 'sunbeam',
    name: 'SUNBEAM',
    school: 'cleric',
    circle: 6,
    kind: 'aoe_undead',
    dmgMin: 48,
    dmgMax: 74,
    nonUndeadMin: 32,
    nonUndeadMax: 48,
    projectile: 'holy',
    sound: 'holy',
    desc: 'Blinding lance of solar fury vaporizes undead and blinds all foes!'
  },

  // === MAGE SPELLS ===
  magic_missile: {
    id: 'magic_missile',
    name: 'MAGIC MISSILE',
    school: 'mage',
    circle: 1,
    kind: 'single_damage',
    dmgMin: 14,
    dmgMax: 23,
    projectile: 'arcane',
    sound: 'arcane',
    desc: 'Launches three unerring arcane force darts (14-23 damage).'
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
    dmgMin: 13,
    dmgMax: 21,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Fan of scorching flame hits all foes in front tile (13-21 dmg).'
  },
  shield_ward: {
    id: 'shield_ward',
    name: 'ARCANE SHIELD',
    school: 'mage',
    circle: 1,
    kind: 'buff',
    buff: 'ward',
    duration: 70,
    sound: 'arcane',
    desc: 'Projects a shimmering barrier deflecting blows (+2 AC).'
  },
  acid_arrow: {
    id: 'acid_arrow',
    name: 'ACID ARROW',
    school: 'mage',
    circle: 2,
    kind: 'single_damage',
    dmgMin: 20,
    dmgMax: 32,
    projectile: 'acid',
    sound: 'arcane',
    desc: 'Conjures a searing emerald arrow of acid (20-32 dmg).'
  },
  web_bind: {
    id: 'web_bind',
    name: 'WEB',
    school: 'mage',
    circle: 2,
    kind: 'stun_front',
    duration: 7.5,
    dmgMin: 6,
    dmgMax: 14,
    projectile: 'emerald',
    sound: 'spider',
    desc: 'Ensnares enemies ahead in thick magical webs for 7.5s!'
  },
  fireball: {
    id: 'fireball',
    name: 'FIREBALL',
    school: 'mage',
    circle: 3,
    kind: 'aoe_damage',
    dmgMin: 30,
    dmgMax: 50,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Hurls an explosive fireball down the corridor (30-50 dmg to all foes in tile).'
  },
  haste: {
    id: 'haste',
    name: 'HASTE',
    school: 'mage',
    circle: 3,
    kind: 'buff',
    buff: 'haste',
    duration: 40,
    sound: 'arcane',
    desc: 'Doubles party attack speed for 40s!'
  },
  ice_storm: {
    id: 'ice_storm',
    name: 'ICE STORM',
    school: 'mage',
    circle: 4,
    kind: 'aoe_damage',
    dmgMin: 28,
    dmgMax: 44,
    projectile: 'ice',
    sound: 'thunder',
    desc: 'Crushing hailstones batter and slow enemies ahead (28-44 dmg).'
  },
  cone_of_cold: {
    id: 'cone_of_cold',
    name: 'CONE OF COLD',
    school: 'mage',
    circle: 4,
    kind: 'aoe_damage',
    dmgMin: 34,
    dmgMax: 54,
    projectile: 'ice',
    sound: 'arcane',
    desc: 'Freezing arctic blast sears every foe ahead (34-54 dmg).'
  },
  chain_lightning: {
    id: 'chain_lightning',
    name: 'CHAIN LIGHTNING',
    school: 'mage',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 40,
    dmgMax: 64,
    projectile: 'lightning',
    sound: 'thunder',
    desc: 'Arcing bolts of lightning sear every monster ahead (40-64 dmg).'
  },
  cloudkill: {
    id: 'cloudkill',
    name: 'CLOUDKILL',
    school: 'mage',
    circle: 5,
    kind: 'aoe_damage',
    dmgMin: 36,
    dmgMax: 58,
    projectile: 'acid',
    sound: 'spider',
    desc: 'Billowing emerald vapor poisons and dissolves enemies ahead.'
  },
  disintegrate: {
    id: 'disintegrate',
    name: 'DISINTEGRATE',
    school: 'mage',
    circle: 6,
    kind: 'single_damage',
    dmgMin: 65,
    dmgMax: 95,
    projectile: 'emerald',
    sound: 'arcane',
    desc: 'Devastating green beam of annihilation (65-95 dmg to target).'
  },
  meteor_swarm: {
    id: 'meteor_swarm',
    name: 'METEOR SWARM',
    school: 'mage',
    circle: 6,
    kind: 'aoe_damage',
    dmgMin: 58,
    dmgMax: 86,
    projectile: 'fire',
    sound: 'fire',
    desc: 'Cataclysmic volley of blazing meteors obliterating all foes ahead!'
  }
};

export function getDefaultSpellSlots(school) {
  if (school === 'cleric') {
    return {
      1: ['bless', 'bless', 'cure_light', 'cure_light', 'protect_evil', 'remove_fear'],
      2: ['aid', 'aid', 'hold_person', 'spiritual_hammer'],
      3: ['turn_undead', 'turn_undead', 'cure_serious', 'call_lightning'],
      4: ['prayer', 'cure_serious', 'neutralize_poison'],
      5: ['flame_strike', 'blade_barrier'],
      6: ['heal_full', 'sunbeam']
    };
  }
  return {
    1: ['magic_missile', 'magic_missile', 'burning_hands', 'armor', 'shield_ward'],
    2: ['acid_arrow', 'acid_arrow', 'web_bind', 'magic_missile'],
    3: ['fireball', 'fireball', 'haste', 'call_lightning'],
    4: ['ice_storm', 'cone_of_cold', 'fireball'],
    5: ['chain_lightning', 'cloudkill'],
    6: ['disintegrate', 'meteor_swarm']
  };
}
