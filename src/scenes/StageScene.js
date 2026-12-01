import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';

export class StageScene extends Phaser.Scene {
  constructor() {
    super({ key: 'StageScene' });
  }

  create() {
    const bg = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-stage');
    bg.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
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
}
