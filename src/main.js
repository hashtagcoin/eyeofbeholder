import './style.css';
import { Dungeon3D } from './engine/Dungeon3D.js';
import { GameState } from './game/state.js';
import { CompassWidget } from './ui/CompassWidget.js';
import { HudController } from './ui/HudController.js';
import { audio } from './game/audio.js';

let engine = null;
let compass = null;
let state = null;
let hud = null;
let rafId = null;
let lastTime = performance.now();

function initApp() {
  const dungeonCanvas = document.getElementById('dungeon-canvas');
  const compassCanvas = document.getElementById('compass-canvas');
  compass = new CompassWidget(compassCanvas);

  state = new GameState({
    getEngine: () => engine,
    onHudDirty: () => hud?.render(),
    onLog: (logs) => hud?.renderLog(logs),
    onFlash: (kind) => hud?.flashViewport(kind),
    onDialogue: (payload) => hud?.showDialogue(payload),
    onLevelTransition: (targetIdx, direction) => hud?.showLevelTransition(targetIdx, direction),
    onLevelChanged: () => hud?.render(),
    onVictory: () => hud?.openVictoryModal(),
    onDefeat: () => hud?.openDefeatModal()
  });

  engine = new Dungeon3D(
    dungeonCanvas,
    (hoverMeta) => hud?.setHoverMeta(hoverMeta),
    (hit) => state.handleWorldClick(hit)
  );

  hud = new HudController(state, {
    onStartNew: () => startNewAdventure(),
    onLoadSave: () => loadSavedAdventure(),
    onToggleSmooth: (val) => {
      if (engine) engine.smoothMovement = val;
    },
    getSmooth: () => (engine ? engine.smoothMovement : true)
  });

  hud.refreshTitleSaveState();
  bindKeyboard();
  bindMobileHelpers();
  window.__eob = { state, engine, hud };

  // Start main animation loop
  lastTime = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!document.getElementById('game-cabinet').classList.contains('hidden')) {
      state.tick(dt);
      engine.update(dt, state.currentLevel);
      compass.render(engine.getCurrentYaw());
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}

function startNewAdventure() {
  state.reset();
  hud.showGameCabinet();
  engine.resize();
  engine.buildLevel(state.currentLevel);
  engine.syncCameraTarget(state.x, state.y, state.dir, true);
  audio.startAmbience();

  state.log('WELCOME TO EYE OF DARKMOON: THE BEHOLDER\'S SANCTUM!', 'gold');
  state.log('MISSION: FIND THE IRON CELL KEY, RESCUE PRINCE KEIRGAR, & DESCEND TO LEVEL II.', 'info');
  state.log('TIP: CHECK THE WEST WALL FOR A LOOSE CARVED SECRET STONE!', 'normal');
  hud.render();
}

function loadSavedAdventure() {
  if (!state.loadGame()) return false;
  hud.showGameCabinet();
  engine.resize();
  engine.buildLevel(state.currentLevel);
  engine.syncCameraTarget(state.x, state.y, state.dir, true);
  audio.startAmbience();
  hud.render();
  return true;
}

function bindKeyboard() {
  window.addEventListener('keydown', (e) => {
    if (document.getElementById('game-cabinet').classList.contains('hidden')) {
      if (e.key === 'Enter') {
        audio.init();
        startNewAdventure();
      }
      return;
    }

    const modalOpen = !document.getElementById('modal-backdrop').classList.contains('hidden');
    if (e.key === 'Escape') {
      if (modalOpen) {
        hud.closeModal();
      } else if (state.activeCasterIdx !== null) {
        state.activeCasterIdx = null;
        hud.render();
      } else if (state.inventoryHeroIdx !== null) {
        state.inventoryHeroIdx = null;
        hud.render();
      } else if (!state.dialogueActive) {
        hud.openCampModal();
      }
      return;
    }

    if (modalOpen || state.dialogueActive) return;

    const k = e.key.toLowerCase();
    if (k === 'w' || e.key === 'ArrowUp') {
      e.preventDefault();
      state.moveRelative(1, 0);
    } else if (k === 's' || e.key === 'ArrowDown') {
      e.preventDefault();
      state.moveRelative(-1, 0);
    } else if (k === 'a' || e.key === 'ArrowLeft') {
      e.preventDefault();
      state.moveRelative(0, -1);
    } else if (k === 'd' || e.key === 'ArrowRight') {
      e.preventDefault();
      state.moveRelative(0, 1);
    } else if (k === 'q') {
      state.turn(-1);
    } else if (k === 'e') {
      state.turn(1);
    } else if (e.key === ' ' || k === 'f') {
      e.preventDefault();
      state.interactFacing();
    } else if (k === 'm') {
      hud.openAutomapModal();
    } else if (k === 'j') {
      hud.openQuestModal();
    } else if (k === 'c') {
      hud.openCampModal();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      if (state.inventoryHeroIdx === null) state.inventoryHeroIdx = 0;
      else state.inventoryHeroIdx = null;
      audio.playClick();
      hud.render();
    } else if (['1', '2', '3', '4', '5', '6'].includes(k)) {
      const idx = Number(k) - 1;
      if (idx < state.party.length) {
        state.heroUseHand(idx, 'mainHand');
      }
    }
  });
}

function bindMobileHelpers() {
  const fsBtn = document.getElementById('btn-fullscreen');
  if (fsBtn) {
    fsBtn.addEventListener('click', async () => {
      audio.playClick();
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen?.();
          await screen.orientation?.lock?.('landscape').catch(() => {});
        } else {
          await document.exitFullscreen?.();
        }
      } catch {
        // Ignore if browser blocks fullscreen or orientation lock
      }
      setTimeout(() => engine?.resize(), 120);
    });
  }

  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      engine?.resize();
      hud?.render();
    }, 180);
  });
}

window.addEventListener('DOMContentLoaded', initApp);
