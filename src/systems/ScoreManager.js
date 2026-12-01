import { ITEM_KEYS, SPEED_BONUS_POINTS } from '../config/constants.js';

/**
 * Tính kết quả điểm và mạng cho một đội trong câu hỏi hiện tại.
 * Hỗ trợ Rubric 100% (250), 75% (190), 50% (125), 0% (0).
 */
export function calculateTeamRoundOutcome({
  question,
  isCorrect,
  rubricRatio,
  isFast5s = false,
  activeItems = []
}) {
  const effectiveRatio =
    typeof rubricRatio === 'number' ? rubricRatio : isCorrect ? 1 : 0;

  const hasScroll = activeItems.includes(ITEM_KEYS.SCROLL);
  const hasShield = activeItems.includes(ITEM_KEYS.SHIELD);
  const hasCoin = activeItems.includes(ITEM_KEYS.COIN);

  const rawPoints = (question.basePoints || 0) * effectiveRatio;
  const earnedBase =
    typeof rubricRatio === 'number' && effectiveRatio > 0 && effectiveRatio < 1
      ? Math.round(rawPoints / 5) * 5
      : Math.round(rawPoints);

  const speedEligible = effectiveRatio === 1 && Boolean(isFast5s) && !hasScroll;
  const speedBonus = speedEligible ? SPEED_BONUS_POINTS : 0;

  let awardedPoints = earnedBase + speedBonus;
  const doubled = hasCoin && awardedPoints > 0;
  if (doubled) {
    awardedPoints *= 2;
  }

  const isFailedAttempt = effectiveRatio === 0;
  const shouldLoseLife = Boolean(question.loseLifeOnWrong && isFailedAttempt);
  const shieldBlocked = Boolean(shouldLoseLife && hasShield);
  const lostLife = Boolean(shouldLoseLife && !hasShield);

  return {
    awardedPoints,
    earnedBase,
    speedBonus,
    doubled,
    isCorrectCounted: effectiveRatio >= 0.5,
    lostLife,
    shieldBlocked
  };
}

/**
 * Sắp xếp bảng xếp hạng theo điểm giảm dần, ưu tiên số mạng còn lại và số câu đúng.
 */
export function rankTeams(teams) {
  return [...teams].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.lives !== a.lives) return b.lives - a.lives;
    return b.correctCount - a.correctCount;
  });
}

/**
 * Lấy danh sách các đội đang đồng điểm cao nhất.
 */
export function getTopTiedTeams(teams) {
  if (!Array.isArray(teams) || teams.length === 0) return [];
  const maxScore = Math.max(...teams.map((t) => Number(t.score) || 0));
  return teams.filter((t) => (Number(t.score) || 0) === maxScore);
}

/**
 * Kiểm tra đồng điểm ở vị trí dẫn đầu sau khi kết thúc game.
 */
export function hasTopTie(teams) {
  return getTopTiedTeams(teams).length > 1;
}

function pickTopByMetric(teams, getTuple) {
  if (!Array.isArray(teams) || teams.length === 0) return [];
  let bestTuple = null;
  let winners = [];

  teams.forEach((team) => {
    const tuple = getTuple(team);
    if (!bestTuple) {
      bestTuple = tuple;
      winners = [team];
      return;
    }
    let cmp = 0;
    for (let i = 0; i < tuple.length; i += 1) {
      if (tuple[i] > bestTuple[i]) {
        cmp = 1;
        break;
      }
      if (tuple[i] < bestTuple[i]) {
        cmp = -1;
        break;
      }
    }
    if (cmp > 0) {
      bestTuple = tuple;
      winners = [team];
    } else if (cmp === 0) {
      winners.push(team);
    }
  });

  return winners;
}

function countPhasesWithCorrect(team) {
  const map = team?.phaseCorrectCounts || {};
  return [1, 2, 3, 4, 5].filter((p) => (Number(map[p]) || 0) > 0).length;
}

/**
 * Tính 4 danh hiệu cuối game từ dữ liệu thực tế của các đội.
 */
export function computeAwards(teams) {
  if (!Array.isArray(teams) || teams.length === 0) return [];

  const kmWinners = pickTopByMetric(teams, (t) => [t.score || 0, t.correctCount || 0]);
  const stWinners = pickTopByMetric(teams, (t) => [
    t.phase4And5Score || 0,
    t.fastBonusCount || 0,
    t.score || 0
  ]);
  const sbWinners = pickTopByMetric(teams, (t) => [
    t.phase3And4Score || 0,
    t.itemsUsedCount || 0,
    t.correctCount || 0
  ]);
  const pjWinners = pickTopByMetric(teams, (t) => [
    t.lives || 0,
    countPhasesWithCorrect(t),
    t.correctCount || 0
  ]);

  return [
    {
      id: 'knowledge-master',
      icon: '👑',
      title: 'Knowledge Master',
      criterion: 'Tổng điểm và số câu đúng cao nhất',
      winners: kmWinners,
      metricText: `${kmWinners[0]?.score || 0} điểm • ${kmWinners[0]?.correctCount || 0} câu đúng`
    },
    {
      id: 'strategic-thinker',
      icon: '🧠',
      title: 'Strategic Thinker',
      criterion: 'Điểm vận dụng & phản biện (Phase 4–5) cao nhất',
      winners: stWinners,
      metricText: `${stWinners[0]?.phase4And5Score || 0} điểm Phase 4–5`
    },
    {
      id: 'social-builder',
      icon: '🏗️',
      title: 'Social Builder',
      criterion: 'Điểm xây dựng trụ cột & tương lai (Phase 3–4) cao nhất',
      winners: sbWinners,
      metricText: `${sbWinners[0]?.phase3And4Score || 0} điểm Phase 3–4 • ${sbWinners[0]?.itemsUsedCount || 0} vật phẩm`
    },
    {
      id: 'perfect-journey',
      icon: '🛡️',
      title: 'Perfect Journey',
      criterion: 'Bảo toàn nhiều mạng nhất & có câu đúng qua nhiều Phase',
      winners: pjWinners,
      metricText: `${pjWinners[0]?.lives ?? 0}/3 ❤️ • ${countPhasesWithCorrect(pjWinners[0])}/5 Phase`
    }
  ];
}
