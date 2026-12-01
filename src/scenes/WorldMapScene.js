import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';
import { SCENE_KEYS } from './sceneRouter.js';

/**
 * Scene nền cho World Map (5 khu vực) khi người chơi đang ở trạng thái WORLD_MAP.
 */
export class WorldMapScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.WORLD_MAP });
  }

  create() {
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-worldmap');
    bg.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    // Đường dẫn nét đứt kết nối các khu vực trên nền map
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
}
