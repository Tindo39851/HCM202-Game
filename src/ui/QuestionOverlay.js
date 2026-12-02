import { getAssetUrlIfReady } from '../config/assetManifest.js';
import {
  ITEM_DEFINITIONS,
  ITEM_KEYS,
  PHASE3_ROOMS,
  PHASE4_BUILDINGS,
  QUESTION_TYPES
} from '../config/constants.js';
import { PHASES } from '../data/phases.js';
import {
  getRemainingSeconds,
  resolvePresentationDuration
} from '../state/GameStore.js';
import {
  getQuestionByIndex,
  getQuestionsByPhase,
  getTiebreakerByIndex,
  getTiebreakerQuestions
} from '../systems/QuestionManager.js';
import { escapeHtml } from '../utils/html.js';
import { renderHeartsStrip, renderPixelIcon } from './hudIcons.js';

const ITEM_ICON_ASSET_BY_KEY = {
  scroll: 'icn-scroll',
  shield: 'icn-shield',
  crystal: 'icn-crystal',
  coin: 'icn-coin'
};

function renderGuidePortrait(isBossPhase) {
  if (isBossPhase) {
    const bossUrl = getAssetUrlIfReady('chr-boss-barriers');
    if (bossUrl) {
      return `<img src="${bossUrl}" alt="Boss Rào Cản" />`;
    }
    return '👹';
  }
  const npcUrl = getAssetUrlIfReady('chr-npc-guide');
  if (npcUrl) {
    return `<img class="guide-npc-flip" src="${npcUrl}" alt="Học giả dẫn đường" />`;
  }
  return '🧙‍♂️';
}

/**
 * Render màn hình thử thách câu hỏi (16:9 RPG layout) cho cả 5 Phase.
 */
