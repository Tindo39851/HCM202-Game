import {
  DEFAULT_TEAM_COLORS,
  INITIAL_LIVES,
  ITEM_KEYS,
  MAX_TEAMS,
  MIN_TEAMS,
  sanitizeTeamColor
} from '../config/constants.js';

export function createInitialPhaseCorrectCounts() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
}

/**
 * Tạo danh sách đội chơi (3–5 đội) với trạng thái khởi đầu chuẩn.
 * @param {Array<{name?: string, color?: string}>} teamConfigs
 */
export function createTeams(teamConfigs) {
  if (!Array.isArray(teamConfigs)) {
    throw new Error('Danh sách cấu hình đội phải là một mảng.');
  }
  if (teamConfigs.length < MIN_TEAMS || teamConfigs.length > MAX_TEAMS) {
    throw new Error(`Số đội phải nằm trong khoảng ${MIN_TEAMS} đến ${MAX_TEAMS}.`);
  }

  return teamConfigs.map((cfg, index) => {
    const rawName = typeof cfg?.name === 'string' ? cfg.name.trim() : '';
    const fallbackColor = DEFAULT_TEAM_COLORS[index % DEFAULT_TEAM_COLORS.length];
    return {
      id: `team-${index + 1}`,
      name: rawName || `Đội ${index + 1}`,
      color: sanitizeTeamColor(cfg?.color, fallbackColor),
      score: 0,
      lives: INITIAL_LIVES,
      maxLives: INITIAL_LIVES,
      correctCount: 0,
      strategyScore: 0,
      phase3And4Score: 0,
      phase4And5Score: 0,
      fastBonusCount: 0,
      phaseCorrectCounts: createInitialPhaseCorrectCounts(),
      itemsUsedCount: 0,
      items: {
        [ITEM_KEYS.SCROLL]: true,
        [ITEM_KEYS.SHIELD]: true,
        [ITEM_KEYS.CRYSTAL]: true,
        [ITEM_KEYS.COIN]: true
      }
    };
  });
}

/**
 * Chuẩn hóa thông tin đội khi nạp state cũ từ Stage 2.1.
 */
export function normalizeTeam(team, index = 0) {
  const fallbackColor = DEFAULT_TEAM_COLORS[index % DEFAULT_TEAM_COLORS.length];
  return {
    ...team,
    color: sanitizeTeamColor(team?.color, fallbackColor),
    score: Number(team?.score) || 0,
    lives: typeof team?.lives === 'number' ? team.lives : INITIAL_LIVES,
    maxLives: Number(team?.maxLives) || INITIAL_LIVES,
    correctCount: Number(team?.correctCount) || 0,
    strategyScore: Number(team?.strategyScore) || 0,
    phase3And4Score: Number(team?.phase3And4Score) || 0,
    phase4And5Score: Number(team?.phase4And5Score) || 0,
    fastBonusCount: Number(team?.fastBonusCount) || 0,
    phaseCorrectCounts: {
      ...createInitialPhaseCorrectCounts(),
      ...(team?.phaseCorrectCounts || {})
    },
    itemsUsedCount: Number(team?.itemsUsedCount) || 0,
    items: {
      [ITEM_KEYS.SCROLL]: true,
      [ITEM_KEYS.SHIELD]: true,
      [ITEM_KEYS.CRYSTAL]: true,
      [ITEM_KEYS.COIN]: true,
      ...(team?.items || {})
    }
  };
}

/**
 * Cập nhật tên/màu đội mà giữ nguyên hoàn toàn điểm số, mạng, vật phẩm và thống kê.
 */
export function renameTeamsList(teams, teamUpdates) {
  if (!Array.isArray(teams) || !Array.isArray(teamUpdates)) return teams;
  return teams.map((team, index) => {
    const update =
      teamUpdates.find((u) => u && u.id && u.id === team.id) || teamUpdates[index];
    if (!update) return team;
    const rawName = typeof update.name === 'string' ? update.name.trim() : '';
    return {
      ...team,
      name: rawName || team.name || `Đội ${index + 1}`,
      color: sanitizeTeamColor(update.color, team.color)
    };
  });
}

/**
 * Kiểm tra đội còn vật phẩm này hay không.
 */
export function canUseItem(team, itemKey) {
  if (!team || !team.items) return false;
  return Boolean(team.items[itemKey]);
}

/**
 * Đánh dấu tiêu hao 1 vật phẩm của đội (immutable).
 */
export function consumeTeamItem(teams, teamId, itemKey) {
  return teams.map((team) => {
    if (team.id !== teamId) return team;
    if (!canUseItem(team, itemKey)) return team;
    return {
      ...team,
      itemsUsedCount: (team.itemsUsedCount || 0) + 1,
      items: {
        ...team.items,
        [itemKey]: false
      }
    };
  });
}
