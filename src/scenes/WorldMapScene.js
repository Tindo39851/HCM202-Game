import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';
import { gameStore } from '../state/GameStore.js';
import { SCENE_KEYS } from './sceneRouter.js';

const HERO_ZONE_POSITIONS = {
  1: [140, 565],
  2: [385, 565],
  3: [640, 565],
  4: [895, 565],
  5: [1135, 565]
};

/**
 * Scene nền cho World Map (5 khu vực lịch sử Việt Nam) + nhân vật thám hiểm di chuyển theo tiến trình.
 */
export class WorldMapScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.WORLD_MAP });
    this.heroSprite = null;
    this.lastZonePhase = 1;
    this.unsubStore = null;
  }

  create() {
    const hasRealMap = this.textures.exists('bg-world-map');
    const bgKey = hasRealMap ? 'bg-world-map' : 'bg-worldmap-fallback';
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, bgKey);
    bg.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    if (!hasRealMap) {
      const g = this.add.graphics();
      g.lineStyle(4, 0xf5c451, 0.35);
      const points = [
        [180, 480],
        [410, 320],
        [640, 440],
        [870, 300],
        [1100, 420]
      ];
      for (let i = 0; i < points.length - 1; i += 1) {
        g.lineBetween(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
      }
    }

    const initialPhase = Math.max(1, Math.min(5, gameStore.getState().unlockedPhase || 1));
    this.lastZonePhase = initialPhase;
    const [hx, hy] = HERO_ZONE_POSITIONS[initialPhase] || HERO_ZONE_POSITIONS[1];

    if (this.textures.exists('chr-hero-explorer')) {
      this.heroSprite = this.add.image(hx, hy, 'chr-hero-explorer');
      this.heroSprite.setScale(1.1);
      this.tweens.add({
        targets: this.heroSprite,
        y: hy - 6,
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    this.unsubStore = gameStore.subscribe((state) => {
      const nextPhase = Math.max(1, Math.min(5, state.unlockedPhase || 1));
      if (this.heroSprite && nextPhase !== this.lastZonePhase) {
        this.lastZonePhase = nextPhase;
        const [tx, ty] = HERO_ZONE_POSITIONS[nextPhase] || HERO_ZONE_POSITIONS[1];
        this.tweens.killTweensOf(this.heroSprite);
        this.tweens.add({
          targets: this.heroSprite,
          x: tx,
          y: ty,
          duration: 550,
          ease: 'Quad.easeOut',
          onComplete: () => {
            if (!this.heroSprite || !this.scene.isActive(SCENE_KEYS.WORLD_MAP)) return;
            this.tweens.add({
              targets: this.heroSprite,
              y: ty - 6,
              duration: 1100,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.easeInOut'
            });
          }
        });
      }
    });

    this.events.once('shutdown', () => {
      this.unsubStore?.();
      this.unsubStore = null;
      this.heroSprite = null;
    });
  }
}
