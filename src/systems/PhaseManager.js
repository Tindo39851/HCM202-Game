import { PHASE2_FRAGMENTS, PHASE3_ROOMS, PHASE4_BUILDINGS } from '../config/constants.js';

/**
 * Tạo trạng thái tiến trình đặc biệt mặc định cho cả 5 Phase.
 */
export function createInitialPhaseProgress() {
  return {
    1: { completedQuestions: [], passedQuestions: [], gateOpened: false },
    2: {
      completedQuestions: [],
      passedQuestions: [],
      collectedFragments: [],
      mapFragments: 0,
      bossPassed: false
    },
    3: {
      completedQuestions: [],
      passedQuestions: [],
      litRooms: [false, false, false, false],
      bossPassed: false
    },
    4: {
      completedQuestions: [],
      passedQuestions: [],
      unlockedBuildings: []
    },
    5: {
      completedQuestions: [],
      passedQuestions: [],
      bossHitQuestions: [],
      bossHp: 100,
      bossMaxHp: 100
    }
  };
}

/**
 * Chuẩn hóa phaseProgress (tương thích ngược với dữ liệu cũ từ Stage 2.1).
 */
export function normalizePhaseProgress(rawProgress = {}) {
  const base = createInitialPhaseProgress();
  const p1 = { ...base[1], ...(rawProgress[1] || {}) };
  const p2Raw = { ...base[2], ...(rawProgress[2] || {}) };
  const p3Raw = { ...base[3], ...(rawProgress[3] || {}) };
  const p4Raw = { ...base[4], ...(rawProgress[4] || {}) };
  const p5Raw = { ...base[5], ...(rawProgress[5] || {}) };

  const collectedFragments = Array.isArray(p2Raw.collectedFragments)
    ? Array.from(new Set(p2Raw.collectedFragments))
    : [];
  const litRooms = Array.isArray(p3Raw.litRooms) && p3Raw.litRooms.length === 4
    ? p3Raw.litRooms.map(Boolean)
    : [false, false, false, false];
  const unlockedBuildings = Array.isArray(p4Raw.unlockedBuildings)
    ? Array.from(new Set(p4Raw.unlockedBuildings))
    : [];
  const bossHitQuestions = Array.isArray(p5Raw.bossHitQuestions)
    ? Array.from(new Set(p5Raw.bossHitQuestions))
    : [];

  return {
    1: {
      ...p1,
      completedQuestions: Array.isArray(p1.completedQuestions) ? p1.completedQuestions : [],
      passedQuestions: Array.isArray(p1.passedQuestions) ? p1.passedQuestions : [],
      gateOpened: Boolean(p1.gateOpened)
    },
    2: {
      ...p2Raw,
      completedQuestions: Array.isArray(p2Raw.completedQuestions) ? p2Raw.completedQuestions : [],
      passedQuestions: Array.isArray(p2Raw.passedQuestions) ? p2Raw.passedQuestions : [],
      collectedFragments,
      mapFragments: Math.max(Number(p2Raw.mapFragments) || 0, collectedFragments.length),
      bossPassed: Boolean(p2Raw.bossPassed)
    },
    3: {
      ...p3Raw,
      completedQuestions: Array.isArray(p3Raw.completedQuestions) ? p3Raw.completedQuestions : [],
      passedQuestions: Array.isArray(p3Raw.passedQuestions) ? p3Raw.passedQuestions : [],
      litRooms,
      bossPassed: Boolean(p3Raw.bossPassed)
    },
    4: {
      ...p4Raw,
      completedQuestions: Array.isArray(p4Raw.completedQuestions) ? p4Raw.completedQuestions : [],
      passedQuestions: Array.isArray(p4Raw.passedQuestions) ? p4Raw.passedQuestions : [],
      unlockedBuildings
    },
    5: {
      ...p5Raw,
      completedQuestions: Array.isArray(p5Raw.completedQuestions) ? p5Raw.completedQuestions : [],
      passedQuestions: Array.isArray(p5Raw.passedQuestions) ? p5Raw.passedQuestions : [],
      bossHitQuestions,
      bossHp:
        typeof p5Raw.bossHp === 'number'
          ? Math.max(0, Math.min(100, p5Raw.bossHp))
          : Math.max(0, 100 - bossHitQuestions.length * 20),
      bossMaxHp: 100
    }
  };
}

/**
 * Cập nhật tiến trình đặc biệt của Phase sau khi chấm một câu hỏi.
 */
