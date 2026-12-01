import Phaser from 'phaser';
import { gameStore } from '../state/GameStore.js';
import { resolveSceneKeyForStatus, SCENE_KEYS } from './sceneRouter.js';

/**
 * BootScene: Sinh texture Pixel Art nền tảng và khởi động đúng Scene theo trạng thái LocalStorage.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }

  create() {
    this.createPixelBackdropTexture('bg-village', 0x16122b, 0x2c2254, 0x2a6144);
    this.createWorldMapTexture('bg-worldmap');
    this.createPixelBackdropTexture('bg-stage', 0x101326, 0x1f254d, 0x3b2f5c);
    this.createSparkTexture();

    const targetScene = resolveSceneKeyForStatus(gameStore.getState().status);
    this.scene.start(targetScene);
    this.game.events.emit('boot-ready', targetScene);
  }

  createWorldMapTexture(key) {
    const w = 320;
    const h = 180;
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // Đại dương tối cổ điển
    g.fillStyle(0x13203b, 1);
    g.fillRect(0, 0, w, h);

    // Lục địa pixel với 5 vùng địa hình
    g.fillStyle(0x28543f, 1);
    g.fillRect(22, 42, 276, 108);
    g.fillStyle(0x366e4e, 1);
    g.fillRect(36, 54, 90, 74);
    g.fillRect(132, 36, 96, 86);
    g.fillStyle(0x5b4a78, 1);
    g.fillRect(232, 48, 56, 84);

    // Đường mòn pixel
    g.fillStyle(0xc8a96e, 0.85);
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

    g.fillStyle(0x6b4423, 1);
    g.fillRect(40, 108, 28, 20);
    g.fillRect(245, 104, 34, 24);
    g.fillStyle(0xb93838, 1);
    g.fillRect(36, 100, 36, 8);
    g.fillRect(241, 96, 42, 8);

    g.fillStyle(0xf5c451, 1);
    g.fillRect(48, 114, 6, 6);
    g.fillRect(256, 112, 8, 8);

    g.fillStyle(0xf8f1dc, 0.85);
    for (let i = 0; i < 24; i += 1) {
      const sx = (i * 47 + 13) % w;
      const sy = (i * 23 + 9) % 64;
      g.fillRect(sx, sy, 2, 2);
    }

    g.generateTexture(key, w, h);
    g.destroy();
  }

  createSparkTexture() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xf5c451, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('pixel-spark', 4, 4);
    g.destroy();
  }
}
