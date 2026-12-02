import {
  COUNTDOWN_PRESETS,
  GAME_STATUS,
  ITEM_DEFINITIONS,
  ITEM_KEYS,
  MAX_COUNTDOWN_SECONDS,
  MIN_COUNTDOWN_SECONDS,
  QUESTION_TYPES,
  RUBRIC_LEVELS,
  sanitizeCountdownSeconds
} from '../config/constants.js';
import {
  gameStore,
  getRemainingSeconds,
  resolvePresentationDuration,
  resolveQuestionDuration
} from '../state/GameStore.js';
import { evaluatePhaseCompletion } from '../systems/PhaseManager.js';
import {
  getAllQuestions,
  getQuestionByIndex,
  getTiebreakerByIndex
} from '../systems/QuestionManager.js';
import { hasTopTie } from '../systems/ScoreManager.js';
import { escapeHtml } from '../utils/html.js';

/**
 * Bảng điều khiển Quản trò dùng chung cho cả /host (full) và HostDrawer (phím H).
 */
export class HostPanel {
  constructor(container, { mode = 'full', active = true, onCloseDrawer = null } = {}) {
    this.container = container;
    this.mode = mode;
    this.isActive = Boolean(active);
    this.onCloseDrawer = onCloseDrawer;
    // Trên /host độc lập mặc định hiện đáp án; trong Drawer phím H mặc định ẩn để tránh lộ trên máy chiếu
    this.revealSecretToMc = mode === 'full';
    this.confirmingReset = false;
    this.confirmingOverridePhase = null;
    this.editingTeamNames = false;
    this.draftTeamNames = {};
    this.editingTimerSettings = false;
    this.draftDefaultCountdown = '';
    this.draftPresentationCountdown = '';
    this.draftTimerSeconds = null;
    this.draftTimerQuestionKey = '';
    this.lastRenderedKey = '';
    this.renderCount = 0;
    this.timerInterval = null;
    this.destroyed = false;

    this.unsubscribe = gameStore.subscribe((state) => {
      if (!this.isActive || this.destroyed) return;
      this.renderIfNeeded(state);
    });

    if (this.isActive) {
      this.startTimerLoop();
      this.renderIfNeeded(gameStore.getState());
    }
  }

  setActive(active) {
    if (this.destroyed) return;
    const next = Boolean(active);
    if (next === this.isActive) return;
    this.isActive = next;

    if (this.isActive) {
      this.startTimerLoop();
      this.renderIfNeeded(gameStore.getState(), true);
    } else {
      this.stopTimerLoop();
    }
  }

  startTimerLoop() {
    if (this.timerInterval) return;
    this.timerInterval = setInterval(() => {
      this.syncLiveTimer();
    }, 200);
  }

  stopTimerLoop() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  getMetrics() {
    return {
      isActive: this.isActive,
      renderCount: this.renderCount,
      hasTimerInterval: Boolean(this.timerInterval)
    };
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopTimerLoop();
    this.unsubscribe?.();
  }

  syncLiveTimer() {
    if (!this.isActive || this.destroyed) return;
    const state = gameStore.getState();
    const el = this.container.querySelector('[data-host-timer]');
    if (!el) return;
    const sec = getRemainingSeconds(state);
    el.textContent = `${sec}s`;

    if (state.timer.running && sec <= 0) {
      gameStore.checkTimerExpiry();
    }
  }

  captureViewPreservation() {
    const scroller = this.container.closest('.host-drawer-panel') || document.scrollingElement;
    const scrollTop = scroller ? scroller.scrollTop : 0;
    const containerScrollTop = this.container.scrollTop || 0;
    const activeEl = document.activeElement;
    let focusMeta = null;
    if (activeEl && this.container.contains(activeEl)) {
      const focusId = activeEl.getAttribute('data-focus-id');
      if (focusId) {
        focusMeta = {
          focusId,
          selectionStart:
            typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null,
          selectionEnd:
            typeof activeEl.selectionEnd === 'number' ? activeEl.selectionEnd : null
        };
      }
    }
    return { scroller, scrollTop, containerScrollTop, focusMeta };
  }

  restoreViewPreservation(snapshot) {
    if (!snapshot) return;
    if (snapshot.scroller) {
      snapshot.scroller.scrollTop = snapshot.scrollTop;
    }
    this.container.scrollTop = snapshot.containerScrollTop;

    if (snapshot.focusMeta?.focusId) {
      const nextTarget = this.container.querySelector(
        `[data-focus-id="${CSS.escape(snapshot.focusMeta.focusId)}"]`
      );
      if (nextTarget) {
        nextTarget.focus({ preventScroll: true });
        if (
          snapshot.focusMeta.selectionStart !== null &&
          typeof nextTarget.setSelectionRange === 'function'
        ) {
          try {
            nextTarget.setSelectionRange(
              snapshot.focusMeta.selectionStart,
              snapshot.focusMeta.selectionEnd
            );
          } catch {
            // Bỏ qua input không hỗ trợ selectionRange
          }
        }
      }
    }
  }

  renderIfNeeded(state, force = false) {
    const key = `${state.revision}:${this.revealSecretToMc}:${this.confirmingReset}:${this.confirmingOverridePhase}:${this.editingTeamNames}:${this.editingTimerSettings}`;
    if (!force && key === this.lastRenderedKey) return;
    this.lastRenderedKey = key;
    this.render(state);
  }