export function applyQuestionOutcomeToPhaseProgress(phaseProgress, question, { anyCorrect }) {
  const normalized = normalizePhaseProgress(phaseProgress);
  const phaseId = question.phase;
  const current = { ...normalized[phaseId] };

  const completed = new Set(current.completedQuestions || []);
  completed.add(question.id);
  current.completedQuestions = Array.from(completed);

  const passed = new Set(current.passedQuestions || []);
  if (anyCorrect) {
    passed.add(question.id);
  }
  current.passedQuestions = Array.from(passed);

  if (phaseId === 1) {
    if (question.id === 'Q5' && anyCorrect) {
      current.gateOpened = true;
    }
  } else if (phaseId === 2) {
    const fragments = new Set(current.collectedFragments || []);
    const fragmentMeta = PHASE2_FRAGMENTS.find((f) => f.questionId === question.id);
    if (fragmentMeta && anyCorrect) {
      fragments.add(fragmentMeta.id);
    }
    current.collectedFragments = Array.from(fragments);
    current.mapFragments = current.collectedFragments.length;
    if (question.id === 'Q10' && anyCorrect) {
      current.bossPassed = true;
    }
  } else if (phaseId === 3) {
    const rooms = [...current.litRooms];
    if (anyCorrect) {
      if (question.id === 'Q11') rooms[0] = true;
      if (question.id === 'Q12') rooms[1] = true;
      if (question.id === 'Q13') rooms[2] = true;
      if (question.id === 'Q14' || question.id === 'Q15') rooms[3] = true;
    }
    current.litRooms = rooms;
    if (question.id === 'Q15' && anyCorrect) {
      current.bossPassed = true;
    }
  } else if (phaseId === 4) {
    const buildings = new Set(current.unlockedBuildings || []);
    if (anyCorrect) {
      if (question.id === 'Q16') buildings.add('school');
      if (question.id === 'Q17' || question.id === 'Q18') buildings.add('hospital');
      if (question.id === 'Q19') buildings.add('housing');
      if (question.id === 'Q20') buildings.add('community');
    }
    current.unlockedBuildings = Array.from(buildings);
  } else if (phaseId === 5) {
    const hits = new Set(current.bossHitQuestions || []);
    if (anyCorrect) {
      hits.add(question.id);
    }
    current.bossHitQuestions = Array.from(hits);
    current.bossHp = Math.max(0, 100 - current.bossHitQuestions.length * 20);
  }

  return {
    ...normalized,
    [phaseId]: current
  };
}

/**
 * Đánh giá điều kiện hoàn thành và mở khóa Phase tiếp theo.
 */
export function evaluatePhaseCompletion(phaseId, phaseProgress, phaseOverrides = {}) {
  const normalized = normalizePhaseProgress(phaseProgress);
  const p = normalized[phaseId];
  const overridden = Boolean(phaseOverrides?.[phaseId]?.overridden);

  if (phaseId === 1) {
    const missing = p.gateOpened ? [] : ['Cần ít nhất 1 đội trả lời đúng Câu 5 để mở cổng làng.'];
    return {
      isNaturallyCompleted: p.gateOpened,
      canUnlockNext: p.gateOpened || overridden,
      overridden,
      missingReasons: missing,
      progressLabel: p.gateOpened ? '✨ Cổng làng đã mở' : '🔒 Cổng làng chưa mở'
    };
  }

  if (phaseId === 2) {
    const missing = [];
    if (p.mapFragments < 4) {
      missing.push(`Mới thu thập ${p.mapFragments}/4 mảnh bản đồ (cần vượt Q6–Q9).`);
    }
    if (!p.bossPassed) {
      missing.push('Chưa vượt qua Câu 10 (Boss mở cửa bản đồ).');
    }
    const natural = p.mapFragments >= 4 && p.bossPassed;
    return {
      isNaturallyCompleted: natural,
      canUnlockNext: natural || overridden,
      overridden,
      missingReasons: missing,
      progressLabel: `🗺 ${p.mapFragments}/4 mảnh bản đồ • Q10 ${p.bossPassed ? '✓' : '✗'}`
    };
  }

  if (phaseId === 3) {
    const litCount = p.litRooms.filter(Boolean).length;
    const missing = [];
    if (litCount < PHASE3_ROOMS.length) {
      missing.push(`Mới thắp sáng ${litCount}/4 căn phòng trụ cột.`);
    }
    if (!p.bossPassed) {
      missing.push('Chưa vượt qua Câu 15 (Chủ thể xây dựng CNXH).');
    }
    const natural = litCount >= 4 && p.bossPassed;
    return {
      isNaturallyCompleted: natural,
      canUnlockNext: natural || overridden,
      overridden,
      missingReasons: missing,
      progressLabel: `🏛 ${litCount}/4 phòng sáng • Q15 ${p.bossPassed ? '✓' : '✗'}`
    };
  }

  if (phaseId === 4) {
    const count = p.unlockedBuildings.length;
    const missing =
      count >= PHASE4_BUILDINGS.length
        ? []
        : [`Mới mở khóa ${count}/4 công trình thành phố (Q16–Q20).`];
    const natural = count >= 4;
    return {
      isNaturallyCompleted: natural,
      canUnlockNext: natural || overridden,
      overridden,
      missingReasons: missing,
      progressLabel: `🏙 ${count}/4 công trình`
    };
  }

  const finishedQ25 = (p.completedQuestions || []).includes('Q25');
  return {
    isNaturallyCompleted: finishedQ25,
    canUnlockNext: finishedQ25 || overridden,
    overridden,
    missingReasons: finishedQ25 ? [] : ['Chưa hoàn thành thử thách cuối cùng Câu 25.'],
    progressLabel: `👹 Boss HP: ${p.bossHp}%`
  };
}
