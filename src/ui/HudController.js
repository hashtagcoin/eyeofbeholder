import { ITEMS } from '../game/items.js';
import { SPELLS } from '../game/spells.js';
import { GameState } from '../game/state.js';
import { audio } from '../game/audio.js';

export class HudController {
  constructor(state, callbacks) {
    this.state = state;
    this.cb = callbacks; // onStartNew, onLoadSave, onToggleSmooth, onToggleVga
    this.swapPendingIdx = null;
    this.spellScrollOffset = 0;
    this.tooltipFadeTimer = null;
    this.tooltipHideTimer = null;

    this._cacheDom();
    this._bindStaticControls();
  }

  _cacheDom() {
    this.el = {
      titleScreen: document.getElementById('title-screen'),
      gameCabinet: document.getElementById('game-cabinet'),
      btnNewGame: document.getElementById('btn-new-game'),
      btnContinue: document.getElementById('btn-continue-game'),
      continueMeta: document.getElementById('continue-meta'),
      btnTitleRoster: document.getElementById('btn-title-roster'),
      btnTitleControls: document.getElementById('btn-title-controls'),

      levelBadge: document.getElementById('level-badge'),
      hoverLabel: document.getElementById('hover-label'),
      actionHint: document.getElementById('viewport-action-hint'),
      viewportFlash: document.getElementById('viewport-flash'),
      viewportCutscene: document.getElementById('viewport-cutscene'),
      cutsceneImg: document.getElementById('cutscene-img'),
      vgaOverlay: document.getElementById('vga-overlay'),

      coordsMini: document.getElementById('coords-mini'),
      compassWidget: document.getElementById('compass-widget'),
      spellbookPanel: document.getElementById('spellbook-panel'),
      spellTabs: document.getElementById('spell-tabs'),
      spellList: document.getElementById('spell-list'),
      btnAbortSpell: document.getElementById('btn-abort-spell'),
      btnSpellUp: document.getElementById('btn-spell-up'),
      btnSpellDown: document.getElementById('btn-spell-down'),

      partyGridView: document.getElementById('party-grid-view'),
      partyContainer: document.getElementById('party-cards-container'),

      invView: document.getElementById('inventory-view'),
      invPortrait: document.getElementById('inv-portrait'),
      invHeroName: document.getElementById('inv-hero-name'),
      invHeroClass: document.getElementById('inv-hero-class'),
      invHpFill: document.getElementById('inv-hp-fill'),
      invHpNum: document.getElementById('inv-hp-num'),
      invFoodFill: document.getElementById('inv-food-fill'),
      invFoodNum: document.getElementById('inv-food-num'),
      invBackpack: document.getElementById('inv-backpack-grid'),
      btnEatRations: document.getElementById('btn-eat-rations'),
      btnInvStats: document.getElementById('btn-inv-stats'),
      btnPrevHero: document.getElementById('btn-prev-hero'),
      btnNextHero: document.getElementById('btn-next-hero'),
      btnCloseInv: document.getElementById('btn-close-inventory'),
      paperdollPane: document.getElementById('paperdoll-pane'),
      statsPane: document.getElementById('stats-pane'),
      statsSheetContent: document.getElementById('stats-sheet-content'),
      quiverBadge: document.getElementById('quiver-count-badge'),

      messageLog: document.getElementById('message-log'),
      btnOpenMap: document.getElementById('btn-open-map'),
      btnOpenQuest: document.getElementById('btn-open-quest'),
      btnOpenCamp: document.getElementById('btn-open-camp'),

      dialogueOverlay: document.getElementById('dialogue-overlay'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueChoices: document.getElementById('dialogue-choices'),

      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      btnModalClose: document.getElementById('btn-modal-close'),

      levelTransition: document.getElementById('level-transition'),
      transEyebrow: document.getElementById('trans-eyebrow'),
      transTitle: document.getElementById('trans-title'),
      transDesc: document.getElementById('trans-desc'),
      btnTransContinue: document.getElementById('btn-trans-continue'),

      heldCursor: document.getElementById('held-item-cursor'),
      heldImg: document.getElementById('held-item-img'),
      heldQty: document.getElementById('held-item-qty'),
      tooltip: document.getElementById('rich-tooltip')
    };
  }

  _bindStaticControls() {
    // Title screen buttons
    this.el.btnNewGame.addEventListener('click', () => {
      audio.init();
      audio.playFanfare();
      this.cb.onStartNew();
    });

    this.el.btnContinue.addEventListener('click', () => {
      audio.init();
      audio.playUnlock();
      this.cb.onLoadSave();
    });

    this.el.btnTitleRoster.addEventListener('click', () => {
      audio.playClick();
      this.openRosterModal();
    });

    this.el.btnTitleControls.addEventListener('click', () => {
      audio.playClick();
      this.openControlsModal();
    });

    // 6-button movement pad
    document.querySelectorAll('#movement-pad .move-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.action;
        if (act === 'turnLeft') this.state.turn(-1);
        else if (act === 'turnRight') this.state.turn(1);
        else if (act === 'forward') this.state.moveRelative(1, 0);
        else if (act === 'backward') this.state.moveRelative(-1, 0);
        else if (act === 'strafeLeft') this.state.moveRelative(0, -1);
        else if (act === 'strafeRight') this.state.moveRelative(0, 1);
      });
    });

    // Spellbook tabs & controls
    this.el.spellTabs.querySelectorAll('.spell-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.state.activeSpellCircle = Number(tab.dataset.circle);
        this.state.selectedSpellIdx = 0;
        this.spellScrollOffset = 0;
        audio.playClick();
        this.render();
      });
    });

    this.el.btnAbortSpell.addEventListener('click', () => {
      this.state.activeCasterIdx = null;
      audio.playClick();
      this.render();
    });

    this.el.btnSpellUp.addEventListener('click', () => {
      this.spellScrollOffset = Math.max(0, this.spellScrollOffset - 1);
      audio.playClick();
      this.renderSpellbook();
    });

    this.el.btnSpellDown.addEventListener('click', () => {
      this.spellScrollOffset++;
      audio.playClick();
      this.renderSpellbook();
    });

    // Inventory controls
    this.el.btnCloseInv.addEventListener('click', () => {
      this.state.inventoryHeroIdx = null;
      this.state.showStatsSheet = false;
      audio.playClick();
      this.render();
    });

    this.el.btnPrevHero.addEventListener('click', () => {
      if (this.state.inventoryHeroIdx === null) return;
      const n = this.state.party.length;
      this.state.inventoryHeroIdx = (this.state.inventoryHeroIdx - 1 + n) % n;
      audio.playClick();
      this.render();
    });

    this.el.btnNextHero.addEventListener('click', () => {
      if (this.state.inventoryHeroIdx === null) return;
      const n = this.state.party.length;
      this.state.inventoryHeroIdx = (this.state.inventoryHeroIdx + 1) % n;
      audio.playClick();
      this.render();
    });

    this.el.btnInvStats.addEventListener('click', () => {
      this.state.showStatsSheet = !this.state.showStatsSheet;
      audio.playClick();
      this.render();
    });

    this.el.btnEatRations.addEventListener('click', () => {
      if (this.state.inventoryHeroIdx !== null) {
        this.state.eatRation(this.state.inventoryHeroIdx);
      }
    });

    // Paperdoll equipment slot bindings
    this.el.paperdollPane.querySelectorAll('.equip-slot').forEach((slotEl) => {
      const equipKey = slotEl.dataset.equip;
      slotEl.addEventListener('click', () => {
        if (this.state.inventoryHeroIdx !== null) {
          this.state.clickEquipSlot(this.state.inventoryHeroIdx, equipKey, false);
        }
      });
      slotEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (this.state.inventoryHeroIdx !== null) {
          this.state.clickEquipSlot(this.state.inventoryHeroIdx, equipKey, true);
        }
      });
      slotEl.addEventListener('mouseenter', (e) => this._showEquipTooltip(e, equipKey));
      slotEl.addEventListener('mouseleave', () => this.hideTooltip());
    });

    // Bottom console buttons
    this.el.btnOpenMap.addEventListener('click', () => {
      audio.playClick();
      this.openAutomapModal();
    });
    this.el.btnOpenQuest.addEventListener('click', () => {
      audio.playClick();
      this.openQuestModal();
    });
    this.el.btnOpenCamp.addEventListener('click', () => {
      audio.playClick();
      this.openCampModal();
    });

    // Modal close
    this.el.btnModalClose.addEventListener('click', () => this.closeModal());
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop) this.closeModal();
    });

    // Held item cursor follows mouse / pointer / touch cleanly
    const isMobileLandscape = () =>
      window.matchMedia('(max-height: 580px) and (orientation: landscape), (max-width: 960px) and (orientation: landscape)').matches;

    const moveCursor = (clientX, clientY) => {
      if (this.state.heldItem) {
        this.el.heldCursor.style.left = `${clientX + 6}px`;
        this.el.heldCursor.style.top = `${clientY + 6}px`;
      }
      if (!this.el.tooltip.classList.contains('hidden') && !isMobileLandscape()) {
        const tx = Math.min(window.innerWidth - 265, clientX + 16);
        const ty = Math.min(window.innerHeight - 120, clientY + 14);
        this.el.tooltip.style.left = `${Math.max(8, tx)}px`;
        this.el.tooltip.style.top = `${Math.max(8, ty)}px`;
      }
    };
    window.addEventListener('mousemove', (e) => moveCursor(e.clientX, e.clientY));
    window.addEventListener('pointermove', (e) => moveCursor(e.clientX, e.clientY));
  }

  refreshTitleSaveState() {
    const meta = GameState.getSaveMeta();
    if (meta) {
      this.el.btnContinue.disabled = false;
      this.el.continueMeta.textContent = meta;
    } else {
      this.el.btnContinue.disabled = true;
      this.el.continueMeta.textContent = 'NO SAVED EXPEDITION';
    }
  }

  showGameCabinet() {
    this.el.titleScreen.classList.remove('active');
    this.el.titleScreen.classList.add('hidden');
    this.el.gameCabinet.classList.remove('hidden');
    this.render();
  }

  showTitleScreen() {
    this.closeModal();
    this.el.gameCabinet.classList.add('hidden');
    this.el.titleScreen.classList.remove('hidden');
    this.el.titleScreen.classList.add('active');
    this.refreshTitleSaveState();
  }

  setHoverMeta(meta) {
    if (!meta || !meta.label) {
      this.el.hoverLabel.classList.add('hidden');
      this.el.actionHint.classList.add('hidden');
      return;
    }
    this.el.hoverLabel.textContent = meta.label;
    this.el.hoverLabel.classList.remove('hidden');
    if (meta.kind === 'enemy') {
      this.el.actionHint.textContent = 'CLICK TO STRIKE • OR USE HERO WEAPONS';
      this.el.actionHint.classList.remove('hidden');
    } else if (meta.kind === 'lever' || meta.kind === 'door' || meta.kind === 'keyhole' || meta.kind === 'chest' || meta.kind === 'secret' || meta.kind === 'npc' || meta.kind === 'groundItem' || meta.kind === 'stairs') {
      this.el.actionHint.textContent = 'CLICK TO INTERACT (OR PRESS SPACE)';
      this.el.actionHint.classList.remove('hidden');
    } else {
      this.el.actionHint.classList.add('hidden');
    }
  }

  flashViewport(kind) {
    const cls = `flash-${kind}`;
    this.el.viewportFlash.className = '';
    void this.el.viewportFlash.offsetWidth;
    this.el.viewportFlash.className = cls;
  }

  renderLog(logs) {
    const recent = logs.slice(-5);
    this.el.messageLog.innerHTML = recent
      .map((entry) => `<div class="log-line log-${entry.kind}">${entry.text}</div>`)
      .join('');
    this.el.messageLog.scrollTop = this.el.messageLog.scrollHeight;
  }

  showDialogue(payload) {
    if (!payload) {
      this.el.dialogueOverlay.classList.add('hidden');
      this.el.viewportCutscene.classList.add('hidden');
      return;
    }
    if (payload.cutscene) {
      this.el.cutsceneImg.src = payload.cutscene;
      this.el.viewportCutscene.classList.remove('hidden');
    } else {
      this.el.viewportCutscene.classList.add('hidden');
    }

    this.el.dialogueText.textContent = payload.text;
    this.el.dialogueChoices.innerHTML = '';
    payload.choices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.className = `dialogue-choice-btn ${idx === 0 ? 'primary' : ''}`;
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        audio.playClick();
        ch.action();
      });
      this.el.dialogueChoices.appendChild(btn);
    });
    this.el.dialogueOverlay.classList.remove('hidden');
  }

  showLevelTransition(targetLevelIdx, direction = 'down') {
    const targetLevel = this.state.levels[targetLevelIdx]?.def;
    const banner = document.getElementById('trans-banner');
    const btnLbl = document.getElementById('trans-btn-label');
    const btnStay = document.getElementById('btn-trans-stay');

    if (banner && targetLevel?.cutscene) {
      banner.src = targetLevel.cutscene;
      banner.classList.remove('hidden');
    }
    if (direction === 'up') {
      this.el.transEyebrow.textContent = 'CONFIRM LEVEL RETURN';
      this.el.transTitle.textContent = `RETURN TO ${targetLevel?.name || 'PREVIOUS LEVEL'}?`;
      this.el.transDesc.textContent =
        'Are you sure you wish to ascend the staircase back to the previous dungeon level? Choose STAY ON THIS LEVEL to keep exploring here.';
      if (btnLbl) btnLbl.textContent = `ASCEND TO ${targetLevel?.name || 'PREVIOUS LEVEL'}`;
    } else {
      this.el.transEyebrow.textContent = targetLevel?.subtitle || 'DESCENDING DEEPER';
      this.el.transTitle.textContent = targetLevel?.name || 'NEXT LEVEL';
      this.el.transDesc.textContent =
        targetLevel?.transitionDesc || 'Darkness thickens as you descend deeper beneath Waterdeep.';
      if (btnLbl) btnLbl.textContent = `DESCEND TO ${targetLevel?.name || 'NEXT LEVEL'}`;
    }

    this.el.levelTransition.classList.remove('hidden');

    if (btnStay) {
      btnStay.onclick = () => {
        this.el.levelTransition.classList.add('hidden');
        audio.playClick();
        // Step safely 1 tile away from stairsDown if standing directly on it so user isn't trapped
        const sd = this.state.currentLevel.def.stairsDown;
        if (sd && this.state.x === sd.x && this.state.y === sd.y) {
          this.state.y = Math.min(this.state.currentLevel.def.grid.length - 2, sd.y + 1);
          this.state.dir = 2;
          this.state.cb.getEngine()?.syncCameraTarget(this.state.x, this.state.y, this.state.dir);
        }
        this.state.paused = false;
        this.render();
      };
    }

    this.el.btnTransContinue.onclick = () => {
      this.el.levelTransition.classList.add('hidden');
      audio.playClick();
      if (direction === 'up') {
        // Place safely south of the destination's exit gate facing South so it never re-triggers stairsDown!
        this.state.switchToLevel(targetLevelIdx, { x: 7, y: 3, dir: 2 });
      } else {
        this.state.switchToLevel(targetLevelIdx);
      }
    };
  }

  render() {
    const s = this.state;
    this.el.levelBadge.textContent = s.currentLevel.def.name;
    const dirs = ['N', 'E', 'S', 'W'];
    this.el.coordsMini.textContent = `${dirs[s.dir]} (${s.x},${s.y}) • ${s.gold} GP`;

    // Held item cursor
    if (s.heldItem) {
      const def = ITEMS[s.heldItem.itemId];
      this.el.heldImg.src = def.icon;
      this.el.heldQty.textContent = def.stackable ? s.heldItem.qty : '';
      this.el.heldCursor.classList.remove('hidden');
    } else {
      this.el.heldCursor.classList.add('hidden');
    }

    // Bottom-left: Spellbook vs Dome Compass
    if (s.activeCasterIdx !== null && s.party[s.activeCasterIdx]) {
      this.el.compassWidget.classList.add('hidden');
      this.el.spellbookPanel.classList.remove('hidden');
      this.renderSpellbook();
    } else {
      this.el.spellbookPanel.classList.add('hidden');
      this.el.compassWidget.classList.remove('hidden');
    }

    // Right column: Party Grid vs Character Inventory/Paperdoll
    if (s.inventoryHeroIdx !== null && s.party[s.inventoryHeroIdx]) {
      this.el.partyGridView.classList.add('hidden');
      this.el.invView.classList.remove('hidden');
      this.renderInventory();
    } else {
      this.el.invView.classList.add('hidden');
      this.el.partyGridView.classList.remove('hidden');
      this.renderPartyGrid();
    }
  }

  renderPartyGrid() {
    const s = this.state;
    const container = this.el.partyContainer;
    container.innerHTML = '';

    const buffed = s.hasAnyBuff();

    // Always render 6 card slots (2x3 classic EOB layout: active heroes + empty recruitable slots!)
    for (let i = 0; i < 6; i++) {
      const hero = s.party[i];
      if (!hero) {
        const empty = document.createElement('div');
        empty.className = 'hero-card-empty';
        empty.innerHTML = `
          <div class="empty-slot-label">${i === 4 ? 'SLOT V • RESCUE PRINCE KEIRGAR' : 'SLOT VI • CAPTIVE ALLY'}</div>
        `;
        container.appendChild(empty);
        continue;
      }

      const maxHp = s.getHeroMaxHp(hero);
      const hpPct = Math.max(0, Math.min(100, (hero.hp / maxHp) * 100));
      const hpColor = hpPct > 50 ? 'hp-high' : hpPct > 25 ? 'hp-mid' : 'hp-low';
      const dead = hero.hp <= 0;
      const isFront = i < 2;
      const isCasterActive = s.activeCasterIdx === i;

      const card = document.createElement('div');
      card.className = `hero-card ${buffed && !dead ? 'buffed-border' : ''} ${dead ? 'hero-dead' : ''} ${isCasterActive ? 'caster-active' : ''} ${this.swapPendingIdx === i ? 'swap-selected' : ''}`;

      const mhInst = hero.equip.mainHand;
      const ohInst = hero.equip.offHand;
      const mhDef = mhInst ? ITEMS[mhInst.itemId] : null;
      const ohDef = ohInst ? ITEMS[ohInst.itemId] : null;

      card.innerHTML = `
        <div class="hero-card-top">
          <span class="hero-name">${hero.name}</span>
          <span class="hero-row-tag" title="Click to swap front/back formation">${isFront ? 'FRONT' : 'BACK'}</span>
        </div>
        <div class="hero-card-mid">
          <div class="hero-portrait-box" title="Click to open Inventory / Drop item to give">
            <img src="${hero.portrait}" alt="${hero.name}" />
            ${dead ? '<div class="dead-overlay">FALLEN</div>' : ''}
            ${hero.hurtBadge ? `
              <div class="starburst-badge red">
                <img src="/assets/ui/badge_hit_red.png" alt="" />
                <span>${hero.hurtBadge.text}</span>
              </div>` : ''}
          </div>
          <div class="hero-hands-col">
            <button class="hand-slot ${hero.mainCd > 0 ? 'on-cooldown' : ''}" data-hand="mainHand" title="${mhDef ? `${mhDef.name} — Click to use/attack` : 'Unarmed — Click to strike'}">
              ${mhDef ? `<img src="${mhDef.icon}" alt="${mhDef.name}" />` : '<span class="bare-hand">FIST</span>'}
              ${hero.mainCd > 0 ? '<div class="dither-cd"></div>' : ''}
              ${hero.mainBadge ? `
                <div class="starburst-badge green">
                  <img src="/assets/ui/badge_hit_green.png" alt="" />
                  <span>${hero.mainBadge.text}</span>
                </div>` : ''}
            </button>
            <button class="hand-slot ${hero.offCd > 0 ? 'on-cooldown' : ''}" data-hand="offHand" title="${ohDef ? `${ohDef.name} — Click to use/attack` : 'Off Hand Empty'}">
              ${ohDef ? `<img src="${ohDef.icon}" alt="${ohDef.name}" />` : '<span class="bare-hand">FIST</span>'}
              ${hero.offCd > 0 ? '<div class="dither-cd"></div>' : ''}
              ${hero.offBadge ? `
                <div class="starburst-badge green">
                  <img src="/assets/ui/badge_hit_green.png" alt="" />
                  <span>${hero.offBadge.text}</span>
                </div>` : ''}
            </button>
          </div>
        </div>
        <div class="hero-hp-row">
          <span class="hp-lbl">HP</span>
          <div class="eob-bar-track">
            <div class="eob-bar-fill ${hpColor}" style="width:${hpPct}%"></div>
            <span class="eob-bar-text">${hero.hp}/${maxHp}</span>
          </div>
        </div>
      `;

      // Portrait click -> Give held item or open Inventory!
      const pBox = card.querySelector('.hero-portrait-box');
      pBox.addEventListener('click', () => {
        if (s.heldItem) {
          const def = ITEMS[s.heldItem.itemId];
          if (def.type === 'consumable') {
            s.consumeItemOnHero(i, s.heldItem, () => {
              s.heldItem = null;
            });
            return;
          }
          if (def.type === 'food') {
            s.eatRation(i, s.heldItem, () => {
              s.heldItem = null;
            });
            return;
          }
          const emptyBp = hero.backpack.findIndex((b) => !b);
          if (emptyBp !== -1) {
            hero.backpack[emptyBp] = s.heldItem;
            s.heldItem = null;
            audio.playPickup();
            s.log(`GAVE ${def.name} TO ${hero.name}.`, 'info');
            this.render();
            return;
          }
        }
        s.inventoryHeroIdx = i;
        s.showStatsSheet = false;
        audio.playClick();
        this.render();
      });

      // Row tag click -> Swap hero formation positions!
      const rowTag = card.querySelector('.hero-row-tag');
      rowTag.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.swapPendingIdx === null) {
          this.swapPendingIdx = i;
          audio.playClick();
          s.log(`SELECT ANOTHER HERO'S FRONT/BACK TAG TO SWAP WITH ${hero.name}.`, 'info');
          this.render();
        } else {
          s.swapPartyOrder(this.swapPendingIdx, i);
          this.swapPendingIdx = null;
        }
      });

      // Hand buttons -> Attack / Cast Spell / Right-click inspect!
      card.querySelectorAll('.hand-slot').forEach((hb) => {
        const hand = hb.dataset.hand;
        hb.addEventListener('click', () => s.heroUseHand(i, hand));
        hb.addEventListener('mouseenter', (e) => {
          const inst = hero.equip[hand];
          if (inst) this.showItemTooltip(e, inst);
        });
        hb.addEventListener('mouseleave', () => this.hideTooltip());
      });

      container.appendChild(card);
    }
  }

  renderInventory() {
    const s = this.state;
    const heroIdx = s.inventoryHeroIdx;
    const hero = s.party[heroIdx];
    if (!hero) return;

    const maxHp = s.getHeroMaxHp(hero);
    const hpPct = Math.max(0, Math.min(100, (hero.hp / maxHp) * 100));
    const foodPct = Math.max(0, Math.min(100, hero.food));

    this.el.invPortrait.src = hero.portrait;
    this.el.invHeroName.textContent = hero.name;
    this.el.invHeroClass.textContent = `${hero.race.toUpperCase()} ${hero.className.toUpperCase()} LVL ${hero.level}`;

    this.el.invHpFill.style.width = `${hpPct}%`;
    this.el.invHpFill.className = `eob-bar-fill ${hpPct > 50 ? 'hp-high' : hpPct > 25 ? 'hp-mid' : 'hp-low'}`;
    this.el.invHpNum.textContent = `${hero.hp}/${maxHp}`;

    this.el.invFoodFill.style.width = `${foodPct}%`;
    this.el.invFoodNum.textContent = `${Math.round(foodPct)}%`;

    // Render 2x7 Backpack Grid (14 slots)
    this.el.invBackpack.innerHTML = '';
    hero.backpack.forEach((inst, slotIdx) => {
      const slot = document.createElement('div');
      slot.className = 'bp-slot';
      if (inst) {
        const def = ITEMS[inst.itemId];
        slot.innerHTML = `<img src="${def.icon}" alt="${def.name}" />${def.stackable ? `<span class="slot-qty">${inst.qty}</span>` : ''}`;
      }
      slot.addEventListener('click', () => s.clickBackpackSlot(heroIdx, slotIdx, false));
      slot.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        s.clickBackpackSlot(heroIdx, slotIdx, true);
      });
      slot.addEventListener('mouseenter', (e) => {
        if (inst) this.showItemTooltip(e, inst);
      });
      slot.addEventListener('mouseleave', () => this.hideTooltip());
      this.el.invBackpack.appendChild(slot);
    });

    // Toggle Paperdoll vs Character Stats Sheet
    this.el.btnInvStats.textContent = s.showStatsSheet ? 'GEAR' : 'STATS';
    if (s.showStatsSheet) {
      this.el.paperdollPane.classList.add('hidden');
      this.el.statsPane.classList.remove('hidden');
      const ac = s.getHeroAc(hero);
      const hitB = s.getHeroHitBonus(hero);
      const dmgB = s.getHeroDmgBonus(hero);
      this.el.statsSheetContent.innerHTML = `
        <div class="stat-title">${hero.name} — ${hero.className.toUpperCase()}</div>
        <div class="stat-grid">
          <div class="stat-row"><span>STR</span><strong>${hero.stats.STR}</strong></div>
          <div class="stat-row"><span>DEX</span><strong>${hero.stats.DEX}</strong></div>
          <div class="stat-row"><span>CON</span><strong>${hero.stats.CON}</strong></div>
          <div class="stat-row"><span>INT</span><strong>${hero.stats.INT}</strong></div>
          <div class="stat-row"><span>WIS</span><strong>${hero.stats.WIS}</strong></div>
          <div class="stat-row"><span>CHA</span><strong>${hero.stats.CHA}</strong></div>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-meta-row"><span>ARMOR CLASS (AC)</span><strong>${ac}</strong></div>
        <div class="stat-meta-row"><span>BASE THAC0</span><strong>${hero.baseThac0}</strong></div>
        <div class="stat-meta-row"><span>HIT / DMG BONUS</span><strong>+${hitB} / +${dmgB}</strong></div>
        <div class="stat-meta-row"><span>EXPERIENCE (XP)</span><strong>${hero.xp}</strong></div>
        <div class="stat-meta-row"><span>NEXT LEVEL</span><strong>${hero.level * 1200} XP</strong></div>
        <div class="stat-tip">RIGHT-CLICK ANY ITEM TO QUICK-USE OR EQUIP. LEFT-CLICK TO PICK UP & PLACE.</div>
      `;
    } else {
      this.el.statsPane.classList.add('hidden');
      this.el.paperdollPane.classList.remove('hidden');

      // Populate Paperdoll Equipment Slots
      this.el.paperdollPane.querySelectorAll('.equip-slot').forEach((slotEl) => {
        const key = slotEl.dataset.equip;
        const inst = hero.equip[key];
        const prevImg = slotEl.querySelector('img');
        if (prevImg) prevImg.remove();
        if (inst) {
          const def = ITEMS[inst.itemId];
          const img = document.createElement('img');
          img.src = def.icon;
          img.alt = def.name;
          slotEl.prepend(img);
        }
      });

      const quiverArrows = hero.equip.quiver && hero.equip.quiver.itemId === 'arrows' ? hero.equip.quiver.qty : 0;
      this.el.quiverBadge.textContent = `${quiverArrows}`;
    }
  }

  renderSpellbook() {
    const s = this.state;
    const hero = s.party[s.activeCasterIdx];
    if (!hero || !hero.spells) return;

    this.el.spellTabs.querySelectorAll('.spell-tab').forEach((tab) => {
      const c = Number(tab.dataset.circle);
      tab.classList.toggle('active', c === s.activeSpellCircle);
      const count = (hero.spells[c] || []).length;
      tab.classList.toggle('empty-circle', count === 0);
    });

    const list = hero.spells[s.activeSpellCircle] || [];
    const maxVisible = 6;
    this.spellScrollOffset = Math.max(0, Math.min(Math.max(0, list.length - maxVisible), this.spellScrollOffset));
    const visible = list.slice(this.spellScrollOffset, this.spellScrollOffset + maxVisible);

    this.el.spellList.innerHTML = '';
    if (!visible.length) {
      this.el.spellList.innerHTML = `<div class="spell-empty">NO CIRCLE ${s.activeSpellCircle} SPELLS MEMORIZED.<br/>REST AT CAMP TO RESTORE.</div>`;
      return;
    }

    visible.forEach((spellId, localIdx) => {
      const realIdx = this.spellScrollOffset + localIdx;
      const sp = SPELLS[spellId];
      const row = document.createElement('button');
      row.className = `spell-row ${realIdx === s.selectedSpellIdx ? 'selected' : ''}`;
      row.textContent = sp.name;
      row.title = sp.desc;
      row.addEventListener('mouseenter', () => {
        s.selectedSpellIdx = realIdx;
        this.el.spellList.querySelectorAll('.spell-row').forEach((el, k) => {
          el.classList.toggle('selected', k === localIdx);
        });
      });
      row.addEventListener('click', () => {
        s.castMemorizedSpell(s.activeSpellCircle, realIdx);
      });
      this.el.spellList.appendChild(row);
    });
  }

  _showEquipTooltip(e, equipKey) {
    if (this.state.inventoryHeroIdx === null) return;
    const hero = this.state.party[this.state.inventoryHeroIdx];
    const inst = hero?.equip[equipKey];
    if (inst) this.showItemTooltip(e, inst);
  }

  showItemTooltip(e, inst) {
    const def = ITEMS[inst.itemId];
    if (!def) return;
    let statLine = '';
    if (def.dmgMin) statLine += `DMG ${def.dmgMin}-${def.dmgMax} • `;
    if (def.acBonus) statLine += `AC +${def.acBonus} • `;
    if (def.hitBonus) statLine += `HIT +${def.hitBonus} • `;
    if (def.hpBonus) statLine += `MAX HP +${def.hpBonus} • `;
    if (def.stackable) statLine += `QTY ${inst.qty} • `;
    statLine = statLine.replace(/ • $/, '');

    clearTimeout(this.tooltipFadeTimer);
    clearTimeout(this.tooltipHideTimer);
    this.el.tooltip.classList.remove('fading-out');

    this.el.tooltip.innerHTML = `
      <div class="tt-name">${def.name}</div>
      ${statLine ? `<div class="tt-stat">${statLine}</div>` : ''}
      <div class="tt-desc">${def.desc}</div>
    `;
    this.el.tooltip.classList.remove('hidden');

    const isMobile = window.matchMedia(
      '(max-height: 580px) and (orientation: landscape), (max-width: 960px) and (orientation: landscape)'
    ).matches;
    if (isMobile) {
      this.el.tooltip.style.left = '';
      this.el.tooltip.style.top = '';
      // Auto-fade out cleanly after 1 second on mobile landscape!
      this.tooltipFadeTimer = setTimeout(() => {
        this.el.tooltip.classList.add('fading-out');
        this.tooltipHideTimer = setTimeout(() => {
          this.el.tooltip.classList.add('hidden');
          this.el.tooltip.classList.remove('fading-out');
        }, 320);
      }, 1000);
    }
  }

  hideTooltip() {
    clearTimeout(this.tooltipFadeTimer);
    clearTimeout(this.tooltipHideTimer);
    this.el.tooltip.classList.remove('fading-out');
    this.el.tooltip.classList.add('hidden');
  }

  // ==================== MODALS ====================
  openModal(title, htmlContent, onAttach = null) {
    this.state.paused = true;
    this.el.modalTitle.textContent = title;
    this.el.modalBody.innerHTML = htmlContent;
    this.el.modalBackdrop.classList.remove('hidden');
    if (onAttach) onAttach(this.el.modalBody);
  }

  closeModal() {
    this.el.modalBackdrop.classList.add('hidden');
    if (!this.state.gameOver && !this.state.victory && this.el.levelTransition.classList.contains('hidden')) {
      this.state.paused = false;
    }
    this.render();
  }

  openCampModal() {
    const html = `
      <div class="camp-menu">
        <div id="camp-status-msg" class="camp-status-banner">
          MAKE CAMP TO HEAL WOUNDS, RE-MEMORIZE CLERIC &amp; MAGE SPELLS, OR RECORD YOUR EXPEDITION.
        </div>
        <div class="camp-btn-grid">
          <button id="camp-rest" class="eob-ornate-btn primary">
            <span class="btn-gem"></span>
            <span class="btn-label">REST &amp; MEMORIZE SPELLS</span>
            <span class="btn-sub">HEALS FULL HP &amp; RESTORES ALL SPELL CIRCLES</span>
          </button>
          <button id="camp-save" class="eob-ornate-btn">
            <span class="btn-gem"></span>
            <span class="btn-label">SAVE EXPEDITION</span>
            <span class="btn-sub">PRESERVE PROGRESS TO CHRONICLE</span>
          </button>
          <button id="camp-load" class="eob-ornate-btn">
            <span class="btn-gem"></span>
            <span class="btn-label">LOAD SAVED EXPEDITION</span>
            <span class="btn-sub">${GameState.getSaveMeta() || 'NO SAVE FOUND'}</span>
          </button>
          <button id="camp-controls" class="eob-ornate-btn">
            <span class="btn-gem"></span>
            <span class="btn-label">CONTROLS &amp; FIELD MANUAL</span>
            <span class="btn-sub">HOTKEYS, COMBAT &amp; SPELL GUIDE</span>
          </button>
        </div>
        <div class="camp-toggles">
          <label class="eob-toggle">
            <input type="checkbox" id="opt-sfx" ${!audio.muted ? 'checked' : ''} />
            <span>SOUNDBLASTER AUDIO</span>
          </label>
          <label class="eob-toggle">
            <input type="checkbox" id="opt-music" ${audio.musicEnabled ? 'checked' : ''} />
            <span>DUNGEON AMBIENCE</span>
          </label>
          <label class="eob-toggle">
            <input type="checkbox" id="opt-smooth" ${this.cb.getSmooth() ? 'checked' : ''} />
            <span>SMOOTH 3D STEPPING</span>
          </label>
          <label class="eob-toggle">
            <input type="checkbox" id="opt-vga" ${!this.el.vgaOverlay.classList.contains('hidden') ? 'checked' : ''} />
            <span>1991 VGA CRT FILTER</span>
          </label>
        </div>
        <div class="camp-footer-row">
          <button id="camp-title" class="eob-blue-btn">RETURN TO TITLE</button>
          <button id="camp-resume" class="eob-blue-btn primary">RESUME QUEST</button>
        </div>
      </div>
    `;
    this.openModal('DUNGEON CAMP', html, (body) => {
      const banner = body.querySelector('#camp-status-msg');
      body.querySelector('#camp-rest').onclick = () => {
        const res = this.state.campAndRest();
        banner.textContent = res.msg;
        banner.className = `camp-status-banner ${res.ok ? 'ok' : 'warn'}`;
      };
      body.querySelector('#camp-save').onclick = () => {
        const ok = this.state.saveGame();
        banner.textContent = ok
          ? 'Expedition successfully inscribed into your chronicle!'
          : 'Unable to save to browser storage.';
        banner.className = `camp-status-banner ${ok ? 'ok' : 'warn'}`;
      };
      body.querySelector('#camp-load').onclick = () => {
        if (this.cb.onLoadSave()) {
          this.closeModal();
        } else {
          banner.textContent = 'No saved expedition exists yet.';
          banner.className = 'camp-status-banner warn';
        }
      };
      body.querySelector('#camp-controls').onclick = () => this.openControlsModal();
      body.querySelector('#opt-sfx').onchange = (e) => audio.setMuted(!e.target.checked);
      body.querySelector('#opt-music').onchange = (e) => audio.toggleMusic(e.target.checked);
      body.querySelector('#opt-smooth').onchange = (e) => this.cb.onToggleSmooth(e.target.checked);
      body.querySelector('#opt-vga').onchange = (e) => {
        this.el.vgaOverlay.classList.toggle('hidden', !e.target.checked);
      };
      body.querySelector('#camp-title').onclick = () => this.showTitleScreen();
      body.querySelector('#camp-resume').onclick = () => this.closeModal();
    });
  }

  openQuestModal() {
    const q = this.state.quests;
    const hasIron = this.state.hasPartyItem('key_iron');
    const hasMoon = this.state.hasPartyItem('key_moonstone');
    const hasEgg = this.state.hasPartyItem('kenku_egg');

    const stepItem = (done, title, detail) => `
      <div class="quest-item ${done ? 'done' : ''}">
        <div class="quest-check">${done ? '&#10003;' : '&#9670;'}</div>
        <div>
          <div class="quest-item-title">${title}</div>
          <div class="quest-item-desc">${detail}</div>
        </div>
      </div>
    `;

    const html = `
      <div class="quest-journal">
        <div class="quest-section-hdr">THE SHATTERED CROWN OF DARKMOON — 5-ACT CAMPAIGN</div>
        ${stepItem(
          hasIron || q.keirgarFreed,
          'ACT I — ARMORY & PRINCE KEIRGAR (LEVEL I: CATACOMBS)',
          'Pull the Iron Lever in the Rust-Brick Barracks, claim the Iron Cell Key, and free Prince Keirgar in the Mossy Prison Cell for the Moonstone Key.'
        )}
        ${stepItem(
          q.morvathSpoken,
          'ACT II — THE BLIND ORACLE (LEVEL II: SUNKEN CISTERNS)',
          'Brave the flooded aqueducts, seek Elder Morvath for the Orb of Winter Lore, and turn the Floodgate Wheel to reach the Foundry.'
        )}
        ${stepItem(
          q.grimrockSpoken,
          'ACT III — THE FORGE & CROWN (LEVEL III: BLOODSTONE FOUNDRY)',
          'Meet Thane Grimrock, wield the Bloodstone Warhammer +4, shatter the Bronze Anvil Colossus, and recover the golden Crown of Darkmoon.'
        )}
        ${stepItem(
          q.seraSpoken,
          'ACT IV — REBEL ALLIANCE (LEVEL IV: SPIDERWEB UNDERDARK)',
          'Ally with Sera Vaelen amidst the Illithid-haunted obsidian spires to claim the Viperfang Crossbow and unseal the Sanctum Portal.'
        )}
        ${stepItem(
          q.beholderSlain && q.orbClaimed,
          'ACT V — XANATHAR & THE DARKMOON ORB (LEVEL V: SILVER SANCTUM)',
          'Rescue Amber, confront Archmage Malakor, destroy Xanathar the Beholder Overlord, and claim the Darkmoon Crystal Orb!'
        )}

        <div class="quest-section-hdr" style="margin-top:10px;">SIDE CHRONICLES &amp; SECRETS</div>
        ${stepItem(
          q.drowResolved,
          'THE DROW PATROL CHECKPOINT',
          hasEgg
            ? 'You hold the Speckled Kenku Egg! Offer it to the Drow Patrol Leader for safe passage.'
            : 'Search the West Amethyst Crypt for a Speckled Kenku Egg to bribe the Drow Patrol, or fight through them.'
        )}
        ${stepItem(
          q.amberFreed,
          'FREE AMBER THE ELVEN BATTLEMAGE (LEVEL V)',
          'Explore the West Silver Stasis Vault in the Silver Sanctum to recruit Amber and claim a Scroll of Disintegrate.'
        )}
        <div class="quest-stats-strip">
          <span>GOLD: <strong>${this.state.gold} GP</strong></span>
          <span>FOES SLAIN: <strong>${this.state.monstersSlain}</strong></span>
          <span>SECRETS: <strong>${this.state.secretsFound}/2</strong></span>
          <span>PARTY: <strong>${this.state.party.length}/6</strong></span>
        </div>
      </div>
    `;
    this.openModal('QUEST JOURNAL', html);
  }

  openAutomapModal() {
    const lvl = this.state.currentLevel;
    const html = `
      <div class="automap-wrap">
        <div class="automap-sub">${lvl.def.name} — ${lvl.def.subtitle}</div>
        <canvas id="automap-canvas" width="480" height="480"></canvas>
        <div class="automap-legend">
          <span><i class="leg-dot player"></i>PARTY</span>
          <span><i class="leg-dot door"></i>DOOR</span>
          <span><i class="leg-dot foe"></i>ENEMY</span>
          <span><i class="leg-dot chest"></i>CHEST / LEVER</span>
          <span><i class="leg-dot npc"></i>ALLY / STAIRS</span>
        </div>
      </div>
    `;
    this.openModal('DUNGEON AUTOMAP', html, (body) => {
      const canvas = body.querySelector('#automap-canvas');
      const ctx = canvas.getContext('2d');
      const grid = lvl.def.grid;
      const rows = grid.length;
      const cols = grid[0].length;
      const cell = Math.floor(canvas.width / cols);

      ctx.fillStyle = '#0c0d16';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!lvl.explored[y][x]) {
            ctx.fillStyle = '#10121e';
            ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
            continue;
          }
          const ch = grid[y][x];
          if (ch === '#') ctx.fillStyle = lvl.def.defaultWall === 'silver' ? '#6d7891' : '#4a335c';
          else if (ch === 'R') ctx.fillStyle = '#75462b';
          else if (ch === 'M') ctx.fillStyle = '#3f6938';
          else if (ch === 'V') ctx.fillStyle = '#7c8ba6';
          else if (ch === 'S') {
            const sec = lvl.secrets.find((s) => s.x === x && s.y === y);
            ctx.fillStyle = sec && sec.opened ? '#262b42' : '#5e4278';
          } else if (ch === 'D') {
            const d = lvl.doors.find((dr) => dr.x === x && dr.y === y);
            ctx.fillStyle = d && d.isOpen ? '#2e6b40' : '#b83c3c';
          } else if (ch === 'X') {
            ctx.fillStyle = '#3da3ff';
          } else {
            ctx.fillStyle = '#252a3f';
          }
          ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
        }
      }

      // Draw Chests & Levers
      for (const fp of lvl.floorProps) {
        if (fp.kind === 'chest' && lvl.explored[fp.y][fp.x]) {
          ctx.fillStyle = fp.opened ? '#776846' : '#f5c542';
          ctx.fillRect(fp.x * cell + 8, fp.y * cell + 8, cell - 16, cell - 16);
        }
      }
      for (const wp of lvl.wallProps) {
        if (wp.kind === 'lever' && lvl.explored[wp.y][wp.x]) {
          ctx.fillStyle = '#ffa233';
          ctx.beginPath();
          ctx.arc(wp.x * cell + cell / 2, wp.y * cell + cell / 2, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Draw NPCs
      for (const npc of lvl.npcs) {
        if (!npc.freed && lvl.explored[npc.y][npc.x]) {
          ctx.fillStyle = '#52d9ff';
          ctx.beginPath();
          ctx.arc(npc.x * cell + cell / 2, npc.y * cell + cell / 2, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Draw living enemies in explored tiles
      for (const foe of lvl.enemies) {
        if (foe.hp > 0 && lvl.explored[foe.y][foe.x]) {
          ctx.fillStyle = foe.boss ? '#ff3898' : '#ff4747';
          ctx.beginPath();
          ctx.arc(foe.x * cell + cell / 2, foe.y * cell + cell / 2, foe.boss ? 8 : 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Party Directional Arrow
      const px = this.state.x * cell + cell / 2;
      const py = this.state.y * cell + cell / 2;
      const ang = [0, Math.PI / 2, Math.PI, -Math.PI / 2][this.state.dir];
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillStyle = '#ffe966';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(8, 8);
      ctx.lineTo(0, 4);
      ctx.lineTo(-8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  openRosterModal() {
    const heroes = [
      { name: 'YORUTH', role: 'Dwarf Fighter (Front Row)', img: '/assets/portraits/yoruth.png', desc: 'Stalwart frontline tank wielding Dwarven Battle Axe & Darkmoon Crest Shield.' },
      { name: 'VYINDA', role: 'High Elf Paladin (Front Row)', img: '/assets/portraits/vyinda.png', desc: 'Swift dual-wielding champion armed with Blessed Mace & Silver Dagger +1.' },
      { name: 'ANDRELA', role: 'Human Cleric (Back Row)', img: '/assets/portraits/andrela.png', desc: 'Divine healer & undead bane commanding Bless, Cure Wounds, Turn Undead & Sunbeam.' },
      { name: 'BEARDMAN', role: 'Human Archmage (Back Row)', img: '/assets/portraits/aldric.png', desc: 'Master of Circles 1–6 wielding Magic Missile, Fireball, Cone of Cold & Meteor Swarm.' },
      { name: 'PRINCE KEIRGAR', role: 'Captive Dwarf Prince (Level I)', img: '/assets/portraits/keirgar.png', desc: 'Imprisoned in the Mossy Cell. Free him to recruit a mighty 5th warrior!' },
      { name: 'ELDER MORVATH', role: 'Blind Oracle Sage (Level II)', img: '/assets/portraits/morvath.png', desc: 'Keeper of the Sunken Cisterns prophecy. Grants the Orb of Winter Lore.' },
      { name: 'THANE GRIMROCK', role: 'Master Forgesmith (Level III)', img: '/assets/portraits/grimrock.png', desc: 'Forgemaster of Bloodstone Foundry. Bestows the Bloodstone Warhammer +4.' },
      { name: 'SERA VAELEN', role: 'Rebel Drow Scout (Level IV)', img: '/assets/portraits/sera.png', desc: 'Defier of the Illithids. Grants the Viperfang Crossbow +3 & Meteor Swarm.' },
      { name: 'AMBER', role: 'Captive Elven Battlemage (Level V)', img: '/assets/portraits/amber.png', desc: 'Trapped in the Silver Stasis Vault. Rescue her for devastating arcane power!' }
    ];
    const html = `
      <div class="roster-grid">
        ${heroes
          .map(
            (h) => `
          <div class="roster-card">
            <img src="${h.img}" alt="${h.name}" />
            <div>
              <div class="roster-name">${h.name}</div>
              <div class="roster-role">${h.role}</div>
              <div class="roster-desc">${h.desc}</div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
    this.openModal('COMPANIONS OF DARKMOON', html);
  }

  openControlsModal() {
    const html = `
      <div class="controls-guide">
        <div class="guide-block">
          <h3>MOVEMENT &amp; EXPLORATION</h3>
          <ul>
            <li><strong>W / S / UP / DOWN</strong> — Step Forward / Backward</li>
            <li><strong>A / D / LEFT / RIGHT</strong> — Strafe Left / Right</li>
            <li><strong>Q / E</strong> — Turn 90&deg; Left / Right (or click Golden Pad)</li>
            <li><strong>CLICK 3D WORLD / SPACE</strong> — Open Doors, Pull Levers, Loot Chests, Pick Up Items, Push Secret Bricks, Speak to NPCs</li>
          </ul>
        </div>
        <div class="guide-block">
          <h3>CLASSIC D&amp;D COMBAT &amp; SPELLCASTING</h3>
          <ul>
            <li><strong>CLICK WEAPON SLOTS (or Keys 1–4)</strong> — Strike enemies with that hand! Front Row (Slots 1–2) strikes in melee; Back Row uses Bows, Wands, and Spells.</li>
            <li><strong>CLICK HOLY SYMBOL / SPELLBOOK</strong> — Opens the bottom-left Spellbook (Circles 1–6). Click any spell to cast Bless, Cure Wounds, Turn Undead, Fireball, or Disintegrate!</li>
            <li><strong>CLICK PORTRAIT</strong> — Opens the Character Inventory &amp; Paperdoll screen. Left-click to pick up &amp; equip items; Right-click to drink potions, eat rations, or auto-equip!</li>
            <li><strong>M / J / C / TAB</strong> — Automap / Quest Journal / Camp &amp; Rest / Toggle Inventory</li>
          </ul>
        </div>
      </div>
    `;
    this.openModal('ADVENTURER FIELD MANUAL', html);
  }

  openVictoryModal() {
    const mins = Math.floor(this.state.elapsedSec / 60);
    const secs = Math.floor(this.state.elapsedSec % 60);
    const survivors = this.state.party.filter((h) => h.hp > 0).length;
    const html = `
      <div class="victory-screen">
        <img src="/assets/cutscenes/title_cover.jpg" class="victory-banner" alt="Victory" />
        <div class="victory-headline">THE DARKMOON SANCTUM IS CONQUERED!</div>
        <p class="victory-copy">
          With Xanathar the Beholder Overlord reduced to arcane ash and the Darkmoon Crystal Orb secured, Archmage Malakor's ancient conspiracy collapses into ruin.
          ${this.state.quests.keirgarFreed ? 'Prince Keirgar returns triumphantly to unite the Dwarven Clans in peace!' : ''}
          Bards across the Realms shall sing of Yoruth, Vyinda, Andrela, and Beardman for ages to come!
        </p>
        <div class="victory-stats">
          <div><span>TIME</span><strong>${mins}m ${secs}s</strong></div>
          <div><span>FOES SLAIN</span><strong>${this.state.monstersSlain}</strong></div>
          <div><span>GOLD HOARD</span><strong>${this.state.gold} GP</strong></div>
          <div><span>SURVIVORS</span><strong>${survivors}/${this.state.party.length}</strong></div>
        </div>
        <div class="camp-footer-row">
          <button id="vic-explore" class="eob-blue-btn">KEEP EXPLORING</button>
          <button id="vic-new" class="eob-blue-btn primary">PLAY AGAIN</button>
        </div>
      </div>
    `;
    this.openModal('VICTORY — CHRONICLE COMPLETE', html, (body) => {
      body.querySelector('#vic-explore').onclick = () => {
        this.state.victory = false;
        this.closeModal();
      };
      body.querySelector('#vic-new').onclick = () => {
        this.closeModal();
        this.cb.onStartNew();
      };
    });
  }

  openDefeatModal() {
    const html = `
      <div class="victory-screen">
        <div class="victory-headline defeat">YOUR PARTY HAS FALLEN IN DARKMOON</div>
        <p class="victory-copy">
          Silence reclaims the torchlit corridors of the ancient dungeon. Yet legends never truly perish — rise once more, prepare your spells at Camp, and challenge the Beholder anew!
        </p>
        <div class="camp-footer-row">
          <button id="def-load" class="eob-blue-btn">LOAD LAST SAVE</button>
          <button id="def-new" class="eob-blue-btn primary">NEW EXPEDITION</button>
        </div>
      </div>
    `;
    this.openModal('EXPEDITION FALLEN', html, (body) => {
      body.querySelector('#def-load').onclick = () => {
        if (this.cb.onLoadSave()) this.closeModal();
      };
      body.querySelector('#def-new').onclick = () => {
        this.closeModal();
        this.cb.onStartNew();
      };
    });
  }
}
