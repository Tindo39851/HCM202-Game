import Phaser from 'phaser';
import { getReadyAssets } from '../config/assetManifest.js';
import { gameStore } from '../state/GameStore.js';
import { resolveSceneKeyForStatus, SCENE_KEYS } from './sceneRouter.js';

/**
 * BootScene: Nạp toàn bộ Pixel Art đã sẵn sàng từ Asset Manifest, tạo texture fallback
 * cho 5 Phase + hạt hiệu ứng và khởi động đúng Scene theo trạng thái LocalStorage.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }

  preload() {
    this.load.on('loaderror', (file) => {
      console.warn('[BootScene] fallback for missing asset:', file?.key);
    });

    getReadyAssets().forEach((asset) => {
      this.load.image(asset.key, asset.url);
    });
  }

  create() {
    getReadyAssets().forEach((asset) => {
      if (this.textures.exists(asset.key)) {
        this.textures.get(asset.key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      }
    });

    this.createPixelBackdropTexture('bg-village-fallback', 0x16122b, 0x2c2254, 0x2a6144);
    this.createWorldMapTexture('bg-worldmap-fallback');

    // 5 texture nền dự phòng mang bảng màu lịch sử Việt Nam riêng cho từng Phase
    this.createPixelBackdropTexture('bg-stage-phase1', 0x1d172e, 0x40332b, 0x315b3d);
    this.createPixelBackdropTexture('bg-stage-phase2', 0x161a30, 0x2c4239, 0x234733);
    this.createPixelBackdropTexture('bg-stage-phase3', 0x1e182e, 0x5c2c24, 0x40332b);
    this.createPixelBackdropTexture('bg-stage-phase4', 0x14243b, 0x385866, 0x315b3d);
    this.createPixelBackdropTexture('bg-stage-phase5', 0x12101e, 0x3d1924, 0x261d2b);

    this.createSparkTexture('pixel-spark', 0xf5c451);
    this.createSparkTexture('pixel-confetti-gold', 0xf5c451);
    this.createSparkTexture('pixel-confetti-crimson', 0xd9383a);
    this.createSparkTexture('pixel-confetti-emerald', 0x3ba86b);
    this.createSparkTexture('pixel-confetti-sky', 0x4cc9f0);

    const targetScene = resolveSceneKeyForStatus(gameStore.getState().status);
    this.scene.start(targetScene);
    this.game.events.emit('boot-ready', targetScene);
  }

  createWorldMapTexture(key) {
    const w = 320;
    const h = 180;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(0x12101e, 1);
    g.fillRect(0, 0, w, h);

    g.fillStyle(0x315b3d, 1);
    g.fillRect(22, 42, 276, 108);
    g.fillStyle(0x3ba86b, 1);
    g.fillRect(36, 54, 90, 74);
    g.fillRect(132, 36, 96, 86);
    g.fillStyle(0x40332b, 1);
    g.fillRect(232, 48, 56, 84);

    g.fillStyle(0xd9902b, 0.85);
    g.fillRect(54, 104, 62, 6);
    g.fillRect(112, 74, 6, 36);
    g.fillRect(114, 74, 60, 6);
    g.fillRect(174, 74, 6, 30);
    g.fillRect(174, 100, 74, 6);

    g.generateTexture(key, w, h);
    g.destroy();
  }

  createPixelBackdropTexture(key, topColor, midColor, groundColor) {
    const w = 320;
    const h = 180;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.fillStyle(topColor, 1);
    g.fillRect(0, 0, w, 72);
    g.fillStyle(midColor, 1);
    g.fillRect(0, 72, w, 58);

    g.fillStyle(0x213c3d, 1);
    for (let x = 0; x < w; x += 16) {
      const hillH = 18 + Math.round(Math.sin(x * 0.04) * 8);
      g.fillRect(x, 128 - hillH, 16, hillH);
    }

    g.fillStyle(groundColor, 1);
    g.fillRect(0, 128, w, 52);

    g.fillStyle(0x79543a, 1);
    g.fillRect(40, 108, 28, 20);
    g.fillRect(245, 104, 34, 24);
    g.fillStyle(0xa84b38, 1);
    g.fillRect(36, 100, 36, 8);
    g.fillRect(241, 96, 42, 8);

    g.fillStyle(0xf5c451, 1);
    g.fillRect(48, 114, 6, 6);
    g.fillRect(256, 112, 8, 8);

    g.fillStyle(0xf8f1dc, 0.75);
    for (let i = 0; i < 24; i += 1) {
      const sx = (i * 47 + 13) % w;
      const sy = (i * 23 + 9) % 64;
      g.fillRect(sx, sy, 2, 2);
    }

    g.generateTexture(key, w, h);
    g.destroy();
  }

  createSparkTexture(key, color) {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(color, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture(key, 4, 4);
    g.destroy();
  }
}