  render(state) {
    const viewSnapshot = this.captureViewPreservation();
    this.renderCount += 1;

    const isTiebreaker = state.status === GAME_STATUS.TIE_BREAKER;
    const question = isTiebreaker
      ? getTiebreakerByIndex(state.tiebreaker?.currentIndex || 0)
      : getQuestionByIndex(state.currentQuestionIndex);
    const allQuestions = getAllQuestions();
    const isQuestionPhase =
      state.status === GAME_STATUS.QUESTION || state.status === GAME_STATUS.QUESTION_REVIEW;
    const sec = getRemainingSeconds(state);
    const questionKey = `${state.status}:${question?.id || ''}:${state.round?.presentingTeamId || ''}`;
    if (questionKey !== this.draftTimerQuestionKey) {
      this.draftTimerQuestionKey = questionKey;
      this.draftTimerSeconds = String(state.timer?.duration || question?.timeLimit || 25);
    }
    const showTeams = state.teams.length >= 3;
    const phaseEval = evaluatePhaseCompletion(
      state.currentPhase,
      state.phaseProgress,
      state.phaseOverrides
    );

    // Dùng trực tiếp import.meta.env.VITE_ENABLE_DEBUG_TOOLS để Vite tree-shake khỏi production bundle
    const devToolsHtml =
      import.meta.env.VITE_ENABLE_DEBUG_TOOLS === 'true'
        ? `
          <div class="dev-tools-bar">
            <strong>DEV TOOLS (dev only):</strong>
            <button class="host-btn" data-action="quick-start-teams" data-focus-id="dev-quick">Quick 4 đội</button>
            ${allQuestions
              .map(
                (q, idx) =>
                  `<button class="host-btn ${state.currentQuestionIndex === idx && isQuestionPhase ? 'selected' : ''}" data-action="dev-jump-q" data-q-index="${idx}" data-focus-id="dev-q-${idx}">${q.id}</button>`
              )
              .join('')}
            <button class="host-btn danger" data-action="dev-force-timeup" data-focus-id="dev-timeup" ${state.timer.running ? '' : 'disabled'}>Ép hết giờ</button>
          </div>
        `
        : '';

    this.container.innerHTML = `
      <div class="host-shell ${this.mode === 'drawer' ? 'drawer-mode' : ''}">
        <div class="host-header-bar">
          <div class="host-title-group">
            <h1>HOST CONSOLE — HCM202</h1>
            <span class="sync-badge">Sync OK • rev #${state.revision} • ${state.status} • Mở ${state.unlockedPhase}/5 Phase</span>
          </div>
          <div class="host-top-actions">
            ${
              this.mode === 'full'
                ? `<button class="host-btn" data-action="open-game-tab" data-focus-id="top-open-game">Mở màn chiếu /game</button>`
                : `<button class="host-btn" data-action="close-drawer" data-focus-id="top-close-drawer">Đóng (H)</button>`
            }
            <button class="host-btn" data-action="toggle-timer-settings" data-focus-id="top-timer-settings">${
              state.settings?.defaultCountdownSeconds
                ? `⏱ Thời gian (${state.settings.defaultCountdownSeconds}s)`
                : '⏱ Thời gian'
            }</button>
            <button class="host-btn" data-action="toggle-rename-teams" data-focus-id="top-rename" ${showTeams ? '' : 'disabled'}>${this.editingTeamNames ? 'Đóng đổi tên' : 'Đổi tên đội'}</button>
            <button class="host-btn" data-action="go-setup" data-focus-id="top-setup">Thiết lập ván</button>
            <button class="host-btn" data-action="go-map" data-focus-id="top-map">World Map</button>
            <button class="host-btn warning" data-action="end-game" data-focus-id="top-end" ${showTeams ? '' : 'disabled'}>Tổng kết</button>
            <button class="host-btn danger" data-action="ask-reset" data-focus-id="top-reset">Reset</button>
          </div>
        </div>

        ${
          this.confirmingReset
            ? `
          <div class="host-confirm-bar">
            <span>⚠ Xác nhận xóa toàn bộ điểm số, mạng và tiến trình hiện tại?</span>
            <div style="display:flex; gap:8px;">
              <button class="host-btn danger" data-action="confirm-reset" data-focus-id="reset-confirm">✔ Xác nhận Reset toàn bộ</button>
              <button class="host-btn" data-action="cancel-reset" data-focus-id="reset-cancel">Hủy</button>
            </div>
          </div>
        `
            : ''
        }

        ${
          this.editingTeamNames && showTeams
            ? `
          <div class="host-card">
            <h2>Đổi tên đội (Giữ nguyên điểm, mạng & vật phẩm)</h2>
            <div class="rename-grid">
              ${state.teams
                .map((team) => {
                  const val =
                    this.draftTeamNames[team.id] !== undefined
                      ? this.draftTeamNames[team.id]
                      : team.name;
                  return `
                    <label class="rename-field">
                      <span style="color:${escapeHtml(team.color)};">●</span>
                      <input type="text" maxlength="24" data-rename-id="${team.id}" data-focus-id="rename-${team.id}" value="${escapeHtml(val)}" />
                    </label>
                  `;
                })
                .join('')}
            </div>
            <div class="control-row">
              <button class="host-btn success" data-action="save-rename-teams" data-focus-id="save-rename">💾 Lưu tên (giữ điểm)</button>
              <button class="host-btn" data-action="cancel-rename-teams" data-focus-id="cancel-rename">Đóng</button>
            </div>
          </div>
        `
            : ''
        }

        ${
          this.editingTimerSettings
            ? this.renderTimerSettingsCard(state)
            : ''
        }

        ${devToolsHtml}

        <div class="host-grid">
          <div class="host-card">
            <h2>1. Điều khiển câu hỏi, Phase & Đồng hồ</h2>
            ${this.renderLeftControls(state, question, isQuestionPhase, isTiebreaker, showTeams, sec, phaseEval)}
          </div>

          <div class="host-card">
            <h2>2. Nhập kết quả từng đội & Vật phẩm</h2>
            ${
              !showTeams
                ? `<p style="color: var(--muted-text);">Danh sách đội sẽ hiển thị tại đây sau khi tạo đội.</p>`
                : `
              <div class="team-grading-list">
                ${state.teams
                  .map((team) =>
                    this.renderTeamRow(state, team, question, isQuestionPhase, isTiebreaker)
                  )
                  .join('')}
              </div>
            `
            }
          </div>
        </div>
      </div>
    `;

    this.bindEvents(state);
    this.restoreViewPreservation(viewSnapshot);
  }

