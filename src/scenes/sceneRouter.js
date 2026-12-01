import { GAME_STATUS } from '../config/constants.js';

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  MAIN_MENU: 'MainMenuScene',
  WORLD_MAP: 'WorldMapScene',
  STAGE: 'StageScene'
};

export const MANAGED_SCENES = [
  SCENE_KEYS.MAIN_MENU,
  SCENE_KEYS.WORLD_MAP,
  SCENE_KEYS.STAGE
];

/**
 * Ánh xạ trạng thái GameState sang Scene Phaser tương ứng.
 */
export function resolveSceneKeyForStatus(status) {
  switch (status) {
    case GAME_STATUS.WORLD_MAP:
      return SCENE_KEYS.WORLD_MAP;
    case GAME_STATUS.QUESTION:
    case GAME_STATUS.QUESTION_REVIEW:
    case GAME_STATUS.PHASE_COMPLETE:
    case GAME_STATUS.RESULT:
    case GAME_STATUS.TIE_BREAKER:
      return SCENE_KEYS.STAGE;
    case GAME_STATUS.MENU:
    case GAME_STATUS.SETUP:
    default:
      return SCENE_KEYS.MAIN_MENU;
  }
}
