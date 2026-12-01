import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';
import { gameStore } from '../state/GameStore.js';
import { SCENE_KEYS } from './sceneRouter.js';
import {
  buildPhasePropsPlan,
  isQuestionScreenStatus,
  shouldTriggerVictoryCelebration
} from './stageVisualHelpers.js';

const PHASE_BG_MAP = {
  1: { real: 'bg-phase1-origin', fallback: 'bg-stage-phase1' },
  2: { real: 'bg-phase2-journey', fallback: 'bg-stage-phase2' },
  3: { real: 'bg-phase3-pillars', fallback: 'bg-stage-phase3' },
  4: { real: 'bg-phase4-city', fallback: 'bg-stage-phase4' },
  5: { real: 'bg-phase5-boss', fallback: 'bg-stage-phase5' }
};

export class StageScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.STAGE });
    this.bgImage = null;
    this.propLayer = null;
    this.bossSprite = null;
    this.pillarShafts = [];
    this.unsubStore = null;
    this.lastRenderSignature = '';
    this.prevStatus = null;
  }

  create() {
    this.bgImage = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-stage-phase1');
    this.bgImage.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    // Lớp ánh sáng dịu sau UI để tăng chiều sâu RPG mà không làm rối chữ câu hỏi
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x0b0916, 0.28);

    this.propLayer = this.add.container(0, 0);
    this.pillarShafts = [];
    for (let i = 0; i < 4; i += 1) {
      const sx = 320 + i * 210;
      const shaft = this.add.rectangle(sx, 210, 72, 260, 0xf5c451, 0.05);
      shaft.setVisible(false);
      this.pillarShafts.push(shaft);
    }

    if (this.textures.exists('chr-boss-barriers')) {
      this.bossSprite = this.add.image(GAME_WIDTH / 2, 165, 'chr-boss-barriers');
      this.bossSprite.setScale(0.75);
      this.bossSprite.setAlpha(0.22);
      this.bossSprite.setVisible(false);
    }

    const initialState = gameStore.getState();
    this.prevStatus = initialState.status;
    this.syncStageVisuals(initialState);

    this.unsubStore = gameStore.subscribe((state) => {
      this.syncStageVisuals(state);
    });

    this.events.once('shutdown', () => {
      this.unsubStore?.();
      this.unsubStore = null;
      this.pillarShafts = [];
      this.bossSprite = null;
      this.propLayer = null;
      this.bgImage = null;
      this.lastRenderSignature = '';
      this.prevStatus = null;
    });
  }

  resolvePhaseBgKey(phaseId) {
    const entry = PHASE_BG_MAP[phaseId] || PHASE_BG_MAP[1];
    return this.textures.exists(entry.real) ? entry.real : entry.fallback;
  }

  syncStageVisuals(state) {
    if (!this.bgImage) return;
    const phase = Math.max(1, Math.min(5, Number(state.currentPhase) || 1));
    const status = state.status;
    const prog = state.phaseProgress?.[phase] || {};
    const signature = JSON.stringify({ phase, status, prog });
    if (signature === this.lastRenderSignature) return;
    this.lastRenderSignature = signature;

    const prevStatus = this.prevStatus;
    this.prevStatus = status;

    const bgKey = this.resolvePhaseBgKey(phase);
    if (this.bgImage.texture?.key !== bgKey) {
      this.bgImage.setTexture(bgKey);
      this.bgImage.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    }

    const inQuestionScreen = isQuestionScreenStatus(status);

    // Cập nhật 4 cột ánh sáng Phase 3
    const litRooms = Array.isArray(prog.litRooms) ? prog.litRooms : [false, false, false, false];
    this.pillarShafts.forEach((shaft, idx) => {
      const activePhase3 = phase === 3 && inQuestionScreen;
      shaft.setVisible(activePhase3);
      if (activePhase3) {
        shaft.setAlpha(litRooms[idx] ? 0.2 : 0.04);
      }
    });

    // Cập nhật hiển thị Props Phase 1–4 khi ở màn hình câu hỏi và texture đã sẵn sàng
    this.propLayer?.removeAll(true);
    const propsPlan = buildPhasePropsPlan(phase, status, prog, (key) => this.textures.exists(key));
    propsPlan.forEach((item) => {
      const spr = this.add.image(item.x, item.y, item.key);
      spr.setScale(item.scale);
      spr.setAlpha(item.alpha);
      if (typeof item.cropRatioX === 'number' && item.cropRatioX < 1) {
        spr.setCrop(0, 0, Math.round(spr.width * item.cropRatioX), spr.height);
      }
      this.propLayer.add(spr);
    });

    // Cập nhật Boss Sprite ở nền Phase 5
    if (this.bossSprite) {
      const isBossQuestion = phase === 5 && inQuestionScreen;
      const bossHp = prog.bossHp ?? 100;
      this.bossSprite.setVisible(isBossQuestion);
      if (isBossQuestion) {
        this.bossSprite.setAlpha(bossHp <= 0 ? 0.08 : 0.24);
      }
    }

    if (shouldTriggerVictoryCelebration(prevStatus, status)) {
      this.playVictoryCelebration();
    }
  }

  playSuccessBurst() {
    const emitter = this.add.particles(GAME_WIDTH / 2, GAME_HEIGHT * 0.35, 'pixel-spark', {
      speed: { min: 90, max: 260 },
      scale: { start: 2.5, end: 0.5 },
      lifespan: 700,
      quantity: 28,
      emitting: false
    });
    emitter.explode(28);
    this.time.delayedCall(900, () => emitter.destroy());
  }

  playWrongShake() {
    this.cameras.main.shake(220, 0.008);
  }

  playItemPulse() {
    this.cameras.main.flash(180, 245, 196, 81);
  }

  playBossHit() {
    this.cameras.main.shake(260, 0.011);
    this.cameras.main.flash(140, 217, 56, 58);

    const emitter = this.add.particles(GAME_WIDTH / 2, 190, 'pixel-confetti-crimson', {
      speed: { min: 110, max: 280 },
      scale: { start: 2.8, end: 0.6 },
      lifespan: 750,
      quantity: 32,
      emitting: false
    });
    emitter.explode(32);
    this.time.delayedCall(900, () => emitter.destroy());

    if (this.bossSprite && this.bossSprite.visible) {
      this.tweens.killTweensOf(this.bossSprite);
      this.bossSprite.x = GAME_WIDTH / 2;
      this.bossSprite.setTint(0xd9383a);
      this.tweens.add({
        targets: this.bossSprite,
        x: GAME_WIDTH / 2 + 12,
        duration: 60,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          if (this.bossSprite) {
            this.bossSprite.clearTint();
            this.bossSprite.x = GAME_WIDTH / 2;
          }
        }
      });
    }
  }

  playVictoryCelebration() {
    const confettiKeys = [
      'pixel-confetti-gold',
      'pixel-confetti-crimson',
      'pixel-confetti-emerald',
      'pixel-confetti-sky'
    ];
    const xSpots = [GAME_WIDTH * 0.2, GAME_WIDTH * 0.5, GAME_WIDTH * 0.8];

    xSpots.forEach((sx, sIdx) => {
      this.time.delayedCall(sIdx * 180, () => {
        if (!this.scene.isActive(SCENE_KEYS.STAGE)) return;
        const key = confettiKeys[sIdx % confettiKeys.length];
        const emitter = this.add.particles(sx, 120, key, {
          speed: { min: 80, max: 230 },
          gravityY: 160,
          scale: { start: 2.2, end: 0.6 },
          lifespan: 1200,
          quantity: 22,
          emitting: false
        });
        emitter.explode(22);
        this.time.delayedCall(1400, () => emitter.destroy());
      });
    });
  }
}
