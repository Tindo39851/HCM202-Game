import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';
import { SCENE_KEYS } from './sceneRouter.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.MAIN_MENU });
    this.sparks = [];
  }

  create() {
    const bgKey = this.textures.exists('bg-menu-village') ? 'bg-menu-village' : 'bg-village-fallback';
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, bgKey);
    bg.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    // Học giả dẫn đường đứng góc trái tạo cảm giác RPG Việt Nam mà không che nút menu giữa màn hình
    if (this.textures.exists('chr-npc-guide')) {
      const npc = this.add.image(108, GAME_HEIGHT - 122, 'chr-npc-guide');
      npc.setScale(1.35);
      npc.setAlpha(0.95);
      this.tweens.add({
        targets: npc,
        y: npc.y - 6,
        duration: 1600,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
    }

    // Hạt sáng đom đóm nhẹ tạo không khí bình minh làng quê RPG
    this.sparks = [];
    for (let i = 0; i < 22; i += 1) {
      const spark = this.add.image(
        Phaser.Math.Between(40, GAME_WIDTH - 40),
        Phaser.Math.Between(120, GAME_HEIGHT - 60),
        'pixel-spark'
      );
      spark.setScale(Phaser.Math.Between(1, 2));
      spark.setAlpha(Phaser.Math.FloatBetween(0.35, 0.9));
      this.tweens.add({
        targets: spark,
        y: spark.y - Phaser.Math.Between(18, 45),
        alpha: 0.2,
        duration: Phaser.Math.Between(1800, 3600),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut'
      });
      this.sparks.push(spark);
    }
  }
}
