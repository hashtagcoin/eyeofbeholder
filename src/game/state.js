import { ITEMS, createItemInstance } from './items.js';
import { SPELLS, getDefaultSpellSlots } from './spells.js';
import { LEVELS, ENEMY_TEMPLATES } from './levels.js';
import { DIR_DX, DIR_DY } from '../engine/Dungeon3D.js';
import { audio } from './audio.js';

const SAVE_KEY = 'eye_of_darkmoon_save_v1';

function roll(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeHero(cfg) {
  const backpack = new Array(14).fill(null);
  (cfg.startingBackpack || []).forEach((itemId, idx) => {
    if (idx < 14) backpack[idx] = createItemInstance(itemId);
  });
  const equip = {
    head: null,
    neck: null,
    quiver: null,
    chest: null,
    belt0: null,
    belt1: null,
    belt2: null,
    mainHand: null,
    offHand: null,
    ring0: null,
    ring1: null,
    feet: null
  };
  for (const [slot, itemId] of Object.entries(cfg.startingEquip || {})) {
    equip[slot] = createItemInstance(itemId);
  }
  return {
    id: cfg.id,
    name: cfg.name,
    race: cfg.race,
    className: cfg.className,
    portrait: cfg.portrait,
    level: cfg.level || 4,
    xp: cfg.xp || 3200,
    baseMaxHp: cfg.maxHp,
    hp: cfg.maxHp,
    food: cfg.food ?? 92,
    baseAc: cfg.baseAc,
    baseThac0: cfg.thac0,
    stats: cfg.stats,
    casterSchool: cfg.casterSchool || null,
    spells: cfg.casterSchool ? getDefaultSpellSlots(cfg.casterSchool) : null,
    equip,
    backpack,
    poisoned: false,
    // Combat cooldowns & visual starburst badges per hand + damage taken badge
    mainCd: 0,
    mainCdMax: 1.5,
    offCd: 0,
    offCdMax: 1.5,
    mainBadge: null,  // { text, color:'green'|'red', timer }
    offBadge: null,
    hurtBadge: null
  };
}

export function createInitialParty() {
  return [
    makeHero({
      id: 'yoruth',
      name: 'YORUTH',
      race: 'Mountain Dwarf',
      className: 'Fighter',
      portrait: '/assets/portraits/yoruth.png',
      maxHp: 56,
      baseAc: 4,
      thac0: 15,
      stats: { STR: 18, DEX: 13, CON: 17, INT: 10, WIS: 11, CHA: 10 },
      startingEquip: {
        mainHand: 'battle_axe',
        offHand: 'knight_shield',
        head: 'knight_helmet',
        feet: 'leather_boots'
      },
      startingBackpack: ['longsword', 'potion_red', 'rations', 'rations']
    }),
    makeHero({
      id: 'vyinda',
      name: 'VYINDA',
      race: 'High Elf',
      className: 'Paladin',
      portrait: '/assets/portraits/vyinda.png',
      maxHp: 48,
      baseAc: 4,
      thac0: 15,
      stats: { STR: 17, DEX: 16, CON: 15, INT: 13, WIS: 14, CHA: 17 },
      startingEquip: {
        mainHand: 'spiked_mace',
        offHand: 'silver_dagger',
        quiver: 'arrows',
        feet: 'leather_boots'
      },
      startingBackpack: ['potion_red', 'potion_green', 'rations', 'rations']
    }),
    makeHero({
      id: 'andrela',
      name: 'ANDRELA',
      race: 'Human',
      className: 'Cleric',
      portrait: '/assets/portraits/andrela.png',
      maxHp: 40,
      baseAc: 6,
      thac0: 17,
      casterSchool: 'cleric',
      stats: { STR: 13, DEX: 14, CON: 14, INT: 13, WIS: 18, CHA: 16 },
      startingEquip: {
        mainHand: 'holy_ankh',
        offHand: 'spiked_mace'
      },
      startingBackpack: ['potion_red', 'potion_blue', 'rations']
    }),
    makeHero({
      id: 'beardman',
      name: 'BEARDMAN',
      race: 'Human',
      className: 'Archmage',
      portrait: '/assets/portraits/aldric.png',
      maxHp: 32,
      baseAc: 7,
      thac0: 18,
      casterSchool: 'mage',
      stats: { STR: 9, DEX: 15, CON: 13, INT: 18, WIS: 16, CHA: 13 },
      startingEquip: {
        mainHand: 'spellbook',
        offHand: 'mage_wand'
      },
      startingBackpack: ['potion_blue', 'scroll_fireball', 'rations']
    })
  ];
}

export function createKeirgarHero() {
  return makeHero({
    id: 'keirgar',
    name: 'KEIRGAR',
    race: 'Ironbeard Dwarf',
    className: 'Prince Fighter',
    portrait: '/assets/portraits/keirgar.png',
    level: 5,
    maxHp: 62,
    baseAc: 3,
    thac0: 14,
    stats: { STR: 18, DEX: 14, CON: 18, INT: 12, WIS: 13, CHA: 15 },
    startingEquip: {
      mainHand: 'battle_axe',
      offHand: 'silver_dagger',
      head: 'knight_helmet',
      chest: 'plate_armor'
    },
    startingBackpack: ['potion_red', 'rations', 'key_moonstone']
  });
}

export function createAmberHero() {
  return makeHero({
    id: 'amber',
    name: 'AMBER',
    race: 'Half-Elf',
    className: 'Battlemage',
    portrait: '/assets/portraits/amber.png',
    level: 5,
    maxHp: 42,
    baseAc: 5,
    thac0: 16,
    casterSchool: 'mage',
    stats: { STR: 13, DEX: 17, CON: 14, INT: 18, WIS: 14, CHA: 16 },
    startingEquip: {
      mainHand: 'silver_dagger',
      offHand: 'spellbook',
      ring0: 'ring_emerald'
    },
    startingBackpack: ['scroll_disintegrate', 'potion_blue', 'potion_red']
  });
}

function buildLevelRuntimeState(levelDef) {
  return {
    id: levelDef.id,
    def: levelDef,
    doors: levelDef.doors.map((d) => ({ ...d, isOpen: false })),
    secrets: levelDef.secrets.map((s) => ({ ...s, opened: false })),
    wallProps: levelDef.wallProps.map((w) => ({ ...w })),
    floorProps: levelDef.floorProps.map((f) => ({
      ...f,
      loot: f.loot ? [...f.loot] : []
    })),
    groundItems: levelDef.groundItems.map((gi) => {
      const inst = createItemInstance(gi.itemId);
      const def = ITEMS[gi.itemId];
      return {
        ...inst,
        x: gi.x,
        y: gi.y,
        offset: gi.offset || [0, 0],
        name: def.name,
        icon: def.icon,
        protectedByBoss: !!gi.protectedByBoss
      };
    }),
    npcs: levelDef.npcs.map((n) => ({ ...n })),
    triggers: levelDef.triggers.map((t) => ({ ...t })),
    enemies: levelDef.enemies.map((e) => {
      const tpl = ENEMY_TEMPLATES[e.type];
      return {
        ...tpl,
        id: e.id,
        x: e.x,
        y: e.y,
        slot: e.slot || 0,
        hp: tpl.maxHp,
        attackCd: 1.2 + Math.random() * 1.1,
        moveCd: 1.6 + Math.random() * 1.2,
        stunTimer: 0,
        alerted: false
      };
    }),
    explored: Array.from({ length: levelDef.grid.length }, () =>
      new Array(levelDef.grid[0].length).fill(false)
    )
  };
}

export class GameState {
  constructor(callbacks) {
    this.cb = callbacks; // onHudDirty, onLog, onFlash, onDialogue, onLevelChanged, onVictory, onDefeat, getEngine
    this.reset();
  }

  reset() {
    this.levelIdx = 0;
    this.levels = LEVELS.map(buildLevelRuntimeState);
    this.party = createInitialParty();
    this.x = LEVELS[0].spawn.x;
    this.y = LEVELS[0].spawn.y;
    this.dir = LEVELS[0].spawn.dir;

    this.heldItem = null;
    this.gold = 120;
    this.stepsTaken = 0;
    this.monstersSlain = 0;
    this.secretsFound = 0;
    this.elapsedSec = 0;

    // Active party buffs (triggers iconic red-gold striped border around party cards!)
    this.buffs = {
      bless: 0,
      ward: 0,
      haste: 0
    };

    // Active spellbook UI state
    this.activeCasterIdx = null;
    this.activeSpellCircle = 1;
    this.selectedSpellIdx = 0;

    // Active inventory hero index (null = party grid view)
    this.inventoryHeroIdx = null;
    this.showStatsSheet = false;

    // Story & Quest flags (Full 5-Act Campaign: The Shattered Crown of Darkmoon)
    this.quests = {
      drowResolved: false,
      keirgarFreed: false,
      morvathSpoken: false,
      reachedCisterns: false,
      reachedFoundry: false,
      grimrockSpoken: false,
      reachedUnderdark: false,
      seraSpoken: false,
      amberFreed: false,
      reachedLevel2: false,
      malakorConfronted: false,
      beholderSlain: false,
      orbClaimed: false
    };

    this.paused = false;
    this.dialogueActive = false;
    this.gameOver = false;
    this.victory = false;

    this.logs = [];
    this.revealAround(this.x, this.y);
  }

  get currentLevel() {
    return this.levels[this.levelIdx];
  }

  hasAnyBuff() {
    return this.buffs.bless > 0 || this.buffs.ward > 0 || this.buffs.haste > 0;
  }

  log(text, kind = 'normal') {
    this.logs.push({ text: text.toUpperCase(), kind });
    if (this.logs.length > 40) this.logs.shift();
    this.cb.onLog?.(this.logs);
  }

  getHeroMaxHp(hero) {
    let bonus = 0;
    for (const inst of Object.values(hero.equip)) {
      if (inst && ITEMS[inst.itemId]?.hpBonus) bonus += ITEMS[inst.itemId].hpBonus;
    }
    return hero.baseMaxHp + bonus;
  }

  getHeroAc(hero) {
    let ac = hero.baseAc;
    for (const inst of Object.values(hero.equip)) {
      if (inst && ITEMS[inst.itemId]?.acBonus) ac -= ITEMS[inst.itemId].acBonus;
    }
    if (this.buffs.ward > 0) ac -= 2;
    return ac;
  }

  getHeroDmgBonus(hero) {
    let b = hero.stats.STR >= 17 ? 2 : hero.stats.STR >= 15 ? 1 : 0;
    for (const inst of Object.values(hero.equip)) {
      if (inst && ITEMS[inst.itemId]?.dmgBonus) b += ITEMS[inst.itemId].dmgBonus;
    }
    if (this.buffs.bless > 0) b += 2;
    return b;
  }

  getHeroHitBonus(hero) {
    let b = hero.stats.STR >= 17 ? 1 : 0;
    for (const inst of Object.values(hero.equip)) {
      if (inst && ITEMS[inst.itemId]?.hitBonus && ITEMS[inst.itemId].type === 'jewelry') {
        b += ITEMS[inst.itemId].hitBonus;
      }
    }
    if (this.buffs.bless > 0) b += 2;
    return b;
  }

  revealAround(gx, gy) {
    const lvl = this.currentLevel;
    const h = lvl.def.grid.length;
    const w = lvl.def.grid[0].length;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = gx + dx;
        const ny = gy + dy;
        if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
          lvl.explored[ny][nx] = true;
        }
      }
    }
  }

  isSolidTile(gx, gy) {
    const lvl = this.currentLevel;
    const grid = lvl.def.grid;
    if (gy < 0 || gy >= grid.length || gx < 0 || gx >= grid[0].length) return true;
    const ch = grid[gy][gx];
    if (ch === '#' || ch === 'R' || ch === 'M' || ch === 'V') return true;
    if (ch === 'D') {
      const door = lvl.doors.find((d) => d.x === gx && d.y === gy);
      return door ? !door.isOpen : true;
    }
    if (ch === 'S') {
      const sec = lvl.secrets.find((s) => s.x === gx && s.y === gy);
      return sec ? !sec.opened : true;
    }
    return false;
  }

  getEnemiesAt(gx, gy) {
    return this.currentLevel.enemies.filter((e) => e.hp > 0 && e.x === gx && e.y === gy);
  }

  getNpcAt(gx, gy) {
    return this.currentLevel.npcs.find((n) => !n.freed && n.x === gx && n.y === gy);
  }

  hasPartyItem(itemId) {
    if (this.heldItem && this.heldItem.itemId === itemId) return true;
    for (const h of this.party) {
      for (const it of Object.values(h.equip)) {
        if (it && it.itemId === itemId) return true;
      }
      for (const it of h.backpack) {
        if (it && it.itemId === itemId) return true;
      }
    }
    return false;
  }

  consumePartyItem(itemId) {
    if (this.heldItem && this.heldItem.itemId === itemId) {
      this.heldItem = null;
      return true;
    }
    for (const h of this.party) {
      for (const [slot, it] of Object.entries(h.equip)) {
        if (it && it.itemId === itemId) {
          h.equip[slot] = null;
          return true;
        }
      }
      for (let i = 0; i < h.backpack.length; i++) {
        if (h.backpack[i] && h.backpack[i].itemId === itemId) {
          h.backpack[i] = null;
          return true;
        }
      }
    }
    return false;
  }

  giveItemToParty(itemId) {
    const def = ITEMS[itemId];
    if (!def) return false;
    if (def.type === 'treasure') {
      this.gold += def.value || 100;
      this.log(`FOUND ${def.name}! (+${def.value} GOLD)`, 'gold');
      return true;
    }
    // Stack arrows if possible
    if (def.stackable) {
      for (const h of this.party) {
        if (h.equip.quiver && h.equip.quiver.itemId === itemId) {
          h.equip.quiver.qty += def.qty || 1;
          return true;
        }
      }
    }
    for (const h of this.party) {
      const emptyIdx = h.backpack.findIndex((s) => s === null);
      if (emptyIdx !== -1) {
        h.backpack[emptyIdx] = createItemInstance(itemId);
        return true;
      }
    }
    return false;
  }

  // ==================== MOVEMENT & TURNING ====================
  turn(delta) {
    if (this.paused || this.dialogueActive || this.gameOver) return;
    this.dir = (this.dir + delta + 4) % 4;
    audio.playClick();
    this.cb.getEngine()?.syncCameraTarget(this.x, this.y, this.dir);
    this.cb.onHudDirty();
  }

  moveRelative(forwardDelta, strafeDelta) {
    if (this.paused || this.dialogueActive || this.gameOver) return;
    let moveDir = this.dir;
    if (forwardDelta === -1) moveDir = (this.dir + 2) % 4;
    else if (strafeDelta === 1) moveDir = (this.dir + 1) % 4;
    else if (strafeDelta === -1) moveDir = (this.dir + 3) % 4;

    const nx = this.x + DIR_DX[moveDir];
    const ny = this.y + DIR_DY[moveDir];

    // Check blocked by solid tile, closed door, enemy, or chained NPC
    if (this.isSolidTile(nx, ny)) {
      const door = this.currentLevel.doors.find((d) => d.x === nx && d.y === ny);
      if (door && !door.isOpen) {
        this.tryInteractDoor(door);
      } else {
        audio.playBump();
        this.cb.getEngine()?.triggerBump(moveDir);
      }
      return;
    }
    if (this.getEnemiesAt(nx, ny).length > 0) {
      audio.playBump();
      this.cb.getEngine()?.triggerBump(moveDir);
      this.log('A FOE BLOCKS YOUR PATH! CLICK WEAPONS OR ENEMY TO STRIKE!', 'warn');
      return;
    }
    const npc = this.getNpcAt(nx, ny);
    if (npc) {
      this.openDialogue(npc.dialogueId);
      return;
    }

    // Valid step!
    this.x = nx;
    this.y = ny;
    this.stepsTaken++;
    audio.playStep();
    this.revealAround(this.x, this.y);
    this.cb.getEngine()?.syncCameraTarget(this.x, this.y, this.dir);

    // Subtle hunger drain every 7 steps
    if (this.stepsTaken % 7 === 0) {
      for (const h of this.party) {
        if (h.hp > 0) {
          h.food = Math.max(0, h.food - 1);
        }
      }
    }

    // Check Descending Stairs — show explicit confirmation so players choose when to descend!
    const sd = this.currentLevel.def.stairsDown;
    if (sd && this.x === sd.x && this.y === sd.y) {
      this.triggerLevelTransition(sd.targetLevel, 'down');
      return;
    }

    // NEVER auto-switch levels when walking backward onto Ascending Stairs!
    // Require clicking the 3D staircase or pressing Space/F facing it so players NEVER exit accidentally!
    const su = this.currentLevel.def.stairsUp;
    if (su && this.x === su.x && this.y === su.y) {
      this.log('STAIRS UP TO THE PREVIOUS LEVEL — CLICK THE STAIRS OR PRESS SPACE IF YOU WISH TO ASCEND.', 'info');
    }

    // Check Narrative Triggers!
    for (const trig of this.currentLevel.triggers) {
      if (!trig.fired && trig.x === this.x && trig.y === this.y) {
        trig.fired = true;
        this.openDialogue(trig.dialogueId);
        break;
      }
    }

    this.cb.onHudDirty();
  }

  triggerLevelTransition(targetLevelIdx, direction = 'down') {
    this.paused = true;
    if (direction === 'down') {
      if (targetLevelIdx === 1) this.quests.reachedCisterns = true;
      if (targetLevelIdx === 2) this.quests.reachedFoundry = true;
      if (targetLevelIdx === 3) this.quests.reachedUnderdark = true;
      if (targetLevelIdx === 4) this.quests.reachedLevel2 = true;
      audio.playFanfare();
    } else {
      audio.playClick();
    }
    this.cb.onLevelTransition?.(targetLevelIdx, direction);
  }

  switchToLevel(targetLevelIdx, customSpawn = null) {
    this.levelIdx = targetLevelIdx;
    const sp = customSpawn || this.currentLevel.def.spawn;
    this.x = sp.x;
    this.y = sp.y;
    this.dir = sp.dir;
    this.paused = false;
    this.revealAround(this.x, this.y);
    if (this.currentLevel.def.music) {
      audio.setTrack(this.currentLevel.def.music);
    }
    const engine = this.cb.getEngine();
    if (engine) {
      engine.buildLevel(this.currentLevel);
      engine.syncCameraTarget(this.x, this.y, this.dir, true);
    }
    this.log(`ENTERED ${this.currentLevel.def.name}.`, 'gold');
    this.cb.onLevelChanged?.();
    this.cb.onHudDirty();
  }

  // ==================== WORLD INTERACTION ====================
  handleWorldClick(hit) {
    if (this.paused || this.dialogueActive || this.gameOver) return;

    // If holding an item and clicking empty floor/anywhere without interactable -> drop item on current tile!
    if (!hit) {
      if (this.heldItem) {
        this.dropHeldItemOnFloor();
      }
      return;
    }

    const distTiles = Math.abs(hit.x - this.x) + Math.abs(hit.y - this.y);

    if (hit.kind === 'enemy') {
      // Quick-strike with first ready hero!
      const readyHeroIdx = this.party.findIndex(
        (h, idx) => h.hp > 0 && h.mainCd <= 0 && (idx < 2 || this._heroCanRange(h))
      );
      if (readyHeroIdx !== -1) {
        this.heroUseHand(readyHeroIdx, 'mainHand');
      } else {
        this.log('FRONT-ROW HEROES ARE RECOVERING FROM THEIR LAST STRIKE.', 'normal');
      }
      return;
    }

    if (distTiles > 2) {
      this.log('TOO FAR AWAY — STEP CLOSER TO INTERACT.', 'normal');
      return;
    }

    if (hit.kind === 'door') {
      const door = this.currentLevel.doors.find((d) => d.id === hit.id);
      if (door) this.tryInteractDoor(door);
    } else if (hit.kind === 'keyhole') {
      const wp = this.currentLevel.wallProps.find((w) => w.id === hit.id);
      if (wp) {
        const door = this.currentLevel.doors.find((d) => d.id === wp.targetDoor);
        if (door) this.tryInteractDoor(door);
      }
    } else if (hit.kind === 'lever') {
      const wp = this.currentLevel.wallProps.find((w) => w.id === hit.id);
      if (wp) this.toggleLever(wp);
    } else if (hit.kind === 'secret') {
      const sec = this.currentLevel.secrets.find((s) => s.id === hit.id);
      if (sec && !sec.opened) {
        sec.opened = true;
        this.secretsFound++;
        audio.playDoorOpen();
        this.cb.getEngine()?.setSecretOpen(sec.id);
        this.cb.getEngine()?.triggerShake(0.12, 0.35);
        this.log('YOU PRESS A LOOSE CARVED BRICK — A SECRET STONE WALL GRINDS OPEN!', 'gold');
        this.cb.onHudDirty();
      }
    } else if (hit.kind === 'chest') {
      const ch = this.currentLevel.floorProps.find((f) => f.id === hit.id);
      if (ch) this.openChest(ch);
    } else if (hit.kind === 'groundItem') {
      this.pickupGroundItem(hit.uid);
    } else if (hit.kind === 'npc') {
      const npc = this.currentLevel.npcs.find((n) => n.id === hit.id);
      if (npc && !npc.freed) {
        this.openDialogue(npc.dialogueId);
      }
    } else if (hit.kind === 'stairs') {
      const sd = this.currentLevel.def.stairsDown;
      if (sd) this.triggerLevelTransition(sd.targetLevel, 'down');
    } else if (hit.kind === 'stairsUp') {
      const su = this.currentLevel.def.stairsUp;
      if (su) this.triggerLevelTransition(su.targetLevel, 'up');
    } else if (hit.kind === 'rat') {
      audio.playSpell('spider');
      this.cb.getEngine()?.scareRat(hit.id);
      this.log('A DUNGEON RAT SQUEAKS AND BOLTS INTO THE SHADOWS!', 'normal');
    }
  }

  interactFacing() {
    // Keyboard 'F' / 'Space' convenience interaction with tile directly ahead!
    if (this.paused || this.dialogueActive || this.gameOver) return;
    const fx = this.x + DIR_DX[this.dir];
    const fy = this.y + DIR_DY[this.dir];

    const door = this.currentLevel.doors.find((d) => d.x === fx && d.y === fy);
    if (door) return this.tryInteractDoor(door);

    const sec = this.currentLevel.secrets.find((s) => s.x === fx && s.y === fy && !s.opened);
    if (sec) return this.handleWorldClick({ kind: 'secret', id: sec.id, x: fx, y: fy });

    const npc = this.getNpcAt(fx, fy);
    if (npc) return this.openDialogue(npc.dialogueId);

    const chest = this.currentLevel.floorProps.find((f) => f.kind === 'chest' && f.x === fx && f.y === fy && !f.opened);
    if (chest) return this.openChest(chest);

    const lever = this.currentLevel.wallProps.find((w) => w.kind === 'lever' && w.x === this.x && w.y === this.y);
    if (lever) return this.toggleLever(lever);

    const gi = this.currentLevel.groundItems.find((g) => (g.x === this.x && g.y === this.y) || (g.x === fx && g.y === fy));
    if (gi) return this.pickupGroundItem(gi.uid);

    const su = this.currentLevel.def.stairsUp;
    if (su && ((this.x === su.x && this.y === su.y) || (fx === su.x && fy === su.y))) {
      return this.triggerLevelTransition(su.targetLevel, 'up');
    }
    const sd = this.currentLevel.def.stairsDown;
    if (sd && ((this.x === sd.x && this.y === sd.y) || (fx === sd.x && fy === sd.y))) {
      return this.triggerLevelTransition(sd.targetLevel, 'down');
    }
  }

  tryInteractDoor(door) {
    if (door.isOpen) {
      this.log(`${door.name} IS ALREADY OPEN.`, 'normal');
      return;
    }
    if (!door.locked) {
      door.isOpen = true;
      audio.playDoorOpen();
      this.cb.getEngine()?.setDoorOpen(door.id, true);
      this.log(`OPENED ${door.name}.`, 'info');
      this.cb.onHudDirty();
      return;
    }
    if (door.locked === 'lever') {
      audio.playBump();
      this.log(`${door.name} IS BARRED BY HEAVY IRON GEARS. FIND THE WALL LEVER!`, 'warn');
      return;
    }
    if (door.locked === 'key') {
      const keyItemId = door.keyId === 'iron_cell' ? 'key_iron' : 'key_moonstone';
      const keyName = ITEMS[keyItemId]?.name || 'Key';
      if (this.hasPartyItem(keyItemId)) {
        door.isOpen = true;
        door.locked = null;
        audio.playUnlock();
        setTimeout(() => audio.playDoorOpen(), 220);
        this.cb.getEngine()?.setDoorOpen(door.id, true);
        this.log(`UNLOCKED ${door.name} WITH THE ${keyName}!`, 'gold');
        this.cb.onHudDirty();
      } else {
        audio.playBump();
        this.log(`${door.name} IS LOCKED. REQUIRES: ${keyName.toUpperCase()}.`, 'warn');
      }
    }
  }

  toggleLever(wp) {
    wp.pulled = !wp.pulled;
    audio.playLever();
    this.cb.getEngine()?.setLeverPulled(wp.id, wp.pulled);
    const door = this.currentLevel.doors.find((d) => d.id === wp.targetDoor);
    if (door) {
      door.isOpen = wp.pulled;
      audio.playDoorOpen();
      this.cb.getEngine()?.setDoorOpen(door.id, door.isOpen);
      this.cb.getEngine()?.triggerShake(0.1, 0.3);
      // Reveal the unlocked gate & exit chamber on the Automap so it's easy to find!
      this.revealAround(door.x, door.y);
      this.log(
        wp.pulled
          ? `PULLED ${wp.label} — ${door.name} AT (${door.x},${door.y}) RISES! (REVEALED ON AUTOMAP)`
          : `RESET ${wp.label} — ${door.name} CRASHES SHUT!`,
        'gold'
      );
    }
    this.cb.onHudDirty();
  }

  openChest(ch) {
    if (ch.opened) {
      this.log(`${ch.name} IS EMPTY.`, 'normal');
      return;
    }
    ch.opened = true;
    audio.playUnlock();
    this.cb.getEngine()?.setChestOpened(ch.id);

    const acquired = [];
    for (const itemId of ch.loot) {
      const def = ITEMS[itemId];
      if (!def) continue;
      if (this.giveItemToParty(itemId)) {
        acquired.push(def.name);
      } else {
        // Drop onto floor if packs full
        this.spawnGroundItemAt(itemId, ch.x, ch.y);
        acquired.push(`${def.name} (FLOOR)`);
      }
    }
    this.log(`OPENED ${ch.name}: FOUND ${acquired.join(', ')}!`, 'gold');
    this.cb.onHudDirty();
  }

  pickupGroundItem(uid) {
    const idx = this.currentLevel.groundItems.findIndex((g) => g.uid === uid);
    if (idx === -1) return;
    const gi = this.currentLevel.groundItems[idx];

    if (gi.protectedByBoss && !this.quests.beholderSlain) {
      audio.playBump();
      this.log('THE BEHOLDER OVERLORD GUARDS THE DARKMOON ORB! DEFEAT IT FIRST!', 'warn');
      return;
    }

    audio.playPickup();
    this.currentLevel.groundItems.splice(idx, 1);
    this.cb.getEngine()?.removeGroundItemMesh(uid);

    if (gi.itemId === 'darkmoon_orb') {
      this.quests.orbClaimed = true;
      this.giveItemToParty('darkmoon_orb');
      audio.playFanfare();
      this.log('YOU CLAIM THE DARKMOON CRYSTAL ORB! DARKMOON IS FREED!', 'gold');
      this.victory = true;
      this.paused = true;
      this.cb.onVictory?.();
      this.cb.onHudDirty();
      return;
    }

    if (ITEMS[gi.itemId]?.type === 'treasure') {
      this.gold += ITEMS[gi.itemId].value || 100;
      this.log(`COLLECTED ${gi.name} (+${ITEMS[gi.itemId].value} GOLD).`, 'gold');
    } else if (!this.heldItem) {
      // Classic Eye of the Beholder feel: auto-stow into pack if Inventory closed, OR pick onto cursor if Inventory open!
      if (this.inventoryHeroIdx !== null) {
        this.heldItem = { uid: gi.uid, itemId: gi.itemId, qty: gi.qty };
        this.log(`PICKED UP ${gi.name} INTO HAND.`, 'info');
      } else if (this.giveItemToParty(gi.itemId)) {
        this.log(`PICKED UP ${gi.name}.`, 'info');
      } else {
        this.heldItem = { uid: gi.uid, itemId: gi.itemId, qty: gi.qty };
        this.log(`PACKS FULL — HOLDING ${gi.name} ON CURSOR.`, 'warn');
      }
    } else if (this.giveItemToParty(gi.itemId)) {
      this.log(`STOWED ${gi.name} IN BACKPACK.`, 'info');
    }
    this.cb.onHudDirty();
  }

  dropHeldItemOnFloor() {
    if (!this.heldItem) return;
    const def = ITEMS[this.heldItem.itemId];
    this.spawnGroundItemAt(this.heldItem.itemId, this.x, this.y, this.heldItem.qty);
    this.log(`DROPPED ${def.name} ON THE DUNGEON FLOOR.`, 'normal');
    this.heldItem = null;
    audio.playClick();
    this.cb.onHudDirty();
  }

  spawnGroundItemAt(itemId, gx, gy, qty = null) {
    const inst = createItemInstance(itemId, qty ? { qty } : {});
    const def = ITEMS[itemId];
    if (!inst || !def) return;
    const gi = {
      ...inst,
      x: gx,
      y: gy,
      offset: [(Math.random() - 0.5) * 0.42, (Math.random() - 0.5) * 0.42],
      name: def.name,
      icon: def.icon
    };
    this.currentLevel.groundItems.push(gi);
    this.cb.getEngine()?.addGroundItemMesh(gi);
  }

  // ==================== DIALOGUES & CUTSCENES ====================
  openDialogue(dialogueId) {
    this.dialogueActive = true;
    this.activeCasterIdx = null;

    if (dialogueId === 'drow_patrol') {
      const hasEgg = this.hasPartyItem('kenku_egg');
      const choices = [];
      if (hasEgg) {
        choices.push({
          label: 'OFFER KENKU EGG',
          action: () => {
            this.consumePartyItem('kenku_egg');
            this.quests.drowResolved = true;
            this.awardPartyXp(240);
            audio.playUnlock();
            this.cb.onDialogue({
              cutscene: '/assets/cutscenes/drow_patrol.jpg',
              text:
                'THE PATROL LEADER HEFTS THE KENKU EGG WITH APPROVAL. "A BIT YOUNG, BUT POTENTIALLY USEFUL." HE TURNS HIS DARK GAZE BACK TO YOU. "ALL RIGHT, YOU CAN PASS. BUT KEEP OUT OF OUR WAY!" THE DROW PATROL TAKES THE KENKU EGG AND MARCHES AWAY INTO THE SHADOWS.',
              choices: [
                {
                  label: 'MORE',
                  action: () => {
                    this.closeDialogue();
                    this.log('DROW PATROL ACCEPTED THE KENKU EGG AND GRANTED SAFE PASSAGE! (+240 XP)', 'gold');
                  }
                }
              ]
            });
          }
        });
      }
      choices.push({
        label: 'ATTACK THE PATROL',
        action: () => {
          this.quests.drowResolved = true;
          this.closeDialogue();
          // Spawn 2 Drow Warriors directly ahead at (7,5)!
          this._spawnDynamicEnemy('drow', 'l1_drow_patrol_1', 7, 5, 0);
          this._spawnDynamicEnemy('drow', 'l1_drow_patrol_2', 7, 5, 1);
          this.log('STEEL RINGS OUT! TWO DROW PATROL WARRIORS CHARGE FORWARD!', 'danger');
        }
      });
      choices.push({
        label: 'RETREAT SOUTH',
        action: () => {
          const trig = this.currentLevel.triggers.find((t) => t.id === 'drow_patrol_event');
          if (trig) trig.fired = false;
          this.closeDialogue();
          this.x = 7;
          this.y = 7;
          this.cb.getEngine()?.syncCameraTarget(this.x, this.y, this.dir);
          this.log('YOU FALL BACK BEFORE THE DROW PATROL.', 'normal');
        }
      });

      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/drow_patrol.jpg',
        text: hasEgg
          ? 'THREE OBSIDIAN-ARMORED DROW WARRIORS BLOCK THE CORRIDOR, LONGSWORDS DRAWN. THE PATROL LEADER EYES YOUR PACK KEENLY. "SURFACE DWELLERS... WAIT. IS THAT A KENKU EGG YOU CARRY? SURRENDER IT AND WE SHALL LET YOU LIVE."'
          : 'THREE OBSIDIAN-ARMORED DROW WARRIORS BLOCK THE CORRIDOR, LONGSWORDS DRAWN. "HALT, SURFACE DWELLERS! NONE PASS INTO THE UPPER VAULT WITHOUT TRIBUTE FOR HOUSE DARKMOON — UNLESS YOU WISH TO TASTE DROW STEEL!" (TIP: A KENKU EGG LIES IN THE WEST CRYPT.)',
        choices
      });
      return;
    }

    if (dialogueId === 'keirgar_rescue') {
      this.cb.onDialogue({
        cutscene: null, // Keep live 3D mossy cell with chained Prince Keirgar visible (EXACT Shot 3!)
        text:
          'YOU SEE PRINCE KEIRGAR STRUGGLING AGAINST HIS BONDS. HE LOOKS UP AT YOU WITH DESPERATE HOPE. "PLEASE! YOU MUST FREE ME! I NEED TO RETURN TO MY CLAN AND AVERT THE WAR BETWEEN THE DWARVES AND THE DROW! TAKE MY MOONSTONE KEY TO ENTER THE SILVER SANCTUM!"',
        choices: [
          {
            label: 'FREE HIM',
            action: () => {
              const npc = this.currentLevel.npcs.find((n) => n.id === 'prince_keirgar');
              if (npc) npc.freed = true;
              this.cb.getEngine()?.removeNpcSprite('prince_keirgar');
              this.quests.keirgarFreed = true;
              audio.playFanfare();
              if (this.party.length < 6) {
                this.party.push(createKeirgarHero());
                this.log('PRINCE KEIRGAR JOINS YOUR PARTY! RECEIVED MOONSTONE SANCTUM KEY!', 'gold');
              } else {
                this.giveItemToParty('key_moonstone');
                this.log('PRINCE KEIRGAR FREED! RECEIVED MOONSTONE SANCTUM KEY!', 'gold');
              }
              this.awardPartyXp(450);
              this.closeDialogue();
            }
          },
          {
            label: 'ASK ABOUT DARKMOON',
            action: () => {
              this.cb.onDialogue({
                cutscene: null,
                text:
                  '"ARCHMAGE MALAKOR AWAKENED THE BEHOLDER OVERLORD IN THE SILVER SANCTUM BELOW!" KEIRGAR SHAKES HIS CHAINS. "FREE ME AND MY AXE IS YOURS — TOGETHER WE SHALL SHATTER THE DARKMOON ORB!"',
                choices: [
                  {
                    label: 'FREE HIM NOW',
                    action: () => {
                      const npc = this.currentLevel.npcs.find((n) => n.id === 'prince_keirgar');
                      if (npc) npc.freed = true;
                      this.cb.getEngine()?.removeNpcSprite('prince_keirgar');
                      this.quests.keirgarFreed = true;
                      audio.playFanfare();
                      if (this.party.length < 6) this.party.push(createKeirgarHero());
                      else this.giveItemToParty('key_moonstone');
                      this.awardPartyXp(450);
                      this.log('PRINCE KEIRGAR JOINS YOUR PARTY WITH THE MOONSTONE KEY!', 'gold');
                      this.closeDialogue();
                    }
                  },
                  { label: 'LEAVE', action: () => this.closeDialogue() }
                ]
              });
            }
          },
          {
            label: 'LEAVE',
            action: () => this.closeDialogue()
          }
        ]
      });
      return;
    }

    if (dialogueId === 'amber_rescue') {
      this.cb.onDialogue({
        cutscene: null,
        text:
          'AMBER, A CAPTIVE ELVEN BATTLEMAGE TRAPPED IN AN ARCANE STASIS WARD, REACHES OUT THROUGH THE SHIMMERING RUNES. "THANK THE STARS! BREAK THIS SIGIL AND I WILL LEND MY SPELLBOOK AND SCROLL OF DISINTEGRATE AGAINST THE BEHOLDER!"',
        choices: [
          {
            label: 'SHATTER WARD & RECRUIT AMBER',
            action: () => {
              const npc = this.currentLevel.npcs.find((n) => n.id === 'amber_captive');
              if (npc) npc.freed = true;
              this.cb.getEngine()?.removeNpcSprite('amber_captive');
              this.quests.amberFreed = true;
              audio.playFanfare();
              if (this.party.length < 6) {
                this.party.push(createAmberHero());
                this.log('AMBER THE BATTLEMAGE JOINS YOUR PARTY! (+SCROLL OF DISINTEGRATE)', 'gold');
              } else {
                this.giveItemToParty('scroll_disintegrate');
              }
              this.awardPartyXp(400);
              this.closeDialogue();
            }
          },
          { label: 'LEAVE', action: () => this.closeDialogue() }
        ]
      });
      return;
    }

    if (dialogueId === 'cisterns_intro_cutscene') {
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/sunken_cisterns.jpg',
        text:
          'ACT II — THE SUNKEN CISTERNS. COLD TEAL MIST CURLS ABOVE ANCIENT FLOODED AQUEDUCTS. SOMEWHERE AHEAD, THE BLIND ORACLE MORVATH WATCHES THROUGH THE DARKNESS, KEEPER OF THE LOST PROPHECY OF DARKMOON.',
        choices: [
          {
            label: 'CONTINUE INTO THE CISTERNS',
            action: () => {
              this.closeDialogue();
              this.log('EXPLORE THE AQUEDUCTS AND FIND ELDER MORVATH.', 'info');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'morvath_oracle') {
      this.quests.morvathSpoken = true;
      const npc = this.currentLevel.npcs.find((n) => n.id === 'elder_morvath');
      if (npc) npc.freed = true;
      this.cb.getEngine()?.removeNpcSprite('elder_morvath');
      this.giveItemToParty('frost_orb_relic');
      this.awardPartyXp(500);
      audio.playSpell('holy');
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/sunken_cisterns.jpg',
        text:
          'ELDER MORVATH RAISES HIS GLOWING LANTERN STAFF. "I HAVE SEEN YOUR COMING IN THE RIPPLES. MALAKOR STOLE THE DWARVEN CROWN OF DARKMOON TO UNSEAL THE BEHOLDER. TAKE THIS ORB OF WINTER LORE, PULL THE FLOODGATE WHEEL, AND DESCEND INTO THE BLOODSTONE FOUNDRY!"',
        choices: [
          {
            label: 'ACCEPT THE ORB & BLESSING',
            action: () => {
              this.buffs.ward = 60;
              this.closeDialogue();
              this.log('RECEIVED ORB OF WINTER LORE & ORACLE WARD! (+500 XP)', 'gold');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'foundry_intro_cutscene') {
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/bloodstone_foundry.jpg',
        text:
          'ACT III — THE BLOODSTONE FOUNDRY. RIVERS OF MOLTEN SLAG ROAR BENEATH IRON BRIDGES. THANE GRIMROCK\'S ANCIENT FORGES NOW BURN WITH MALAKOR\'S CURSE, GUARDED BY THE BRONZE ANVIL COLOSSUS!',
        choices: [
          {
            label: 'BRAVE THE FURNACE HALL',
            action: () => {
              this.closeDialogue();
              this.log('FIND THANE GRIMROCK & RECLAIM THE CROWN OF DARKMOON!', 'info');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'grimrock_forge') {
      this.quests.grimrockSpoken = true;
      const npc = this.currentLevel.npcs.find((n) => n.id === 'thane_grimrock');
      if (npc) npc.freed = true;
      this.cb.getEngine()?.removeNpcSprite('thane_grimrock');
      this.giveItemToParty('forge_warhammer');
      this.awardPartyXp(650);
      audio.playFanfare();
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/bloodstone_foundry.jpg',
        text:
          'THANE GRIMROCK SLAMS HIS SOOTY FIST AGAINST HIS CHEST. "BY MORADIN\'S ANVIL, REAL HEROES! MY GOLEMS HAVE GONE MAD UNDER MALAKOR\'S SPELL. WIELD THIS BLOODSTONE WARHAMMER +4, CRUSH THE BRONZE COLOSSUS, AND CLAIM THE CROWN IN THE EAST VAULT!"',
        choices: [
          {
            label: 'FOR THE DWARVEN CLANS!',
            action: () => {
              this.buffs.bless = 60;
              this.closeDialogue();
              this.log('RECEIVED BLOODSTONE WARHAMMER +4! (+650 XP)', 'gold');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'underdark_intro_cutscene') {
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/underdark_citadel.jpg',
        text:
          'ACT IV — THE SPIDERWEB UNDERDARK. OBSIDIAN SPIRES RISE THROUGH BIOLUMINESCENT VIOLET MIST. THE ILLITHID MIND FLAYERS HAVE ENSLAVED HOUSE DARKMOON—ONLY REBEL SCOUT SERA VAELEN HOLDS THE KEY TO THE SILVER SANCTUM.',
        choices: [
          {
            label: 'STEP INTO THE WEB CITADEL',
            action: () => {
              this.closeDialogue();
              this.log('LOCATE SERA VAELEN AND UNSEAL THE SANCTUM PORTAL!', 'info');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'sera_rebel') {
      this.quests.seraSpoken = true;
      const npc = this.currentLevel.npcs.find((n) => n.id === 'sera_vaelen');
      if (npc) npc.freed = true;
      this.cb.getEngine()?.removeNpcSprite('sera_vaelen');
      this.giveItemToParty('viper_crossbow');
      this.giveItemToParty('scroll_meteor');
      this.awardPartyXp(750);
      audio.playFanfare();
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/underdark_citadel.jpg',
        text:
          'SERA VAELEN LOWERS HER HOOD, VIOLET EYES GLEAMING. "NOT ALL DROW SERVE THE BEHOLDER. TAKE THIS VIPERFANG CROSSBOW AND SCROLL OF METEOR SWARM. PULL THE OBSIDIAN SEAL IN THE EAST ARMORY—THEN END MALAKOR FOREVER IN THE SILVER SANCTUM!"',
        choices: [
          {
            label: 'SWORN ALLIANCE',
            action: () => {
              this.buffs.haste = 50;
              this.closeDialogue();
              this.log('SERA GRANTED VIPERFANG CROSSBOW +3 & METEOR SWARM! (+750 XP)', 'gold');
            }
          }
        ]
      });
      return;
    }

    if (dialogueId === 'malakor_confrontation') {
      this.quests.malakorConfronted = true;
      audio.playSpell('arcane');
      this.cb.onDialogue({
        cutscene: '/assets/cutscenes/malakor.jpg',
        text:
          '"NO MATTER. BUT BEFORE MY GUARDIAN DESTROYS YOU, KNOW THAT IT WAS I WHO HAD THE DROW BUILD THE ORIGINAL DARKMOON LONG, LONG AGO. THE FOOLS DESTROYED THEMSELVES, AND NOW THE SILVER SANCTUM BELONGS TO ME! BEHOLDER — ANNIHILATE THEM!"',
        choices: [
          {
            label: 'PREPARE FOR BATTLE!',
            action: () => {
              this.closeDialogue();
              const boss = this.currentLevel.enemies.find((e) => e.boss);
              if (boss) boss.alerted = true;
              this.cb.getEngine()?.triggerShake(0.18, 0.45);
              audio.playBeholderBeam();
              this.log('ARCHMAGE MALAKOR VANISHES IN GOLDEN FLAME — XANATHAR THE BEHOLDER AWAKENS!', 'danger');
            }
          }
        ]
      });
    }
  }

  closeDialogue() {
    this.dialogueActive = false;
    this.cb.onDialogue(null);
    this.cb.onHudDirty();
  }

  _spawnDynamicEnemy(type, id, gx, gy, slot = 0) {
    const tpl = ENEMY_TEMPLATES[type];
    const enemy = {
      ...tpl,
      id,
      x: gx,
      y: gy,
      slot,
      hp: tpl.maxHp,
      attackCd: 1.5 + slot * 0.6,
      moveCd: 1.5,
      stunTimer: 0,
      alerted: true
    };
    this.currentLevel.enemies.push(enemy);
    this.cb.getEngine()?.spawnEnemySprite(enemy);
  }

  // ==================== COMBAT & SPELLCASTING ====================
  _heroCanRange(hero) {
    const mh = hero.equip.mainHand ? ITEMS[hero.equip.mainHand.itemId] : null;
    const oh = hero.equip.offHand ? ITEMS[hero.equip.offHand.itemId] : null;
    return (
      (mh && (mh.range === 'ranged' || mh.type === 'focus' || mh.type === 'scroll')) ||
      (oh && (oh.range === 'ranged' || oh.type === 'focus' || oh.type === 'scroll'))
    );
  }

  findFrontTarget(maxDist = 1) {
    for (let step = 1; step <= maxDist; step++) {
      const tx = this.x + DIR_DX[this.dir] * step;
      const ty = this.y + DIR_DY[this.dir] * step;
      if (this.isSolidTile(tx, ty)) return null;
      const foes = this.getEnemiesAt(tx, ty);
      if (foes.length > 0) {
        return { x: tx, y: ty, enemies: foes, dist: step };
      }
    }
    return null;
  }

  heroUseHand(heroIdx, handSlot) {
    if (this.paused || this.dialogueActive || this.gameOver) return;
    const hero = this.party[heroIdx];
    if (!hero || hero.hp <= 0) return;

    const cdField = handSlot === 'mainHand' ? 'mainCd' : 'offCd';
    const cdMaxField = handSlot === 'mainHand' ? 'mainCdMax' : 'offCdMax';
    const badgeField = handSlot === 'mainHand' ? 'mainBadge' : 'offBadge';

    if (hero[cdField] > 0) return;

    const inst = hero.equip[handSlot];
    const def = inst ? ITEMS[inst.itemId] : null;

    // 1. Spellbook or Holy Symbol -> Toggle authentic Bottom-Left Spellbook UI!
    if (def && def.type === 'focus') {
      if (this.activeCasterIdx === heroIdx) {
        this.activeCasterIdx = null;
      } else {
        this.activeCasterIdx = heroIdx;
        this.activeSpellCircle = 1;
        this.selectedSpellIdx = 0;
        audio.playClick();
      }
      this.cb.onHudDirty();
      return;
    }

    // 2. Consumable Potion in Hand -> Drink immediately!
    if (def && def.type === 'consumable') {
      this.consumeItemOnHero(heroIdx, inst, () => {
        hero.equip[handSlot] = null;
      });
      return;
    }

    // 3. Magic Scroll in Hand -> Cast immediately!
    if (def && def.type === 'scroll') {
      const sp = SPELLS[def.spellId];
      if (sp) {
        hero.equip[handSlot] = null;
        this._executeSpell(heroIdx, sp);
        return;
      }
    }

    // 4. Shield in Hand -> Defensive Bash / Message
    if (def && def.type === 'shield') {
      this.log(`${hero.name} RAISES ${def.name} IN GUARD (+${def.acBonus} AC).`, 'info');
      audio.playClick();
      return;
    }

    // 5. Weapon or Unarmed Punch!
    const isRanged = def && def.range === 'ranged';
    if (!isRanged && heroIdx >= 2) {
      this.log(`${hero.name} IS IN THE BACK ROW AND CANNOT REACH WITH MELEE!`, 'warn');
      audio.playBump();
      return;
    }

    const hasteMult = this.buffs.haste > 0 ? 0.55 : 1.0;
    const baseCd = def ? def.cooldown || 1.5 : 1.25;
    hero[cdField] = baseCd * hasteMult;
    hero[cdMaxField] = baseCd * hasteMult;

    // Arrow check for bows
    if (def && def.usesArrows) {
      if (hero.equip.quiver && hero.equip.quiver.itemId === 'arrows' && hero.equip.quiver.qty > 0) {
        hero.equip.quiver.qty--;
        if (hero.equip.quiver.qty <= 0) hero.equip.quiver = null;
      } else {
        this.log(`${hero.name} HAS NO ARROWS IN QUIVER — FIRING EMERGENCY BOLT!`, 'normal');
      }
    }

    const targetGroup = this.findFrontTarget(isRanged ? 4 : 1);
    if (!targetGroup) {
      audio.playMiss();
      hero[badgeField] = { text: 'MISS', color: 'green', timer: 0.7 };
      this.log(`${hero.name} SWINGS AT EMPTY AIR.`, 'normal');
      this.cb.onHudDirty();
      return;
    }

    const foe = targetGroup.enemies[0];
    if (isRanged && def.projectile) {
      this.cb.getEngine()?.spawnProjectile({ x: this.x, y: this.y }, { x: foe.x, y: foe.y }, def.projectile);
    }

    // D&D 2e THAC0 Roll: d20 + hitBonus >= THAC0 - enemyAC
    const d20 = roll(1, 20);
    const hitBonus = this.getHeroHitBonus(hero) + (def ? def.hitBonus || 0 : 0);
    const needed = hero.baseThac0 - foe.ac;
    const hit = d20 === 20 || (d20 !== 1 && d20 + hitBonus >= needed);

    if (!hit) {
      audio.playMiss();
      hero[badgeField] = { text: 'MISS', color: 'green', timer: 0.85 };
      this.log(`${hero.name} MISSES ${foe.name}!`, 'normal');
    } else {
      let dmg = def
        ? roll(def.dmgMin, def.dmgMax) + this.getHeroDmgBonus(hero)
        : roll(2, 5) + this.getHeroDmgBonus(hero);
      if (foe.undead && def && def.undeadBonus) dmg += def.undeadBonus;
      if (d20 === 20) {
        dmg = Math.floor(dmg * 1.6);
        audio.playCrit();
      } else {
        audio.playSwordHit(dmg >= 14);
      }
      hero[badgeField] = { text: `${dmg}`, color: 'green', timer: 0.95 };
      this.damageEnemy(foe, dmg, `${hero.name} STRIKES ${foe.name} FOR ${dmg} DAMAGE${d20 === 20 ? ' (CRITICAL!)' : ''}!`);
    }

    this.cb.onHudDirty();
  }

  castMemorizedSpell(circle, listIndex) {
    if (this.activeCasterIdx === null) return;
    const hero = this.party[this.activeCasterIdx];
    if (!hero || hero.hp <= 0 || !hero.spells) return;

    const list = hero.spells[circle];
    if (!list || listIndex < 0 || listIndex >= list.length) return;
    const spellId = list[listIndex];
    const sp = SPELLS[spellId];
    if (!sp) return;

    // Consume one memorized charge
    list.splice(listIndex, 1);
    const casterIdx = this.activeCasterIdx;
    this.activeCasterIdx = null;
    this._executeSpell(casterIdx, sp);
  }

  _executeSpell(heroIdx, sp) {
    const hero = this.party[heroIdx];
    audio.playSpell(sp.sound || 'arcane');
    hero.mainCd = 1.6;
    hero.mainCdMax = 1.6;

    this.log(`${hero.name} CASTS ${sp.name}.`, 'spell');

    if (sp.kind === 'buff') {
      this.buffs[sp.buff] = Math.max(this.buffs[sp.buff] || 0, sp.duration);
      this.cb.onFlash?.('holy');
      this.log(`PARTY GAINED ${sp.name} (${sp.duration}S)!`, 'gold');
    } else if (sp.kind === 'heal_party_lowest') {
      const living = this.party.filter((h) => h.hp > 0);
      living.sort((a, b) => a.hp / this.getHeroMaxHp(a) - b.hp / this.getHeroMaxHp(b));
      if (living[0]) {
        const mh = this.getHeroMaxHp(living[0]);
        const healed = Math.min(mh - living[0].hp, sp.amount);
        living[0].hp = Math.min(mh, living[0].hp + sp.amount);
        this.cb.onFlash?.('heal');
        this.log(`${living[0].name} RECOVERS ${healed} HP!`, 'heal');
      }
    } else if (sp.kind === 'heal_all') {
      for (const h of this.party) {
        if (h.hp > 0) {
          h.hp = Math.min(this.getHeroMaxHp(h), h.hp + sp.amount);
        }
      }
      this.cb.onFlash?.('heal');
      this.log(`RADIANT LIGHT HEALS THE ENTIRE PARTY!`, 'heal');
    } else if (sp.kind === 'stun_front' || sp.kind === 'single_damage' || sp.kind === 'aoe_damage' || sp.kind === 'aoe_undead') {
      const targetGroup = this.findFrontTarget(4);
      if (!targetGroup) {
        this.log(`${sp.name} DISSIPATES DOWN THE EMPTY CORRIDOR.`, 'normal');
      } else {
        const targets = sp.kind === 'single_damage' ? [targetGroup.enemies[0]] : [...targetGroup.enemies];
        this.cb.getEngine()?.spawnProjectile(
          { x: this.x, y: this.y },
          { x: targetGroup.x, y: targetGroup.y },
          sp.projectile || (sp.school === 'cleric' ? 'holy' : 'arcane')
        );
        this.cb.onFlash?.(sp.projectile === 'fire' ? 'fire' : 'spell');
        for (const foe of targets) {
          let dmg = 0;
          if (sp.kind === 'aoe_undead') {
            dmg = foe.undead ? roll(sp.dmgMin, sp.dmgMax) : roll(sp.nonUndeadMin, sp.nonUndeadMax);
            if (foe.undead) foe.stunTimer = Math.max(foe.stunTimer, 4.5);
          } else {
            dmg = roll(sp.dmgMin, sp.dmgMax);
            if (sp.kind === 'stun_front') foe.stunTimer = Math.max(foe.stunTimer, sp.duration);
          }
          hero.mainBadge = { text: `${dmg}`, color: 'green', timer: 1.0 };
          this.damageEnemy(foe, dmg, `${sp.name} BLASTS ${foe.name} FOR ${dmg} DAMAGE!`);
        }
      }
    }

    this.cb.onHudDirty();
  }

  damageEnemy(foe, dmg, msg) {
    foe.hp = Math.max(0, foe.hp - dmg);
    foe.alerted = true;
    this.log(msg, 'combat');

    const engine = this.cb.getEngine();
    if (foe.hp <= 0) {
      this.monstersSlain++;
      engine?.triggerEnemyDeath(foe.id);
      this.awardPartyXp(foe.xp);
      this.log(`${foe.name} IS SLAIN! (+${foe.xp} XP)`, 'gold');

      // Drop loot on floor!
      if (foe.drops && foe.drops.length) {
        if (foe.boss) {
          this.quests.beholderSlain = true;
          this.log('THE BEHOLDER OVERLORD EXPLODES IN ARCANE LIGHT! CLAIM THE DARKMOON ORB ON THE ALTAR!', 'gold');
          audio.playFanfare();
        } else if (Math.random() < 0.7) {
          const dropId = foe.drops[Math.floor(Math.random() * foe.drops.length)];
          this.spawnGroundItemAt(dropId, foe.x, foe.y);
        }
      }
    } else {
      engine?.triggerEnemyHitAnim(foe.id);
    }
  }

  awardPartyXp(amount) {
    const alive = this.party.filter((h) => h.hp > 0);
    if (!alive.length) return;
    const share = Math.round(amount / alive.length);
    for (const h of alive) {
      h.xp += share;
      const nextThreshold = h.level * 1200;
      if (h.xp >= nextThreshold) {
        h.level++;
        h.baseMaxHp += 7;
        h.hp = Math.min(this.getHeroMaxHp(h), h.hp + 7);
        h.baseThac0 = Math.max(9, h.baseThac0 - 1);
        audio.playLevelUp();
        this.log(`${h.name} GAINED LEVEL ${h.level}! (+7 MAX HP, +1 HIT)`, 'gold');
      }
    }
  }

  // ==================== REAL-TIME ENEMY AI & TIMERS ====================
  tick(dt) {
    if (this.paused || this.dialogueActive || this.gameOver || this.victory) return;
    this.elapsedSec += dt;

    let dirty = false;

    // 1. Update party buff timers
    for (const k of ['bless', 'ward', 'haste']) {
      if (this.buffs[k] > 0) {
        this.buffs[k] = Math.max(0, this.buffs[k] - dt);
        if (this.buffs[k] === 0) dirty = true;
      }
    }

    // 2. Update hero cooldowns & comic starburst badge timers
    for (const h of this.party) {
      if (h.mainCd > 0) {
        h.mainCd = Math.max(0, h.mainCd - dt);
        dirty = true;
      }
      if (h.offCd > 0) {
        h.offCd = Math.max(0, h.offCd - dt);
        dirty = true;
      }
      for (const bf of ['mainBadge', 'offBadge', 'hurtBadge']) {
        if (h[bf]) {
          h[bf].timer -= dt;
          if (h[bf].timer <= 0) {
            h[bf] = null;
            dirty = true;
          }
        }
      }
    }

    // 3. Update active enemies on current level
    const lvl = this.currentLevel;
    for (const foe of lvl.enemies) {
      if (foe.hp <= 0) continue;
      if (foe.stunTimer > 0) {
        foe.stunTimer = Math.max(0, foe.stunTimer - dt);
        continue;
      }

      const dist = Math.abs(foe.x - this.x) + Math.abs(foe.y - this.y);
      if (dist <= 5) foe.alerted = true;
      if (!foe.alerted) continue;

      // Attack if adjacent (or Beholder/Hellhound ranged at distance <= 2 in clear line!)
      const aligned = foe.x === this.x || foe.y === this.y;
      const canRangedAttack = (foe.boss || foe.type === 'hellhound') && aligned && dist <= 2 && this._clearLine(foe.x, foe.y, this.x, this.y);

      if (dist === 1 || canRangedAttack) {
        foe.attackCd -= dt;
        if (foe.attackCd <= 0) {
          foe.attackCd = foe.attackInterval * (0.88 + Math.random() * 0.28);
          this._enemyAttackParty(foe);
          dirty = true;
        }
      } else if (dist <= 6) {
        // Step 1 tile closer to player
        foe.moveCd -= dt;
        if (foe.moveCd <= 0) {
          foe.moveCd = foe.boss ? 2.1 : 1.75;
          this._enemyStepTowardPlayer(foe);
        }
      }
    }

    if (dirty) this.cb.onHudDirty();
  }

  _clearLine(x0, y0, x1, y1) {
    const dx = Math.sign(x1 - x0);
    const dy = Math.sign(y1 - y0);
    let cx = x0 + dx;
    let cy = y0 + dy;
    while (cx !== x1 || cy !== y1) {
      if (this.isSolidTile(cx, cy)) return false;
      cx += dx;
      cy += dy;
    }
    return true;
  }

  _enemyStepTowardPlayer(foe) {
    const dx = this.x - foe.x;
    const dy = this.y - foe.y;
    const candidates = [];
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx !== 0) candidates.push([foe.x + Math.sign(dx), foe.y]);
      if (dy !== 0) candidates.push([foe.x, foe.y + Math.sign(dy)]);
    } else {
      if (dy !== 0) candidates.push([foe.x, foe.y + Math.sign(dy)]);
      if (dx !== 0) candidates.push([foe.x + Math.sign(dx), foe.y]);
    }
    for (const [nx, ny] of candidates) {
      if (nx === this.x && ny === this.y) continue;
      if (this.isSolidTile(nx, ny)) continue;
      const occ = this.getEnemiesAt(nx, ny);
      if (occ.length >= (foe.boss ? 1 : 2)) continue;
      foe.x = nx;
      foe.y = ny;
      foe.slot = occ.length === 0 ? 0 : occ[0].slot === 0 ? 1 : 0;
      break;
    }
  }

  _enemyAttackParty(foe) {
    const engine = this.cb.getEngine();
    engine?.triggerEnemyAttackAnim(foe.id);
    if (foe.projectile) {
      engine?.spawnProjectile({ x: foe.x, y: foe.y }, { x: this.x, y: this.y }, foe.projectile);
    }
    if (foe.boss) audio.playBeholderBeam();

    // Target front-row living heroes first, fallback to back row
    let pool = this.party.slice(0, 2).filter((h) => h.hp > 0);
    if (!pool.length) pool = this.party.filter((h) => h.hp > 0);
    if (!pool.length) return;

    const target = pool[Math.floor(Math.random() * pool.length)];
    const d20 = roll(1, 20);
    const targetAc = this.getHeroAc(target);
    const hit = d20 === 20 || (d20 !== 1 && d20 >= foe.thac0 - targetAc);

    if (!hit) {
      audio.playMiss();
      this.log(`${foe.name} ATTACKS ${target.name} — DEFLECTED!`, 'normal');
      return;
    }

    const dmg = roll(foe.dmgMin, foe.dmgMax);
    target.hp = Math.max(0, target.hp - dmg);
    target.hurtBadge = { text: `-${dmg}`, color: 'red', timer: 0.95 };
    audio.playHeroHurt();
    engine?.triggerShake(0.14, 0.22);
    this.cb.onFlash?.('damage');
    this.log(`${foe.name} HITS ${target.name} FOR ${dmg} DAMAGE!`, 'danger');

    if (target.hp <= 0) {
      this.log(`${target.name} HAS FALLEN UNCONSCIOUS!`, 'danger');
    }

    // Check total party wipe
    if (this.party.every((h) => h.hp <= 0)) {
      this.gameOver = true;
      this.paused = true;
      this.cb.onDefeat?.();
    }
  }

  // ==================== INVENTORY, PAPERDOLL, CONSUMABLES & CAMP ====================
  clickBackpackSlot(heroIdx, slotIdx, rightClick = false) {
    const hero = this.party[heroIdx];
    if (!hero) return;
    const existing = hero.backpack[slotIdx];

    if (rightClick && existing) {
      this.quickUseItem(heroIdx, existing, () => {
        hero.backpack[slotIdx] = null;
      });
      return;
    }

    // Swap held item with slot
    hero.backpack[slotIdx] = this.heldItem;
    this.heldItem = existing;
    audio.playClick();
    this.cb.onHudDirty();
  }

  clickEquipSlot(heroIdx, equipKey, rightClick = false) {
    const hero = this.party[heroIdx];
    if (!hero) return;
    const existing = hero.equip[equipKey];

    if (rightClick && existing) {
      this.quickUseItem(heroIdx, existing, () => {
        hero.equip[equipKey] = null;
      });
      return;
    }

    if (this.heldItem) {
      const def = ITEMS[this.heldItem.itemId];
      if (!def.slots || !def.slots.includes(equipKey)) {
        this.log(`${def.name} CANNOT BE EQUIPPED IN THAT SLOT.`, 'warn');
        audio.playBump();
        return;
      }
      // Stack arrows in quiver
      if (equipKey === 'quiver' && existing && existing.itemId === this.heldItem.itemId && def.stackable) {
        existing.qty += this.heldItem.qty;
        this.heldItem = null;
        audio.playPickup();
        this.cb.onHudDirty();
        return;
      }
    }

    hero.equip[equipKey] = this.heldItem;
    this.heldItem = existing;
    audio.playClick();
    this.cb.onHudDirty();
  }

  quickUseItem(heroIdx, inst, clearSlotFn) {
    const hero = this.party[heroIdx];
    const def = ITEMS[inst.itemId];
    if (!def) return;

    if (def.type === 'consumable') {
      this.consumeItemOnHero(heroIdx, inst, clearSlotFn);
    } else if (def.type === 'food') {
      this.eatRation(heroIdx, inst, clearSlotFn);
    } else if (def.type === 'scroll') {
      const sp = SPELLS[def.spellId];
      if (sp) {
        clearSlotFn();
        this.inventoryHeroIdx = null;
        this._executeSpell(heroIdx, sp);
      }
    } else if (def.slots && def.slots.length > 0) {
      // Auto-equip into first compatible empty slot (or swap first slot)
      const targetSlot = def.slots.find((s) => !hero.equip[s]) || def.slots[0];
      const prev = hero.equip[targetSlot];
      clearSlotFn();
      hero.equip[targetSlot] = inst;
      if (prev) {
        const emptyBp = hero.backpack.findIndex((b) => !b);
        if (emptyBp !== -1) hero.backpack[emptyBp] = prev;
        else this.heldItem = prev;
      }
      audio.playClick();
      this.log(`${hero.name} EQUIPPED ${def.name}.`, 'info');
      this.cb.onHudDirty();
    }
  }

  consumeItemOnHero(heroIdx, inst, clearSlotFn) {
    const hero = this.party[heroIdx];
    const def = ITEMS[inst.itemId];
    if (!hero || !def) return;

    if (def.effect === 'heal') {
      const maxHp = this.getHeroMaxHp(hero);
      const wasDown = hero.hp <= 0;
      hero.hp = Math.min(maxHp, Math.max(0, hero.hp) + def.amount);
      clearSlotFn();
      audio.playDrink();
      this.cb.onFlash?.('heal');
      this.log(
        wasDown
          ? `${hero.name} REVIVES WITH ${def.name}!`
          : `${hero.name} DRINKS ${def.name} (+${def.amount} HP).`,
        'heal'
      );
    } else if (def.effect === 'antidote') {
      const maxHp = this.getHeroMaxHp(hero);
      hero.poisoned = false;
      hero.hp = Math.min(maxHp, Math.max(1, hero.hp) + def.amount);
      hero.food = Math.min(100, hero.food + 25);
      clearSlotFn();
      audio.playDrink();
      this.log(`${hero.name} DRINKS ${def.name} (+${def.amount} HP, +25% FOOD).`, 'heal');
    } else if (def.effect === 'mana') {
      if (hero.casterSchool) {
        hero.spells = getDefaultSpellSlots(hero.casterSchool);
        clearSlotFn();
        audio.playSpell('arcane');
        this.log(`${hero.name}'S MEMORIZED SPELLS ARE FULLY RESTORED!`, 'spell');
      } else {
        this.log(`${hero.name} IS NOT A SPELLCASTER — GIVE TO ANDRELA, BEARDMAN, OR AMBER.`, 'warn');
        audio.playBump();
      }
    }
    this.cb.onHudDirty();
  }

  eatRation(heroIdx, inst = null, clearSlotFn = null) {
    const hero = this.party[heroIdx];
    if (!hero) return;

    // If holding rations on cursor, consume that
    if (!inst && this.heldItem && ITEMS[this.heldItem.itemId]?.type === 'food') {
      inst = this.heldItem;
      clearSlotFn = () => {
        this.heldItem = null;
      };
    }

    // Otherwise auto-find rations in hero's pack (or any party pack!)
    if (!inst) {
      const bpIdx = hero.backpack.findIndex((b) => b && ITEMS[b.itemId]?.type === 'food');
      if (bpIdx !== -1) {
        inst = hero.backpack[bpIdx];
        clearSlotFn = () => {
          hero.backpack[bpIdx] = null;
        };
      } else {
        for (const mate of this.party) {
          const mIdx = mate.backpack.findIndex((b) => b && ITEMS[b.itemId]?.type === 'food');
          if (mIdx !== -1) {
            inst = mate.backpack[mIdx];
            clearSlotFn = () => {
              mate.backpack[mIdx] = null;
            };
            break;
          }
        }
      }
    }

    if (!inst) {
      this.log('NO RATIONS REMAINING IN PARTY PACKS!', 'warn');
      audio.playBump();
      return;
    }

    const def = ITEMS[inst.itemId];
    hero.food = Math.min(100, hero.food + (def.foodAmount || 45));
    if (hero.hp > 0) {
      hero.hp = Math.min(this.getHeroMaxHp(hero), hero.hp + 6);
    }
    clearSlotFn();
    audio.playDrink();
    this.log(`${hero.name} EATS ${def.name} (FOOD ${hero.food}%).`, 'heal');
    this.cb.onHudDirty();
  }

  swapPartyOrder(idxA, idxB) {
    if (idxA === idxB || idxA < 0 || idxB < 0 || idxA >= this.party.length || idxB >= this.party.length) return;
    const tmp = this.party[idxA];
    this.party[idxA] = this.party[idxB];
    this.party[idxB] = tmp;
    audio.playClick();
    this.log(`SWAPPED ${this.party[idxA].name} AND ${this.party[idxB].name} IN FORMATION.`, 'info');
    this.cb.onHudDirty();
  }

  campAndRest() {
    // Prevent resting if an enemy is right next to you
    const dangerClose = this.currentLevel.enemies.some(
      (e) => e.hp > 0 && Math.abs(e.x - this.x) + Math.abs(e.y - this.y) <= 2
    );
    if (dangerClose) {
      audio.playBump();
      this.log('CANNOT CAMP — MONSTERS ARE LURKING TOO CLOSE!', 'warn');
      return { ok: false, msg: 'Monsters are too close! Clear nearby enemies or retreat behind a closed door.' };
    }

    // Consume 1 ration if available for full restore
    const hadRation = this.consumePartyItem('rations');
    for (const h of this.party) {
      const maxHp = this.getHeroMaxHp(h);
      h.hp = maxHp;
      h.poisoned = false;
      h.food = hadRation ? Math.min(100, h.food + 35) : Math.max(15, h.food - 12);
      if (h.casterSchool) {
        h.spells = getDefaultSpellSlots(h.casterSchool);
      }
    }
    audio.playSpell('heal');
    this.log(
      hadRation
        ? 'PARTY RESTED & ATE RATIONS. ALL HP AND SPELLS FULLY RESTORED!'
        : 'PARTY RESTED WITHOUT RATIONS. ALL HP AND SPELLS RESTORED!',
      'heal'
    );
    this.cb.onHudDirty();
    return {
      ok: true,
      msg: hadRation
        ? '8 hours pass peacefully. Your party shares Iron Rations — all Hit Points, Cleric Prayers, and Arcane Spells are fully restored!'
        : '8 hours pass in the cold dark. All Hit Points and Spells are restored (tip: gather Iron Rations to keep Food high).'
    };
  }

  // ==================== SAVE / LOAD ====================
  saveGame() {
    try {
      const payload = {
        savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        levelIdx: this.levelIdx,
        x: this.x,
        y: this.y,
        dir: this.dir,
        gold: this.gold,
        stepsTaken: this.stepsTaken,
        monstersSlain: this.monstersSlain,
        secretsFound: this.secretsFound,
        elapsedSec: this.elapsedSec,
        party: this.party,
        heldItem: this.heldItem,
        buffs: this.buffs,
        quests: this.quests,
        levelsState: this.levels.map((l) => ({
          doors: l.doors.map((d) => ({ id: d.id, isOpen: d.isOpen, locked: d.locked })),
          secrets: l.secrets.map((s) => ({ id: s.id, opened: s.opened })),
          wallProps: l.wallProps.filter((w) => w.kind === 'lever').map((w) => ({ id: w.id, pulled: w.pulled })),
          floorProps: l.floorProps.filter((f) => f.kind === 'chest').map((f) => ({ id: f.id, opened: f.opened })),
          groundItems: l.groundItems,
          npcs: l.npcs.map((n) => ({ id: n.id, freed: n.freed })),
          triggers: l.triggers.map((t) => ({ id: t.id, fired: t.fired })),
          enemies: l.enemies.map((e) => ({ id: e.id, type: e.type, x: e.x, y: e.y, slot: e.slot, hp: e.hp })),
          explored: l.explored
        }))
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      this.log('EXPEDITION SAVED TO CHRONICLE.', 'gold');
      return true;
    } catch {
      return false;
    }
  }

  static getSaveMeta() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      return `LVL ${p.levelIdx + 1} • ${p.party.length} HEROES • SAVED ${p.savedAt}`;
    } catch {
      return null;
    }
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const p = JSON.parse(raw);
      this.reset();
      this.levelIdx = p.levelIdx;
      this.x = p.x;
      this.y = p.y;
      this.dir = p.dir;
      this.gold = p.gold;
      this.stepsTaken = p.stepsTaken;
      this.monstersSlain = p.monstersSlain;
      this.secretsFound = p.secretsFound;
      this.elapsedSec = p.elapsedSec || 0;
      this.party = p.party;
      this.heldItem = p.heldItem || null;
      this.buffs = p.buffs || { bless: 0, ward: 0, haste: 0 };
      this.quests = p.quests || this.quests;

      p.levelsState.forEach((ls, idx) => {
        const lvl = this.levels[idx];
        ls.doors.forEach((sd) => {
          const d = lvl.doors.find((x) => x.id === sd.id);
          if (d) {
            d.isOpen = sd.isOpen;
            d.locked = sd.locked;
          }
        });
        ls.secrets.forEach((ss) => {
          const s = lvl.secrets.find((x) => x.id === ss.id);
          if (s) s.opened = ss.opened;
        });
        ls.wallProps.forEach((sw) => {
          const w = lvl.wallProps.find((x) => x.id === sw.id);
          if (w) w.pulled = sw.pulled;
        });
        ls.floorProps.forEach((sf) => {
          const f = lvl.floorProps.find((x) => x.id === sf.id);
          if (f) f.opened = sf.opened;
        });
        lvl.groundItems = ls.groundItems;
        ls.npcs.forEach((sn) => {
          const n = lvl.npcs.find((x) => x.id === sn.id);
          if (n) n.freed = sn.freed;
        });
        ls.triggers.forEach((st) => {
          const t = lvl.triggers.find((x) => x.id === st.id);
          if (t) t.fired = st.fired;
        });
        lvl.enemies = ls.enemies.map((se) => {
          const tpl = ENEMY_TEMPLATES[se.type];
          return {
            ...tpl,
            id: se.id,
            x: se.x,
            y: se.y,
            slot: se.slot || 0,
            hp: se.hp,
            attackCd: 1.5,
            moveCd: 1.6,
            stunTimer: 0,
            alerted: false
          };
        });
        lvl.explored = ls.explored;
      });

      this.log('LOADED SAVED EXPEDITION.', 'gold');
      return true;
    } catch {
      return false;
    }
  }
}