  renderLeftControls(state, question, isQuestionPhase, isTiebreaker, showTeams, sec, phaseEval) {
    if (!showTeams) {
      return `
        <p>Chưa có đội chơi. Hãy bấm <strong>Khởi tạo nhanh 4 đội mặc định</strong> hoặc mở phần <strong>Thiết lập ván</strong>.</p>
        <div class="control-row">
          <button class="host-btn primary" data-action="quick-start-teams" data-focus-id="quick-start">Khởi tạo nhanh 4 đội mặc định</button>
          <button class="host-btn" data-action="go-setup" data-focus-id="btn-setup">Tùy chỉnh tên 3–5 đội</button>
        </div>
      `;
    }

    if (isTiebreaker && question) {
      const tbLocked = state.tiebreaker.lockedSubmissions;
      const defaultTbSec = resolveQuestionDuration(question, state.settings);
      return `
        ${this.renderTimerControlsBar(state, sec, tbLocked, defaultTbSec)}
        <div class="control-row">
          <button class="host-btn success" data-action="lock-grade-tb" data-focus-id="lock-tb" ${tbLocked ? 'disabled' : ''}>✔ Khóa giờ & Chấm Tie-breaker</button>
          <button class="host-btn primary" data-action="next-tb" data-focus-id="next-tb" ${tbLocked ? '' : 'disabled'}>➡ Tiếp tục / Công bố Vô địch</button>
        </div>
        <div class="control-row" style="justify-content: space-between;">
          <strong>${question.id} (${question.typeLabel} • +${question.basePoints}đ)</strong>
          <button class="host-btn" data-action="toggle-mc-secret" data-focus-id="toggle-secret">${this.revealSecretToMc ? 'Ẩn đáp án MC' : 'Hiện đáp án MC'}</button>
        </div>
        <div style="font-size: 14px; font-weight: 600;">${escapeHtml(question.prompt)}</div>
        <div class="mc-answer-box ${this.revealSecretToMc ? '' : 'blurred'}">
          <div><strong>Đáp án chuẩn:</strong> ${escapeHtml(question.correctLabel)}</div>
          <div><strong>Giải thích:</strong> ${escapeHtml(question.explanation)}</div>
        </div>
      `;
    }

    if (state.status === GAME_STATUS.PHASE_COMPLETE) {
      const p = state.currentPhase;
      const canNext = phaseEval.canUnlockNext && p < 5;
      return `
        <p>Đã kết thúc <strong>Phase 0${p}</strong>: ${escapeHtml(phaseEval.progressLabel)}</p>
        ${
          !phaseEval.canUnlockNext && p < 5
            ? `
          <div class="mc-answer-box" style="border-color: var(--ember);">
            <strong>Chưa đủ điều kiện tự mở khóa Phase 0${p + 1}:</strong>
            <ul style="margin: 4px 0 0; padding-left: 18px;">
              ${phaseEval.missingReasons.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
            </ul>
          </div>
          ${
            this.confirmingOverridePhase === p
              ? `
            <div class="host-confirm-bar">
              <span>Xác nhận dùng quyền Host Override mở khóa Phase 0${p + 1}?</span>
              <div style="display:flex; gap:8px;">
                <button class="host-btn warning" data-action="confirm-override-phase" data-phase-id="${p}" data-focus-id="confirm-override">✔ Xác nhận mở khóa</button>
                <button class="host-btn" data-action="cancel-override-phase" data-focus-id="cancel-override">Hủy</button>
              </div>
            </div>
          `
              : `<button class="host-btn warning" data-action="ask-override-phase" data-phase-id="${p}" data-focus-id="ask-override">⏭ Bỏ qua điều kiện & Mở khóa Phase 0${p + 1}</button>`
          }
        `
            : ''
        }
        <div class="control-row">
          ${
            canNext
              ? `<button class="host-btn success" data-action="proceed-next-phase" data-focus-id="proceed-next">Sang Phase 0${p + 1} ▶</button>`
              : ''
          }
          <button class="host-btn" data-action="go-map" data-focus-id="map-after-phase">Mở World Map</button>
        </div>
      `;
    }

    if (state.status === GAME_STATUS.RESULT) {
      const tied = hasTopTie(state.teams);
      return `
        <p>Đang hiển thị màn hình <strong>Tổng kết & 4 Danh hiệu</strong>.</p>
        ${
          tied && !state.tiebreaker?.resolvedCoChampion
            ? `<button class="host-btn primary" data-action="start-tiebreaker" data-focus-id="start-tb">⚔ Bắt đầu Tie-breaker (Đang hòa hạng nhất)</button>`
            : `<p style="color: #82f7b1;">Đã hoàn tất xếp hạng cuối cùng.</p>`
        }
      `;
    }

    if (!isQuestionPhase) {
      return `
        <p>Đang ở màn hình <strong>${state.status}</strong>. Chọn Phase đã mở khóa để bắt đầu:</p>
        <div class="control-row">
          ${[1, 2, 3, 4, 5]
            .map(
              (p) =>
                `<button class="host-btn ${p === state.unlockedPhase ? 'primary' : ''}" data-action="start-phase" data-phase-id="${p}" data-focus-id="start-p-${p}" ${p > state.unlockedPhase ? 'disabled' : ''}>${p > state.unlockedPhase ? '🔒 ' : ''}Phase 0${p}</button>`
            )
            .join('')}
        </div>
      `;
    }

    const locked = state.round.lockedSubmissions;
    const defaultQSec = state.round.presentingTeamId
      ? resolvePresentationDuration(question, state.settings)
      : resolveQuestionDuration(question, state.settings);

    return `
      ${this.renderTimerControlsBar(state, sec, locked, defaultQSec)}

      <div class="control-row">
        <button class="host-btn success" data-action="lock-grade" data-focus-id="lock-grade" ${locked ? 'disabled' : ''}>✔ Khóa giờ & Công bố đáp án</button>
        <button class="host-btn primary" data-action="next-question" data-focus-id="next-q" ${locked ? '' : 'disabled'}>➡ ${question.orderInPhase === 5 ? `Tổng kết Phase 0${question.phase}` : 'Câu tiếp theo'}</button>
      </div>

      ${
        question.type === QUESTION_TYPES.FILL_BLANK
          ? `
        <div class="control-row">
          <button class="host-btn" data-action="toggle-fill-choices" data-focus-id="toggle-fill" ${state.round.lockedSubmissions ? 'disabled' : ''}>
            ${state.round.showFillBlankChoices ? 'Ẩn 4 gợi ý trắc nghiệm trên màn chiếu' : 'Hiện 4 gợi ý trắc nghiệm cho lớp'}
          </button>
        </div>
      `
          : ''
      }

      <div class="control-row" style="justify-content: space-between; margin-top: 4px;">
        <strong>${question.id} (${escapeHtml(question.typeLabel)} • +${question.basePoints}đ${question.loseLifeOnWrong ? ' • Sai mất 1 ❤️' : ''})</strong>
        <button class="host-btn" data-action="toggle-mc-secret" data-focus-id="toggle-secret">${this.revealSecretToMc ? 'Ẩn đáp án MC' : 'Hiện đáp án MC'}</button>
      </div>
      <div style="font-size: 14px; font-weight: 600;">${escapeHtml(question.prompt)}</div>

      <div class="mc-answer-box ${this.revealSecretToMc ? '' : 'blurred'}">
        <div><strong>Đáp án chuẩn:</strong> ${escapeHtml(question.correctLabel)}</div>
        ${
          question.samplePoints
            ? `<div><strong>Gợi ý thực tế:</strong> ${escapeHtml(question.samplePoints)}</div>`
            : ''
        }
        <div><strong>Manh mối (Scroll):</strong> ${escapeHtml(question.knowledgeScroll?.clue || 'Không có')}</div>
        <div><strong>Giải thích:</strong> ${escapeHtml(question.explanation)}</div>
        ${
          Array.isArray(question.rubricCriteria)
            ? `
          <div style="margin-top:6px; border-top:1px solid #352f59; padding-top:6px;">
            <strong>Tiêu chí Rubric:</strong>
            <ul style="margin:4px 0 0; padding-left:18px;">
              ${question.rubricCriteria.map((c) => `<li><strong>${escapeHtml(c.label)} (+${c.points}đ):</strong> ${escapeHtml(c.desc)}</li>`).join('')}
            </ul>
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  renderTeamRow(state, team, question, isQuestionPhase, isTiebreaker) {
    if (isTiebreaker && question) {
      const isTied = (state.tiebreaker?.tiedTeamIds || []).includes(team.id);
      const tbLocked = state.tiebreaker.lockedSubmissions;
      const choice = state.tiebreaker.teamInputs?.[team.id];
      const outcome = state.tiebreaker.lastOutcomes?.[team.id];

      return `
        <div class="team-grade-row" style="border-left-color: ${escapeHtml(team.color)}; opacity: ${isTied ? 1 : 0.45};">
          <div class="team-grade-head">
            <strong>${isTied ? '⚔ ' : ''}${escapeHtml(team.name)} — ${team.score} đ</strong>
            ${
              outcome
                ? `<span style="font-size:12px; color:${outcome.awardedPoints > 0 ? '#82f7b1' : '#ff9e9e'};">${outcome.awardedPoints > 0 ? `+${outcome.awardedPoints}đ` : '0đ'}</span>`
                : ''
            }
          </div>
          ${
            isTied
              ? `
            <div class="choice-btn-group">
              ${
                question.options && question.options.length > 0
                  ? ['A', 'B', 'C', 'D']
                      .map(
                        (lbl, idx) =>
                          `<button class="host-btn ${Number(choice) === idx ? 'selected' : ''}" data-action="pick-tb-choice" data-team-id="${team.id}" data-choice="${idx}" data-focus-id="tb-${team.id}-${idx}" ${tbLocked ? 'disabled' : ''}>${lbl}</button>`
                      )
                      .join('')
                  : `
                    <button class="host-btn ${choice === 'correct' ? 'selected' : ''}" data-action="pick-tb-choice" data-team-id="${team.id}" data-choice="correct" data-focus-id="tb-${team.id}-correct" ${tbLocked ? 'disabled' : ''}>Đúng (+100)</button>
                    <button class="host-btn ${choice === 'wrong' ? 'selected' : ''}" data-action="pick-tb-choice" data-team-id="${team.id}" data-choice="wrong" data-focus-id="tb-${team.id}-wrong" ${tbLocked ? 'disabled' : ''}>Sai (0)</button>
                  `
              }
            </div>
          `
              : `<span style="font-size:12px; color: var(--muted-text);">Không tham gia Tie-breaker</span>`
          }
        </div>
      `;
    }

    const input = state.round.teamInputs[team.id] || {};
    const activeItems = state.round.activeItemsByTeam[team.id] || [];
    const outcome = state.round.lastOutcomes?.[team.id];
    const locked = state.round.lockedSubmissions;
    const isQ25 = Boolean(question?.presentationTimeLimit);
    const isPresenting = state.round.presentingTeamId === team.id;
    const hasPresented = (state.round.presentedTeamIds || []).includes(team.id);

    return `
      <div class="team-grade-row" style="border-left-color: ${escapeHtml(team.color)};">
        <div class="team-grade-head">
          <strong>${escapeHtml(team.name)} — ${team.score} đ (${'❤️'.repeat(team.lives)}${'🖤'.repeat(Math.max(0, team.maxLives - team.lives))})</strong>
          ${
            outcome
              ? `<span style="font-size:12px; color: ${outcome.awardedPoints > 0 ? '#82f7b1' : '#ff9e9e'};">
                  ${outcome.alreadyAwarded ? 'Đã cộng trước đó (0đ)' : outcome.awardedPoints > 0 ? `+${outcome.awardedPoints}đ` : '0đ'}${outcome.lostLife ? ' (-1 ❤️)' : ''}${outcome.shieldBlocked ? ' (🛡️ Đã đỡ!)' : ''}
                </span>`
              : ''
          }
        </div>

        ${
          isQuestionPhase && question
            ? `
          <div class="team-grade-controls">
            <div class="choice-btn-group">
              ${this.renderChoiceButtons(question, team.id, input, locked, state)}
            </div>
            ${
              question.scoringMode === 'rubric'
                ? ''
                : `
              <label class="fast-checkbox">
                <input type="checkbox" data-action="toggle-fast" data-team-id="${team.id}" data-focus-id="fast-${team.id}" ${input.isFast5s ? 'checked' : ''} ${locked ? 'disabled' : ''} />
                ≤5s (+50)
              </label>
            `
            }
          </div>
          ${
            isQ25
              ? (() => {
                  const presSec = resolvePresentationDuration(question, state.settings);
                  return `
            <div class="control-row">
              <button class="host-btn ${isPresenting ? 'selected' : ''}" data-action="start-presentation" data-team-id="${team.id}" data-focus-id="present-${team.id}" ${locked ? 'disabled' : ''}>
                🎤 ${isPresenting ? `Đang trình bày ${presSec}s…` : hasPresented ? `Chạy lại ${presSec}s (✓ Đã nói)` : `Bật lượt nói ${presSec}s`}
              </button>
            </div>
          `;
                })()
              : ''
          }
          <div class="item-btn-group">
            ${Object.values(ITEM_KEYS)
              .map((itemKey) => {
                const def = ITEM_DEFINITIONS[itemKey];
                const available = Boolean(team.items[itemKey]);
                const activeHere = activeItems.includes(itemKey);
                return `
                  <button
                    class="host-btn ${activeHere ? 'selected' : ''}"
                    data-action="use-item"
                    data-team-id="${team.id}"
                    data-item-key="${itemKey}"
                    data-focus-id="item-${team.id}-${itemKey}"
                    ${!available || activeHere || locked ? 'disabled' : ''}
                    title="${escapeHtml(def.description)}"
                  >${def.iconText} ${def.shortLabel}${activeHere ? ' ✓' : available ? '' : ' (hết)'}</button>
                `;
              })
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    `;
  }

  renderTimerSettingsCard(state) {
    const activeDefault = state.settings?.defaultCountdownSeconds ?? null;
    const presetButtons = [
      `<button class="host-btn ${this.draftDefaultCountdown === '' ? 'selected' : ''}" data-action="preset-default-countdown" data-seconds="" data-focus-id="preset-default-auto">Theo từng câu</button>`,
      ...COUNTDOWN_PRESETS.map(
        (s) =>
          `<button class="host-btn ${Number(this.draftDefaultCountdown) === s ? 'selected' : ''}" data-action="preset-default-countdown" data-seconds="${s}" data-focus-id="preset-default-${s}">${s}s</button>`
      )
    ].join('');

    return `
      <div class="host-card">
        <h2>⏱ Cấu hình thời gian đếm ngược (${MIN_COUNTDOWN_SECONDS}–${MAX_COUNTDOWN_SECONDS} giây)</h2>
        <div class="timer-settings-grid">
          <div class="timer-setting-field">
            <label>Mặc định cho mọi câu hỏi (hiện tại: <strong>${activeDefault ? `${activeDefault}s` : 'Theo từng câu (15–35s)'}</strong>):</label>
            <div class="timer-preset-row">${presetButtons}</div>
            <input
              type="number"
              min="${MIN_COUNTDOWN_SECONDS}"
              max="${MAX_COUNTDOWN_SECONDS}"
              step="1"
              placeholder="Để trống = theo từng câu"
              data-timer-setting="default"
              data-focus-id="setting-default-countdown"
              value="${escapeHtml(this.draftDefaultCountdown)}"
            />
          </div>
          <div class="timer-setting-field">
            <label>Thời gian lượt nói riêng Q25 (mặc định 30s):</label>
            <input
              type="number"
              min="${MIN_COUNTDOWN_SECONDS}"
              max="${MAX_COUNTDOWN_SECONDS}"
              step="1"
              placeholder="Mặc định 30s"
              data-timer-setting="presentation"
              data-focus-id="setting-pres-countdown"
              value="${escapeHtml(this.draftPresentationCountdown)}"
            />
          </div>
        </div>
        <div class="control-row">
          <button class="host-btn success" data-action="save-timer-settings" data-focus-id="save-timer-settings">💾 Lưu cài đặt thời gian</button>
          <button class="host-btn warning" data-action="reset-timer-settings" data-focus-id="reset-timer-settings">↺ Khôi phục mặc định</button>
          <button class="host-btn" data-action="cancel-timer-settings" data-focus-id="cancel-timer-settings">Đóng</button>
        </div>
      </div>
    `;
  }

  renderTimerControlsBar(state, sec, locked, defaultSec) {
    const draftVal = this.draftTimerSeconds ?? String(state.timer?.duration || defaultSec);
    return `
      <div class="control-row">
        <span class="host-timer-readout" data-host-timer>${sec}s</span>
        ${
          !state.timer.running && !locked
            ? `<button class="host-btn primary" data-action="${state.timer.paused ? 'resume-timer' : 'start-timer'}" data-focus-id="timer-go">${state.timer.paused ? '▶ Tiếp tục' : '▶ Bắt đầu đếm giờ'}</button>`
            : `<button class="host-btn warning" data-action="pause-timer" data-focus-id="timer-pause" ${state.timer.running ? '' : 'disabled'}>⏸ Tạm dừng</button>`
        }
        <button class="host-btn" data-action="adjust-time" data-delta="-5" data-focus-id="timer-sub5" ${locked ? 'disabled' : ''}>-5s</button>
        <button class="host-btn" data-action="adjust-time" data-delta="5" data-focus-id="timer-add5" ${locked ? 'disabled' : ''}>+5s</button>
        <button class="host-btn" data-action="adjust-time" data-delta="10" data-focus-id="timer-add10" ${locked ? 'disabled' : ''}>+10s</button>
      </div>
      <div class="host-timer-editor">
        <span>Chỉnh giây:</span>
        <input
          type="number"
          class="host-timer-input"
          min="${MIN_COUNTDOWN_SECONDS}"
          max="${MAX_COUNTDOWN_SECONDS}"
          step="1"
          data-timer-input
          data-focus-id="timer-custom-input"
          value="${escapeHtml(draftVal)}"
          ${locked ? 'disabled' : ''}
        />
        <button class="host-btn" data-action="set-timer-custom" data-focus-id="timer-apply-custom" ${locked ? 'disabled' : ''}>Áp dụng</button>
        <button class="host-btn" data-action="reset-timer-default" data-default-sec="${defaultSec}" data-focus-id="timer-reset-default" ${locked ? 'disabled' : ''}>Mặc định (${defaultSec}s)</button>
      </div>
    `;
  }

  renderChoiceButtons(question, teamId, input, locked, state) {
    if (question.scoringMode === 'rubric') {
      return RUBRIC_LEVELS.map((lvl) => {
        const selected = input.rubricRatio === lvl.ratio;
        const pts = Math.round(((question.basePoints || 250) * lvl.ratio) / 5) * 5;
        return `<button class="host-btn ${selected ? 'selected' : ''}" data-action="pick-rubric" data-team-id="${teamId}" data-ratio="${lvl.ratio}" data-focus-id="rubric-${teamId}-${lvl.ratio}" ${locked ? 'disabled' : ''}>${lvl.shortLabel} (+${pts})</button>`;
      }).join('');
    }

    if (question.type === QUESTION_TYPES.MATCHING) {
      return `
        <button class="host-btn ${input.choice === 'correct' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="correct" data-focus-id="pick-${teamId}-correct" ${locked ? 'disabled' : ''}>Ghép đúng toàn bộ (+200)</button>
        <button class="host-btn ${input.choice === 'wrong' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="wrong" data-focus-id="pick-${teamId}-wrong" ${locked ? 'disabled' : ''}>Sai / Thiếu</button>
      `;
    }

    if (question.type === QUESTION_TYPES.ARRANGE_ORDER) {
      return `
        <button class="host-btn ${input.choice === 'correct' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="correct" data-focus-id="pick-${teamId}-correct" ${locked ? 'disabled' : ''}>Sắp xếp đúng (+200)</button>
        <button class="host-btn ${input.choice === 'wrong' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="wrong" data-focus-id="pick-${teamId}-wrong" ${locked ? 'disabled' : ''}>Sai / Nhầm thứ tự</button>
      `;
    }

    if (question.type === QUESTION_TYPES.FILL_BLANK && !state.round.showFillBlankChoices) {
      const fillAnswer = question.options?.[question.correctAnswer];
      const correctBtnLabel = fillAnswer ? `Đúng ("${escapeHtml(fillAnswer)}")` : 'Đúng';
      return `
        <button class="host-btn ${input.choice === 'correct' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="correct" data-focus-id="pick-${teamId}-correct" ${locked ? 'disabled' : ''}>${correctBtnLabel}</button>
        <button class="host-btn ${input.choice === 'wrong' ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="wrong" data-focus-id="pick-${teamId}-wrong" ${locked ? 'disabled' : ''}>Sai</button>
      `;
    }

    const letters = question.type === QUESTION_TYPES.TRUE_FALSE ? ['Đúng', 'Sai'] : ['A', 'B', 'C', 'D'];
    return letters
      .map((label, idx) => {
        const selected = Number(input.choice) === idx;
        return `<button class="host-btn ${selected ? 'selected' : ''}" data-action="pick-choice" data-team-id="${teamId}" data-choice="${idx}" data-focus-id="pick-${teamId}-${idx}" ${locked ? 'disabled' : ''}>${label}</button>`;
      })
      .join('');
  }

  bindEvents(state) {
    this.container.querySelectorAll('[data-rename-id]').forEach((input) => {
      input.addEventListener('input', () => {
        const teamId = input.getAttribute('data-rename-id');
        this.draftTeamNames[teamId] = input.value;
      });
    });

    const timerInput = this.container.querySelector('[data-timer-input]');
    if (timerInput) {
      timerInput.addEventListener('input', () => {
        this.draftTimerSeconds = timerInput.value;
      });
      timerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const sec = sanitizeCountdownSeconds(timerInput.value, null);
          if (sec !== null) {
            this.draftTimerSeconds = String(sec);
            gameStore.setTimerDuration(sec);
          }
        }
      });
    }

    this.container.querySelectorAll('[data-timer-setting]').forEach((input) => {
      input.addEventListener('input', () => {
        const kind = input.getAttribute('data-timer-setting');
        if (kind === 'default') {
          this.draftDefaultCountdown = input.value;
        } else if (kind === 'presentation') {
          this.draftPresentationCountdown = input.value;
        }
      });
    });

    this.container.querySelectorAll('[data-action]').forEach((el) => {
      const action = el.getAttribute('data-action');
      if (action === 'toggle-fast') {
        el.addEventListener('change', () => {
          const teamId = el.getAttribute('data-team-id');
          gameStore.setTeamInput(teamId, { isFast5s: el.checked });
        });
        return;
      }

      el.addEventListener('click', () => {
        switch (action) {
          case 'open-game-tab':
            window.open('/game', 'hcm202-game-window');
            break;
          case 'close-drawer':
            this.onCloseDrawer?.();
            break;
          case 'go-setup':
            gameStore.openSetup();
            break;
          case 'go-map':
            gameStore.openWorldMap();
            break;
          case 'start-phase': {
            const phaseId = Number(el.getAttribute('data-phase-id'));
            gameStore.startPhase(phaseId);
            break;
          }
          case 'proceed-next-phase':
            gameStore.proceedToNextPhase();
            break;
          case 'ask-override-phase':
            this.confirmingOverridePhase = Number(el.getAttribute('data-phase-id'));
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'cancel-override-phase':
            this.confirmingOverridePhase = null;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'confirm-override-phase': {
            const pid = Number(el.getAttribute('data-phase-id'));
            this.confirmingOverridePhase = null;
            gameStore.overrideUnlockPhase(pid);
            break;
          }
          case 'start-timer':
            gameStore.startTimer();
            break;
          case 'pause-timer':
            gameStore.pauseTimer();
            break;
          case 'resume-timer':
            gameStore.resumeTimer();
            break;
          case 'add-10s':
            gameStore.addTime(10);
            break;
          case 'adjust-time': {
            const delta = Number(el.getAttribute('data-delta'));
            gameStore.addTime(delta);
            break;
          }
          case 'set-timer-custom': {
            const input = this.container.querySelector('[data-timer-input]');
            const sec = sanitizeCountdownSeconds(input ? input.value : this.draftTimerSeconds, null);
            if (sec !== null) {
              this.draftTimerSeconds = String(sec);
              gameStore.setTimerDuration(sec);
            }
            break;
          }
          case 'reset-timer-default': {
            const defSec = sanitizeCountdownSeconds(el.getAttribute('data-default-sec'), null);
            if (defSec !== null) {
              this.draftTimerSeconds = String(defSec);
              gameStore.setTimerDuration(defSec);
            }
            break;
          }
          case 'toggle-timer-settings':
            this.editingTimerSettings = !this.editingTimerSettings;
            if (this.editingTimerSettings) {
              this.draftDefaultCountdown = state.settings?.defaultCountdownSeconds
                ? String(state.settings.defaultCountdownSeconds)
                : '';
              this.draftPresentationCountdown = state.settings?.presentationCountdownSeconds
                ? String(state.settings.presentationCountdownSeconds)
                : '';
            }
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'cancel-timer-settings':
            this.editingTimerSettings = false;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'preset-default-countdown':
            this.draftDefaultCountdown = el.getAttribute('data-seconds') || '';
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'save-timer-settings': {
            const defVal = sanitizeCountdownSeconds(this.draftDefaultCountdown, null);
            const presVal = sanitizeCountdownSeconds(this.draftPresentationCountdown, null);
            this.editingTimerSettings = false;
            gameStore.updateSettings({
              defaultCountdownSeconds: defVal,
              presentationCountdownSeconds: presVal
            });
            const latest = gameStore.getState();
            this.draftTimerSeconds = String(latest.timer?.duration || 25);
            break;
          }
          case 'reset-timer-settings': {
            this.draftDefaultCountdown = '';
            this.draftPresentationCountdown = '';
            this.editingTimerSettings = false;
            gameStore.updateSettings({
              defaultCountdownSeconds: null,
              presentationCountdownSeconds: null
            });
            const latest = gameStore.getState();
            this.draftTimerSeconds = String(latest.timer?.duration || 25);
            break;
          }
          case 'start-presentation': {
            const teamId = el.getAttribute('data-team-id');
            gameStore.startTeamPresentation(teamId);
            break;
          }
          case 'lock-grade':
            gameStore.lockAndGrade();
            break;
          case 'next-question':
            gameStore.nextQuestion();
            break;
          case 'toggle-fill-choices':
            gameStore.toggleFillBlankChoices();
            break;
          case 'start-tiebreaker':
            gameStore.startTiebreaker();
            break;
          case 'pick-tb-choice': {
            const teamId = el.getAttribute('data-team-id');
            const raw = el.getAttribute('data-choice');
            const choice = raw === 'correct' || raw === 'wrong' ? raw : Number(raw);
            gameStore.setTiebreakerInput(teamId, choice);
            break;
          }
          case 'lock-grade-tb':
            gameStore.lockAndGradeTiebreaker();
            break;
          case 'next-tb':
            gameStore.nextTiebreakerStep();
            break;
          case 'end-game':
            gameStore.endGame();
            break;
          case 'ask-reset':
            this.confirmingReset = true;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'cancel-reset':
            this.confirmingReset = false;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'confirm-reset':
            this.confirmingReset = false;
            this.confirmingOverridePhase = null;
            this.editingTeamNames = false;
            this.draftTeamNames = {};
            gameStore.resetGame();
            break;
          case 'toggle-rename-teams':
            this.editingTeamNames = !this.editingTeamNames;
            if (this.editingTeamNames) {
              this.draftTeamNames = {};
              state.teams.forEach((t) => {
                this.draftTeamNames[t.id] = t.name;
              });
            }
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'cancel-rename-teams':
            this.editingTeamNames = false;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'save-rename-teams': {
            const updates = state.teams.map((t) => ({
              id: t.id,
              name: (this.draftTeamNames[t.id] ?? t.name).trim() || t.name,
              color: t.color
            }));
            this.editingTeamNames = false;
            gameStore.renameTeams(updates);
            break;
          }
          case 'toggle-mc-secret':
            this.revealSecretToMc = !this.revealSecretToMc;
            this.renderIfNeeded(gameStore.getState(), true);
            break;
          case 'pick-choice': {
            const teamId = el.getAttribute('data-team-id');
            const raw = el.getAttribute('data-choice');
            const choice = raw === 'correct' || raw === 'wrong' ? raw : Number(raw);
            gameStore.setTeamInput(teamId, { choice });
            break;
          }
          case 'pick-rubric': {
            const teamId = el.getAttribute('data-team-id');
            const ratio = Number(el.getAttribute('data-ratio'));
            gameStore.setTeamInput(teamId, { rubricRatio: ratio });
            break;
          }
          case 'use-item': {
            const teamId = el.getAttribute('data-team-id');
            const itemKey = el.getAttribute('data-item-key');
            gameStore.useItem(teamId, itemKey);
            break;
          }
          case 'quick-start-teams':
            gameStore.quickStartDefaultTeams();
            break;
          case 'dev-jump-q': {
            const idx = Number(el.getAttribute('data-q-index'));
            if (gameStore.getState().teams.length < 3) {
              gameStore.quickStartDefaultTeams();
            }
            gameStore.loadQuestion(idx);
            break;
          }
          case 'dev-force-timeup':
            gameStore.timeUp();
            break;
          default:
            break;
        }
      });
    });
  }
}
