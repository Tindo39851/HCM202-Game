import './styles/tokens.css';
import './styles/rpg-ui.css';
import Phaser from 'phaser';
import {
  audioEngine,
  resolveRoundGradedSfx,
  shouldPlayDelegatedClickSfx
} from './audio/AudioEngine.js';
import { GAME_HEIGHT, GAME_STATUS, GAME_WIDTH } from './config/constants.js';
import { BootScene } from './scenes/BootScene.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { StageScene } from './scenes/StageScene.js';
import { WorldMapScene } from './scenes/WorldMapScene.js';
import {
  MANAGED_SCENES,
  resolveSceneKeyForStatus,
  SCENE_KEYS
} from './scenes/sceneRouter.js';
import { gameStore } from './state/GameStore.js';
import { HostDrawer } from './ui/HostDrawer.js';
import { OverlayManager } from './ui/OverlayManager.js';

/**
 * Entrypoint cho màn chiếu /game (và /).
 */
export function mountGameApp(rootEl) {
  document.title = 'HCM202: The Socialism Quest';
  gameStore.setRole('game');

  rootEl.innerHTML = `
    <div class="game-viewport">
      <div class="game-stage-16-9">
        <div id="phaser-root"></div>
        <div id="overlay-root"></div>
        <div id="host-drawer-root" class="host-drawer-backdrop hidden"></div>
      </div>
    </div>
  `;

  const phaserParent = rootEl.querySelector('#phaser-root');
  const overlayRoot = rootEl.querySelector('#overlay-root');
  const drawerRoot = rootEl.querySelector('#host-drawer-root');

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: phaserParent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    pixelArt: true,
    antialias: false,
    backgroundColor: '#12101e',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, MainMenuScene, WorldMapScene, StageScene]
  });

  const hostDrawer = new HostDrawer(drawerRoot);
  const overlayManager = new OverlayManager(overlayRoot, { hostDrawer });

  const resolveBgmForState = (state) => {
    switch (state.status) {
      case GAME_STATUS.PHASE_COMPLETE:
      case GAME_STATUS.RESULT:
        return 'bgm-victory';
      case GAME_STATUS.QUESTION:
      case GAME_STATUS.QUESTION_REVIEW:
        return state.currentPhase === 5 ? 'bgm-boss' : 'bgm-question';
      case GAME_STATUS.TIE_BREAKER:
        return 'bgm-question';
      case GAME_STATUS.MENU:
      case GAME_STATUS.SETUP:
      case GAME_STATUS.WORLD_MAP:
      default:
        return 'bgm-menu-map';
    }
  };

  const syncAudioState = (state) => {
    audioEngine.applySettings(state.settings);
    audioEngine.playBgm(resolveBgmForState(state));
  };

  const handleUserUnlock = () => {
    audioEngine.unlock();
  };
  const handleButtonClick = (e) => {
    if (shouldPlayDelegatedClickSfx(e.target)) {
      audioEngine.unlock();
      audioEngine.playSfx('click');
    }
  };

  window.addEventListener('pointerdown', handleUserUnlock, { passive: true });
  window.addEventListener('keydown', handleUserUnlock, { passive: true });
  rootEl.addEventListener('click', handleButtonClick);

  let bootCompleted = false;
  let activeSceneKey = null;

  const syncActiveScene = (status) => {
    if (!bootCompleted || !game.isBooted) return;
    if (game.scene.isActive(SCENE_KEYS.BOOT)) return;

    const targetKey = resolveSceneKeyForStatus(status);
    if (activeSceneKey === targetKey && game.scene.isActive(targetKey)) {
      return;
    }

    MANAGED_SCENES.forEach((key) => {
      if (key !== targetKey && game.scene.isActive(key)) {
        game.scene.stop(key);
      }
    });

    if (!game.scene.isActive(targetKey)) {
      game.scene.start(targetKey);
    }
    activeSceneKey = targetKey;
  };

  const initialState = gameStore.getState();
  syncAudioState(initialState);

  game.events.once('boot-ready', (initialScene) => {
    bootCompleted = true;
    activeSceneKey = initialScene;
    syncActiveScene(gameStore.getState().status);
  });

  const unsubStore = gameStore.subscribe((state) => {
    syncActiveScene(state.status);
    syncAudioState(state);
  });

  let timeUpCount = 0;
  const unsubEvents = gameStore.subscribeUIEvents((event, data) => {
    if (event === 'TIME_UP') {
      timeUpCount += 1;
    }

    if (event === 'ROUND_GRADED') {
      const sfx = resolveRoundGradedSfx(data);
      if (sfx) {
        audioEngine.playSfx(sfx);
      }
    } else if (event === 'ITEM_USED') {
      audioEngine.playSfx('item-use');
    } else if (event === 'TIME_UP') {
      audioEngine.playSfx('time-up');
    } else if (event === 'PHASE_COMPLETED' || event === 'PHASE_OVERRIDDEN') {
      audioEngine.playSfx('phase-unlock');
    } else if (event === 'GAME_ENDED') {
      audioEngine.playSfx('confetti');
    }

    const stageScene = game.scene.getScene(SCENE_KEYS.STAGE);
    if (!stageScene || !game.scene.isActive(SCENE_KEYS.STAGE)) return;

    if (event === 'ROUND_GRADED') {
      if (data.bossHit && typeof stageScene.playBossHit === 'function') {
        stageScene.playBossHit();
      } else if (data.anyCorrect) {
        stageScene.playSuccessBurst();
      }
      if (data.anyLostLife) stageScene.playWrongShake();
    } else if (event === 'ITEM_USED') {
      stageScene.playItemPulse();
    } else if (event === 'TIME_UP') {
      stageScene.playWrongShake();
    }
  });

  if (typeof window !== 'undefined') {
    window.__HCM202_RUNTIME__ = {
      getActiveScenes: () => game.scene.getScenes(true).map((s) => s.scene.key),
      getTimeUpCount: () => timeUpCount,
      getDrawerMetrics: () => hostDrawer.getDebugMetrics(),
      getAudioState: () => audioEngine.getDebugState()
    };
  }

  return {
    game,
    overlayManager,
    hostDrawer,
    destroy: () => {
      window.removeEventListener('pointerdown', handleUserUnlock);
      window.removeEventListener('keydown', handleUserUnlock);
      rootEl.removeEventListener('click', handleButtonClick);
      unsubStore?.();
      unsubEvents?.();
      overlayManager.destroy();
      hostDrawer.destroy();
      audioEngine.destroy();
      game.destroy(true);
    }
  };
}
