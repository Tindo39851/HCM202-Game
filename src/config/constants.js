export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const SCHEMA_VERSION = 1;

export const MIN_TEAMS = 3;
export const MAX_TEAMS = 5;
export const DEFAULT_TEAM_COUNT = 4;
export const INITIAL_LIVES = 3;
export const SPEED_BONUS_POINTS = 50;
export const TIEBREAKER_POINTS = 100;
export const MIN_COUNTDOWN_SECONDS = 5;
export const MAX_COUNTDOWN_SECONDS = 300;
export const COUNTDOWN_PRESETS = [15, 20, 30, 45, 60];

/**
 * Chuẩn hóa số giây đếm ngược trong khoảng hợp lệ [MIN_COUNTDOWN_SECONDS, MAX_COUNTDOWN_SECONDS].
 */
export function sanitizeCountdownSeconds(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  const parsed = Math.round(Number(value));
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(MAX_COUNTDOWN_SECONDS, Math.max(MIN_COUNTDOWN_SECONDS, parsed));
}

export const GAME_STATUS = {
  MENU: 'MENU',
  SETUP: 'SETUP',
  WORLD_MAP: 'WORLD_MAP',
  QUESTION: 'QUESTION',
  QUESTION_REVIEW: 'QUESTION_REVIEW',
  PHASE_COMPLETE: 'PHASE_COMPLETE',
  RESULT: 'RESULT',
  TIE_BREAKER: 'TIE_BREAKER'
};

export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  MATCHING: 'matching',
  ARRANGE_ORDER: 'arrange_order',
  FILL_BLANK: 'fill_blank',
  SCENARIO: 'scenario',
  DECISION: 'decision',
  BOSS_OPEN: 'boss_open'
};

export const ITEM_KEYS = {
  SCROLL: 'scroll',
  SHIELD: 'shield',
  CRYSTAL: 'crystal',
  COIN: 'coin'
};

export const ITEM_DEFINITIONS = {
  scroll: {
    key: 'scroll',
    name: 'Knowledge Scroll',
    shortLabel: 'Scroll',
    iconText: '📜',
    description: 'Loại bỏ 1 phương án sai hoặc hiện manh mối (không tính +50 bonus tốc độ).'
  },
  shield: {
    key: 'shield',
    name: 'Protection Shield',
    shortLabel: 'Shield',
    iconText: '🛡️',
    description: 'Bảo vệ đội khỏi mất 1 ❤️ khi trả lời sai ở câu quy định.'
  },
  crystal: {
    key: 'crystal',
    name: 'Time Crystal',
    shortLabel: 'Crystal',
    iconText: '⏳',
    description: 'Gia hạn thêm +10 giây cho đồng hồ đếm ngược hiện tại.'
  },
  coin: {
    key: 'coin',
    name: 'Bonus Coin',
    shortLabel: 'Coin x2',
    iconText: '🪙',
    description: 'Nhân đôi (x2) điểm câu trả lời đúng hiện tại.'
  }
};

export const DEFAULT_TEAM_COLORS = [
  '#ef4444', // Đỏ
  '#3b82f6', // Xanh dương
  '#22c55e', // Xanh lá
  '#f59e0b', // Vàng cam
  '#a855f7'  // Tím
];

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

/**
 * Kiểm tra mã màu hợp lệ theo whitelist #RRGGBB để tránh inline style injection.
 */
export function sanitizeTeamColor(color, fallback = DEFAULT_TEAM_COLORS[0]) {
  const safeFallback = HEX_COLOR_RE.test(fallback) ? fallback : '#ef4444';
  if (typeof color !== 'string') return safeFallback;
  const trimmed = color.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : safeFallback;
}

export const RUBRIC_LEVELS = [
  { label: 'Xuất sắc (100%)', shortLabel: '100%', ratio: 1 },
  { label: 'Tốt (75%)', shortLabel: '75%', ratio: 0.75 },
  { label: 'Đạt (50%)', shortLabel: '50%', ratio: 0.5 },
  { label: 'Chưa đạt (0%)', shortLabel: '0%', ratio: 0 }
];

export const PHASE2_FRAGMENTS = [
  { id: 'f1', questionId: 'Q6', label: 'Quá trình lịch sử - tự nhiên' },
  { id: 'f2', questionId: 'Q7', label: 'Con đường tùy hoàn cảnh' },
  { id: 'f3', questionId: 'Q8', label: 'Kinh qua chế độ dân chủ mới' },
  { id: 'f4', questionId: 'Q9', label: 'Quy luật sản xuất vật chất' }
];

export const PHASE3_ROOMS = [
  { index: 0, label: 'Phòng Chính trị' },
  { index: 1, label: 'Phòng Kinh tế' },
  { index: 2, label: 'Phòng Văn hóa – XH' },
  { index: 3, label: 'Phòng Chủ thể' }
];

export const PHASE4_BUILDINGS = [
  { key: 'school', label: 'Trường học', icon: '🏫' },
  { key: 'hospital', label: 'Bệnh viện', icon: '🏥' },
  { key: 'housing', label: 'Khu dân cư', icon: '🏘️' },
  { key: 'community', label: 'Trung tâm cộng đồng', icon: '🏛️' }
];
