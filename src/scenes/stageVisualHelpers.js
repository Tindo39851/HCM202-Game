import { GAME_STATUS } from '../config/constants.js';

const PHASE4_BUILDING_POSITIONS = [
  { key: 'school', tex: 'prp-city-school', x: 428 },
  { key: 'hospital', tex: 'prp-city-hospital', x: 584 },
  { key: 'housing', tex: 'prp-city-housing', x: 740 },
  { key: 'community', tex: 'prp-city-community', x: 896 }
];

export function isQuestionScreenStatus(status) {
  return status === GAME_STATUS.QUESTION || status === GAME_STATUS.QUESTION_REVIEW;
}

/**
 * Chỉ kích hoạt hiệu ứng pháo hoa một lần khi chuyển từ trạng thái khác sang RESULT.
 * Khi F5/khôi phục trực tiếp ở RESULT (prevStatus === RESULT hoặc null) hay sync lặp lại thì không bắn lại.
 */
export function shouldTriggerVictoryCelebration(prevStatus, nextStatus) {
  if (nextStatus !== GAME_STATUS.RESULT) return false;
  if (!prevStatus || prevStatus === GAME_STATUS.RESULT) return false;
  return true;
}

/**
 * Tính danh sách prop hiển thị trên nền StageScene cho Phase 1–4 ở màn hình câu hỏi.
 * Trả về mảng rỗng ở PHASE_COMPLETE/RESULT hoặc khi texture chưa tồn tại (tránh crash/tạo ảnh giả).
 */
export function buildPhasePropsPlan(phase, status, prog = {}, hasTexture = () => false) {
  if (!isQuestionScreenStatus(status)) return [];

  if (phase === 1) {
    if (!hasTexture('prp-village-gate')) return [];
    return [
      {
        key: 'prp-village-gate',
        x: 640,
        y: 130,
        scale: 0.75,
        alpha: prog.gateOpened ? 0.9 : 0.45
      }
    ];
  }

  if (phase === 2) {
    const count = Math.max(0, Math.min(4, Number(prog.mapFragments) || 0));
    if (count === 0) return [];

    if (hasTexture('prp-map-pieces')) {
      return [
        {
          key: 'prp-map-pieces',
          x: 662,
          y: 472,
          scale: 1.2,
          alpha: 0.96,
          cropRatioX: count / 4
        }
      ];
    }

    if (hasTexture('icn-map-fragment')) {
      return Array.from({ length: count }, (_, idx) => ({
        key: 'icn-map-fragment',
        x: 497 + idx * 110,
        y: 472,
        scale: 1.05,
        alpha: 0.94
      }));
    }

    return [];
  }

  if (phase === 4) {
    const unlocked = new Set(prog.unlockedBuildings || []);
    const props = [];
    PHASE4_BUILDING_POSITIONS.forEach((b) => {
      if (hasTexture(b.tex) && unlocked.has(b.key)) {
        props.push({
          key: b.tex,
          x: b.x,
          y: 474,
          scale: 0.8,
          alpha: 0.96
        });
      }
    });
    return props;
  }

  return [];
}