export function renderQuestionView(root, state) {
  const question = getQuestionByIndex(state.currentQuestionIndex);
  if (!question) return;

  const phaseMeta = PHASES.find((p) => p.id === state.currentPhase) || PHASES[0];
  const phaseQuestions = getQuestionsByPhase(state.currentPhase);
  const completedSet = new Set(state.phaseProgress?.[state.currentPhase]?.completedQuestions || []);
  const sec = getRemainingSeconds(state);
  const revealed = state.round.revealedAnswer;
  const presentingTeam = state.round.presentingTeamId
    ? state.teams.find((t) => t.id === state.round.presentingTeamId)
    : null;
  const activePresSec = presentingTeam
    ? state.timer.duration || resolvePresentationDuration(question, state.settings)
    : resolvePresentationDuration(question, state.settings);

  root.innerHTML = `
    <div class="challenge-layout">
      <div class="rpg-panel top-hud-bar">
        <div class="phase-progress-wrap">
          <span class="phase-tag">${escapeHtml(phaseMeta.code)}: ${escapeHtml(phaseMeta.title)}</span>
          <span class="question-counter">Câu ${question.orderInPhase} / ${phaseQuestions.length} (${question.id})</span>
        </div>
        ${renderPhaseSpecialStrip(state)}
        <div class="progress-dots">
          ${phaseQuestions
            .map((pq) => {
              const cls =
                pq.id === question.id ? 'active' : completedSet.has(pq.id) ? 'done' : '';
              return `<span class="progress-dot ${cls}" title="${pq.id}"></span>`;
            })
            .join('')}
        </div>
      </div>

      <div class="challenge-body">
        <div class="teams-sidebar">
          ${state.teams
            .map((team) => {
              const activeItems = state.round.activeItemsByTeam?.[team.id] || [];
              const outcome = state.round.lastOutcomes?.[team.id];
              const isPresenting = state.round.presentingTeamId === team.id;
              return `
                <div class="team-hud-card ${isPresenting ? 'presenting-active' : ''}" style="border-left-color: ${escapeHtml(team.color)};">
                  <div class="team-hud-top">
                    <span class="team-hud-name">${isPresenting ? '🎤 ' : ''}${escapeHtml(team.name)}</span>
                    <span class="team-hud-score">${team.score}</span>
                  </div>
                  <div class="team-hud-meta">
                    <span class="team-hearts">${renderHeartsStrip(team.lives, team.maxLives)}</span>
                    <div class="team-items-mini">
                      ${Object.values(ITEM_KEYS)
                        .map((itemKey) => {
                          const def = ITEM_DEFINITIONS[itemKey];
                          const isActive = activeItems.includes(itemKey);
                          const isUsed = !team.items[itemKey] && !isActive;
                          const iconHtml = renderPixelIcon(
                            ITEM_ICON_ASSET_BY_KEY[itemKey],
                            def.iconText,
                            def.name
                          );
                          return `<span class="item-mini-badge ${isActive ? 'active-now' : ''} ${isUsed ? 'used' : ''}" title="${escapeHtml(def.name)}">${iconHtml}</span>`;
                        })
                        .join('')}
                    </div>
                  </div>
                  ${
                    revealed && outcome
                      ? `<div style="margin-top:3px; font-size:11px; color:${outcome.awardedPoints > 0 ? '#82f7b1' : '#ffb3b3'};">
                          ${outcome.alreadyAwarded ? 'Đã cộng trước đó (0đ)' : outcome.awardedPoints > 0 ? `+${outcome.awardedPoints} điểm` : '0 điểm'}${outcome.lostLife ? ' • -1 ❤️' : ''}${outcome.shieldBlocked ? ' • 🛡️ Chặn mất mạng!' : ''}
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="question-center">
          ${
            state.currentPhase === 5
              ? renderBossHpBar(state.phaseProgress?.[5]?.bossHp ?? 100)
              : ''
          }

          <div class="rpg-panel question-box">
            <div class="question-type-row">
              <span>${escapeHtml(question.typeLabel)} • +${question.basePoints} điểm</span>
              <span>${
                question.loseLifeOnWrong
                  ? '⚠ Câu quy định: Sai mất 1 ❤️'
                  : '⚡ +50 bonus nếu đúng trong 5s đầu'
              }</span>
            </div>
            <h2 class="question-prompt">${escapeHtml(question.prompt)}</h2>
            ${
              question.scoringMode === 'rubric'
                ? `<div class="rubric-note-pill">⚖ Chấm theo thang lập luận: 100% (+250) · 75% (+190) · 50% (+125) · 0%</div>`
                : ''
            }
            ${
              state.round.usedHints && question.knowledgeScroll?.clue
                ? `<div class="hint-banner">📜 <strong>Knowledge Scroll:</strong> ${escapeHtml(question.knowledgeScroll.clue)}</div>`
                : ''
            }
          </div>

          ${
            presentingTeam
              ? `<div class="presenting-banner">🎤 ĐANG TRÌNH BÀY (${activePresSec}s): <strong style="color:${escapeHtml(presentingTeam.color)};">${escapeHtml(presentingTeam.name)}</strong></div>`
              : ''
          }

          ${renderAnswerArea(question, state)}

          ${
            revealed
              ? `
            <div class="rpg-panel feedback-box">
              <h4>✔ Hướng trả lời / Đáp án chuẩn: ${escapeHtml(question.correctLabel)}</h4>
              <p>${escapeHtml(question.explanation)}</p>
              ${
                question.samplePoints
                  ? `<p style="margin-top:4px; color:#d8f9e4;"><strong>Gợi ý thực tế:</strong> ${escapeHtml(question.samplePoints)}</p>`
                  : ''
              }
            </div>
          `
              : ''
          }
        </div>

        <div class="right-sidebar">
          <div class="rpg-panel timer-card">
            <div class="timer-label">${presentingTeam ? `LƯỢT NÓI (${activePresSec}s)` : 'THỜI GIAN'}</div>
            <div class="timer-value ${sec <= 5 && state.timer.running ? 'urgent' : ''}" data-game-timer>${sec}s</div>
            <span class="timer-status-pill">
              ${
                revealed
                  ? 'Đã công bố đáp án'
                  : state.timer.running
                  ? 'Đang đếm ngược'
                  : state.timer.paused
                  ? 'Đang tạm dừng'
                  : sec === 0
                  ? 'Hết giờ!'
                  : 'Chờ MC bắt đầu'
              }
            </span>
          </div>

          <div class="rpg-panel guide-card">
            <div class="guide-avatar">
              <div class="pixel-guide-portrait ${state.currentPhase === 5 ? 'boss-portrait' : ''}">${renderGuidePortrait(state.currentPhase === 5)}</div>
              <div>
                <strong style="color: var(--gold-bright);">${state.currentPhase === 5 ? 'Boss Rào Cản' : 'Học giả Dẫn đường'}</strong>
                <div style="font-size: 11px; color: var(--muted-text);">${escapeHtml(phaseMeta.code)}</div>
              </div>
            </div>
            <p style="margin: 0; line-height: 1.4; color: var(--parchment);">
              ${escapeHtml(getGuideMessage(question, state, revealed, presentingTeam))}
            </p>
            <div style="margin-top: auto; font-size: 11px; color: var(--muted-text);">
              Phím <span class="kbd-pill">H</span> Host Drawer
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render màn hình Tie-breaker (TB-1..TB-3).
 */
export function renderTiebreakerView(root, state) {
  const tb = getTiebreakerByIndex(state.tiebreaker.currentIndex);
  if (!tb) return;
  const totalTb = getTiebreakerQuestions().length;
  const tiedSet = new Set(state.tiebreaker.tiedTeamIds || []);
  const sec = getRemainingSeconds(state);
  const revealed = state.tiebreaker.revealedAnswer;

  root.innerHTML = `
    <div class="challenge-layout">
      <div class="rpg-panel top-hud-bar">
        <div class="phase-progress-wrap">
          <span class="phase-tag" style="background: #b45309;">⚔ TIE-BREAKER</span>
          <span class="question-counter">Câu phụ ${tb.order} / ${totalTb} (${tb.id})</span>
        </div>
        <div class="special-strip-pill">
          +${tb.basePoints}đ quyết định • Không trừ ❤️ • Không dùng vật phẩm
        </div>
      </div>

      <div class="challenge-body">
        <div class="teams-sidebar">
          ${state.teams
            .map((team) => {
              const isTied = tiedSet.has(team.id);
              const outcome = state.tiebreaker.lastOutcomes?.[team.id];
              return `
                <div class="team-hud-card ${isTied ? 'presenting-active' : ''}" style="border-left-color: ${escapeHtml(team.color)}; opacity: ${isTied ? 1 : 0.45};">
                  <div class="team-hud-top">
                    <span class="team-hud-name">${isTied ? '⚔ ' : ''}${escapeHtml(team.name)}</span>
                    <span class="team-hud-score">${team.score}</span>
                  </div>
                  <div class="team-hud-meta">
                    <span>${isTied ? 'Đang tranh hạng nhất' : 'Không thuộc nhóm hòa'}</span>
                  </div>
                  ${
                    revealed && outcome
                      ? `<div style="margin-top:3px; font-size:11px; color:${outcome.awardedPoints > 0 ? '#82f7b1' : '#ffb3b3'};">
                          ${outcome.awardedPoints > 0 ? `+${outcome.awardedPoints} điểm` : '0 điểm'}
                        </div>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="question-center">
          <div class="rpg-panel question-box">
            <div class="question-type-row">
              <span>${escapeHtml(tb.typeLabel)}</span>
              <span>+${tb.basePoints} điểm phân định</span>
            </div>
            <h2 class="question-prompt">${escapeHtml(tb.prompt)}</h2>
          </div>

          ${
            tb.options && tb.options.length > 0
              ? `
            <div class="options-grid">
              ${tb.options
                .map((opt, idx) => {
                  const isCorrect = revealed && Number(tb.correctAnswer) === idx;
                  return `
                    <div class="option-card ${isCorrect ? 'correct-reveal' : ''}">
                      <span class="option-letter">${['A', 'B', 'C', 'D'][idx]}.</span>
                      <span>${escapeHtml(opt)}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `
              : `
            <div class="rpg-panel fill-blank-card">
              <div class="fill-blank-label">TRẢ LỜI NHANH TRỰC TIẾP (15 GIÂY)</div>
              <div class="fill-blank-slot ${revealed ? 'revealed' : ''}">
                ${revealed ? 'Đã chốt hướng trả lời' : 'Mời các đội hòa điểm trả lời nhanh'}
              </div>
            </div>
          `
          }

          ${
            revealed
              ? `
            <div class="rpg-panel feedback-box">
              <h4>✔ Đáp án chuẩn: ${escapeHtml(tb.correctLabel)}</h4>
              <p>${escapeHtml(tb.explanation)}</p>
            </div>
          `
              : ''
          }
        </div>

        <div class="right-sidebar">
          <div class="rpg-panel timer-card">
            <div class="timer-label">TIE-BREAKER</div>
            <div class="timer-value ${sec <= 5 && state.timer.running ? 'urgent' : ''}" data-game-timer>${sec}s</div>
            <span class="timer-status-pill">
              ${revealed ? 'Đã chấm câu phụ' : state.timer.running ? 'Đang đếm ngược' : sec === 0 ? 'Hết giờ!' : 'Chờ MC bắt đầu'}
            </span>
          </div>
          <div class="rpg-panel guide-card">
            <p style="margin: 0; line-height: 1.45;">
              Nếu cả ${totalTb} câu phụ vẫn hòa, các đội dẫn đầu sẽ được vinh danh <strong>Đồng hạng nhất</strong>!
            </p>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPhaseSpecialStrip(state) {
  const p = state.currentPhase;
  const prog = state.phaseProgress?.[p] || {};
  if (p === 1) {
    return `<div class="special-strip-pill">${prog.gateOpened ? '✨ Cổng làng: Đã mở' : '🚪 Cổng làng: Chờ Câu 5'}</div>`;
  }
  if (p === 2) {
    return `<div class="special-strip-pill">🗺 Mảnh bản đồ: ${prog.mapFragments || 0}/4</div>`;
  }
  if (p === 3) {
    const rooms = prog.litRooms || [false, false, false, false];
    return `
      <div class="special-strip-pill">
        🏛 Trụ cột:
        ${PHASE3_ROOMS.map((r, idx) => `<span class="mini-lamp ${rooms[idx] ? 'lit' : ''}" title="${escapeHtml(r.label)}">${rooms[idx] ? '💡' : '▫️'}</span>`).join('')}
      </div>
    `;
  }
  if (p === 4) {
    const built = new Set(prog.unlockedBuildings || []);
    return `
      <div class="special-strip-pill">
        🏙 Công trình:
        ${PHASE4_BUILDINGS.map((b) => `<span class="mini-lamp ${built.has(b.key) ? 'lit' : ''}" title="${escapeHtml(b.label)}">${built.has(b.key) ? b.icon : '▫️'}</span>`).join('')}
      </div>
    `;
  }
  return `<div class="special-strip-pill">👹 Boss HP: ${prog.bossHp ?? 100}%</div>`;
}

function renderBossHpBar(bossHp) {
  const safeHp = Math.max(0, Math.min(100, Number(bossHp) ?? 100));
  return `
    <div class="rpg-panel boss-hp-wrap">
      <div class="boss-hp-head">
        <span>👹 BOSS: QUAN LIÊU • THAM NHŨNG • LÃNG PHÍ • CHỦ NGHĨA CÁ NHÂN</span>
        <strong>HP ${safeHp}%</strong>
      </div>
      <div class="boss-hp-track">
        <div class="boss-hp-fill" style="width: ${safeHp}%;"></div>
      </div>
    </div>
  `;
}

function getGuideMessage(question, state, revealed, presentingTeam) {
  if (revealed) {
    return 'Xem kỹ giải thích trước khi MC bấm chuyển câu tiếp theo nhé!';
  }
  const presSec = resolvePresentationDuration(question, state.settings);
  if (presentingTeam) {
    const activeSec = state.timer?.duration || presSec;
    return `Đang trong lượt trình bày ${activeSec}s của ${presentingTeam.name}.`;
  }
  if (question.type === QUESTION_TYPES.FILL_BLANK && !state.round.showFillBlankChoices) {
    return 'Các đội viết cụm từ còn thiếu lên bảng nhỏ nhé!';
  }
  if (question.type === QUESTION_TYPES.ARRANGE_ORDER) {
    return 'Sắp xếp 6 thẻ từ bước đầu tiên đến bước cuối cùng!';
  }
  if (question.type === QUESTION_TYPES.BOSS_OPEN) {
    return `Mỗi đội chuẩn bị câu trả lời cụ thể và trình bày tối đa ${presSec}s!`;
  }
  return 'Các đội thảo luận và giơ bảng đáp án khi MC khóa giờ nhé!';
}

function renderAnswerArea(question, state) {
  const revealed = state.round.revealedAnswer;

  if (question.type === QUESTION_TYPES.MATCHING) {
    return `
      <div class="matching-grid">
        <div class="matching-col">
          ${question.matchingPairs
            .map((p) => `<div class="matching-item"><strong>${escapeHtml(p.left)}</strong></div>`)
            .join('')}
        </div>
        <div class="matching-col">
          ${question.shuffledRight
            .map(
              (r) =>
                `<div class="matching-item"><strong style="color: var(--gold-bright);">${escapeHtml(r.key)}.</strong> ${escapeHtml(r.text)}</div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  if (question.type === QUESTION_TYPES.ARRANGE_ORDER) {
    const items = question.arrangeItems || [];
    const order = question.correctOrder || [];
    const usedHints = Boolean(state.round.usedHints);
    return `
      <div class="arrange-wrap">
        <div class="arrange-cards-grid">
          ${items
            .map((card, idx) => {
              const isEdgeHint = usedHints && (card === order[0] || card === order[order.length - 1]);
              return `
                <div class="arrange-card ${isEdgeHint ? 'edge-hint' : ''}">
                  <span class="arrange-idx">#${idx + 1}</span>
                  <span>${escapeHtml(card)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
        ${
          revealed
            ? `
          <div class="rpg-panel arrange-solution-chain">
            ${order
              .map(
                (step, idx) =>
                  `<span class="chain-step">${idx + 1}. ${escapeHtml(step)}</span>${idx < order.length - 1 ? '<span class="chain-arrow">→</span>' : ''}`
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  if (question.type === QUESTION_TYPES.FILL_BLANK && !state.round.showFillBlankChoices) {
    const answerText = question.options?.[question.correctAnswer] || question.correctLabel || 'Đã mở khóa đáp án';
    return `
      <div class="rpg-panel fill-blank-card">
        <div class="fill-blank-label">THỬ THÁCH ĐIỀN KHUYẾT (VIẾT BẢNG NHỎ)</div>
        <div class="fill-blank-slot ${revealed ? 'revealed' : ''}">
          ${revealed ? escapeHtml(answerText) : '________________'}
        </div>
        <div style="font-size: 13px; color: var(--muted-text);">
          ${
            revealed
              ? 'Cụm từ hoàn chỉnh đã được mở khóa!'
              : 'MC có thể bật 4 phương án gợi ý nếu lớp cần hỗ trợ thêm.'
          }
        </div>
      </div>
    `;
  }

  if (question.type === QUESTION_TYPES.BOSS_OPEN) {
    return `
      <div class="rpg-panel fill-blank-card">
        <div class="fill-blank-label">FINAL BOSS — TRÌNH BÀY TRỰC TIẾP TỐI ĐA 30 GIÂY / ĐỘI</div>
        <div class="fill-blank-slot ${revealed ? 'revealed' : ''}" style="font-size: clamp(14px, 1.3vw, 19px);">
          ${
            revealed
              ? 'Đã hoàn tất phần trình bày và đánh giá tiêu chí'
              : 'MC chọn từng đội bên bảng điều khiển để chạy đồng hồ 30 giây'
          }
        </div>
        <div style="font-size: 12px; color: var(--muted-text);">
          Đã trình bày: ${
            (state.round.presentedTeamIds || []).length > 0
              ? state.round.presentedTeamIds
                  .map((id) => escapeHtml(state.teams.find((t) => t.id === id)?.name || id))
                  .join(', ')
              : 'Chưa có đội nào'
          }
        </div>
      </div>
    `;
  }

  const letters = question.type === QUESTION_TYPES.TRUE_FALSE ? ['ĐÚNG', 'SAI'] : ['A', 'B', 'C', 'D'];
  return `
    <div class="options-grid ${question.type === QUESTION_TYPES.TRUE_FALSE ? 'two-col-tf' : ''}">
      ${question.options
        .map((opt, idx) => {
          const eliminated = state.round.eliminatedOptionIndex === idx;
          const isCorrect = revealed && Number(question.correctAnswer) === idx;
          return `
            <div class="option-card ${eliminated ? 'eliminated' : ''} ${isCorrect ? 'correct-reveal' : ''}">
              <span class="option-letter">${letters[idx]}.</span>
              <span>${escapeHtml(opt)}</span>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}
