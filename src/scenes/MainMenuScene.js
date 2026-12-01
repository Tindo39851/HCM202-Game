import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainMenuScene' });
    this.sparks = [];
  }

  create() {
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-village');
    bg.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

    // Hạt sáng đom đóm nhẹ tạo cảm giác RPG sống động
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
