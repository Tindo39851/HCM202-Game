import { audioEngine } from '../audio/AudioEngine.js';
import { getAssetUrlIfReady } from '../config/assetManifest.js';
import { GAME_STATUS } from '../config/constants.js';
import { PHASES } from '../data/phases.js';
import { gameStore, getRemainingSeconds } from '../state/GameStore.js';
import { evaluatePhaseCompletion } from '../systems/PhaseManager.js';
import { getQuestionsByPhase } from '../systems/QuestionManager.js';
import { computeAwards, getTopTiedTeams, hasTopTie, rankTeams } from '../systems/ScoreManager.js';
import { escapeHtml } from '../utils/html.js';
import { renderMainMenu } from './MainMenuUI.js';
import { renderQuestionView, renderTiebreakerView } from './QuestionOverlay.js';
import { renderSetupModal } from './SetupTeamsModal.js';
import { renderHeartsStrip } from './hudIcons.js';

/**
 * Điều phối toàn bộ DOM Overlay 16:9 theo trạng thái của GameStore.
 */
export class OverlayManager {
  constructor(overlayRoot, { hostDrawer }) {
    this.root = overlayRoot;
    this.hostDrawer = hostDrawer;
    this.activeModal = null;
    this.confirmResetInMenu = false;
    this.lastRenderKey = '';
    this.lastTickSecond = null;

    this.unsubscribe = gameStore.subscribe((state) => {
      const renderKey = `${state.revision}:${state.status}:${this.activeModal || ''}:${this.confirmResetInMenu}`;
      if (renderKey !== this.lastRenderKey) {
        this.lastRenderKey = renderKey;
        this.render(state);
      }
    });

    this.timerInterval = setInterval(() => {
      const state = gameStore.getState();
      const timerEl = this.root.querySelector('[data-game-timer]');
      if (!timerEl) {
        this.lastTickSecond = null;
        return;
      }
      const sec = getRemainingSeconds(state);
      timerEl.textContent = `${sec}s`;
      if (sec <= 5 && state.timer.running) {
        timerEl.classList.add('urgent');
      } else {
        timerEl.classList.remove('urgent');
      }
      if (state.timer.running && sec > 0 && sec <= 5 && sec !== this.lastTickSecond) {
        this.lastTickSecond = sec;
        audioEngine.playSfx('timer-tick');
      } else if (!state.timer.running || sec > 5 || sec <= 0) {
        this.lastTickSecond = null;
      }
      if (state.timer.running && sec <= 0) {
        gameStore.checkTimerExpiry();
      }
    }, 200);
  }

  destroy() {
    this.unsubscribe?.();
    clearInterval(this.timerInterval);
  }

  render(state) {
    switch (state.status) {
      case GAME_STATUS.MENU:
        renderMainMenu(this.root, state, {
          activeModal: this.activeModal,
          confirmReset: this.confirmResetInMenu,
          setConfirmReset: (val) => {
            this.confirmResetInMenu = Boolean(val);
            this.lastRenderKey = '';
            this.render(gameStore.getState());
          },
          setModal: (modal) => {
            this.activeModal = modal;
            this.confirmResetInMenu = false;
            this.lastRenderKey = '';
            this.render(gameStore.getState());
          },
          onOpenHostDrawer: () => this.hostDrawer.open()
        });
        break;

      case GAME_STATUS.SETUP:
        this.activeModal = null;
        this.confirmResetInMenu = false;
        renderSetupModal(this.root, state);
        break;

      case GAME_STATUS.WORLD_MAP:
        this.renderWorldMap(state);
        break;

      case GAME_STATUS.QUESTION:
      case GAME_STATUS.QUESTION_REVIEW:
        renderQuestionView(this.root, state);
        break;

      case GAME_STATUS.TIE_BREAKER:
        renderTiebreakerView(this.root, state);
        break;

      case GAME_STATUS.PHASE_COMPLETE:
      case GAME_STATUS.RESULT:
        this.renderSummary(state);
        break;

      default:
        renderMainMenu(this.root, state, {
          activeModal: this.activeModal,
          confirmReset: false,
          setConfirmReset: () => {},
          setModal: () => {},
          onOpenHostDrawer: () => this.hostDrawer.open()
        });
        break;
    }
  }

  renderWorldMap(state) {
    this.root.innerHTML = `
      <div class="worldmap-screen">
        <div class="rpg-panel worldmap-header">
          <div>
            <strong class="pixel-font" style="color: var(--gold-bright); font-size: 22px;">🗺 WORLD MAP — HÀNH TRÌNH 5 KHU VỰC</strong>
            <div style="font-size: 13px; color: var(--muted-text);">Hoàn thành thử thách từng khu vực để mở khóa vùng đất tiếp theo (${state.unlockedPhase}/5 đã mở)</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="rpg-btn secondary" data-map="mute">${state.settings?.muted ? '🔇 Tắt tiếng' : '🔊 Âm thanh'}</button>
            <button class="rpg-btn secondary" data-map="menu">Menu</button>
            <button class="rpg-btn secondary" data-map="setup">Đổi tên đội</button>
            <button class="rpg-btn secondary" data-map="drawer">Host (H)</button>
          </div>
        </div>

        <div class="worldmap-nodes">
          ${PHASES.map((phase) => {
            const isUnlocked = phase.id <= state.unlockedPhase;
            const evalResult = evaluatePhaseCompletion(
              phase.id,
              state.phaseProgress,
              state.phaseOverrides
            );
            const isDone = evalResult.isNaturallyCompleted || evalResult.overridden;
            const nodeCls = isDone ? 'completed' : isUnlocked ? 'unlocked' : 'locked';
            const lockIconUrl = getAssetUrlIfReady('icn-map-lock');

            return `
              <div class="rpg-panel phase-node-card ${nodeCls}">
                <div>
                  <div class="phase-node-code">${escapeHtml(phase.code)}</div>
                  <h3 class="phase-node-title">${escapeHtml(phase.title)}</h3>
                  <div class="phase-node-sub">${escapeHtml(phase.subtitle)}</div>
                </div>
                <div class="phase-node-goal">${escapeHtml(phase.goal)}</div>
                <div class="phase-progress-badge">
                  ${escapeHtml(evalResult.progressLabel)}
                  ${evalResult.overridden ? ' • ⚡ Override' : ''}
                </div>
                ${
                  isUnlocked
                    ? `<button class="rpg-btn ${isDone ? 'emerald' : ''}" data-start-phase="${phase.id}">
                        ${isDone ? `Chơi lại Phase 0${phase.id}` : `Vào Phase 0${phase.id} ▶`}
                      </button>`
                    : `<span style="font-size: 12px; color: var(--muted-text); display: inline-flex; align-items: center; justify-content: center; gap: 4px;">
                        ${lockIconUrl ? `<img class="pixel-hud-icon" src="${lockIconUrl}" alt="Locked" />` : '🔒'} Hoàn thành Phase 0${phase.id - 1} để mở
                      </span>`
                }
              </div>
            `;
          }).join('')}
        </div>

        <div class="rpg-panel" style="padding: 10px 16px; display: flex; gap: 16px; flex-wrap: wrap; justify-content: center;">
          ${state.teams
            .map(
              (t) =>
                `<span><strong style="color:${escapeHtml(t.color)};">● ${escapeHtml(t.name)}</strong>: ${t.score}đ (${renderHeartsStrip(t.lives, t.maxLives)})</span>`
            )
            .join('')}
        </div>
      </div>
    `;

    this.root.querySelector('[data-map="mute"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextMuted = !gameStore.getState().settings?.muted;
      audioEngine.unlock();
      audioEngine.applySettings({ muted: nextMuted });
      gameStore.updateSettings({ muted: nextMuted });
    });
    this.root.querySelector('[data-map="menu"]')?.addEventListener('click', () => {
      gameStore.goToMenu();
    });
    this.root.querySelector('[data-map="setup"]')?.addEventListener('click', () => {
      gameStore.openSetup();
    });
    this.root.querySelector('[data-map="drawer"]')?.addEventListener('click', () => {
      this.hostDrawer.open();
    });
    this.root.querySelectorAll('[data-start-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const phaseId = Number(btn.getAttribute('data-start-phase'));
        gameStore.startPhase(phaseId);
      });
    });
  }

  renderSummary(state) {
    const ranked = rankTeams(state.teams);
    const isPhaseComplete = state.status === GAME_STATUS.PHASE_COMPLETE;

    if (isPhaseComplete) {
      this.renderPhaseCompleteScreen(state, ranked);
      return;
    }

    this.renderFinalResultScreen(state, ranked);
  }

  renderPhaseCompleteScreen(state, ranked) {
    const phaseId = state.currentPhase;
    const phaseMeta = PHASES.find((p) => p.id === phaseId) || PHASES[0];
    const evaluation = evaluatePhaseCompletion(
      phaseId,
      state.phaseProgress,
      state.phaseOverrides
    );
    const phaseQuestions = getQuestionsByPhase(phaseId);
    const lastQuestion = phaseQuestions[phaseQuestions.length - 1];
    const lastGlobalIdx = lastQuestion ? (phaseId - 1) * 5 + (lastQuestion.orderInPhase - 1) : 0;

    this.root.innerHTML = `
      <div class="summary-screen">
        <div class="rpg-panel summary-card">
          <div style="text-align: center;">
            <div class="menu-badge">KẾT THÚC ${escapeHtml(phaseMeta.code)} • ${escapeHtml(phaseMeta.title)}</div>
            <h2 class="menu-title" style="font-size: clamp(22px, 2.4vw, 34px);">
              ${
                evaluation.isNaturallyCompleted
                  ? `✨ Đã mở khóa đường sang Phase 0${phaseId + 1}!`
                  : evaluation.overridden
                  ? `⚡ MC đã xác nhận mở khóa sang Phase 0${phaseId + 1}`
                  : `🔒 Chưa đạt đủ điều kiện mở Phase 0${phaseId + 1}`
              }
            </h2>
            <div style="margin-top: 6px; font-size: 14px; color: var(--sky-crystal);">
              ${escapeHtml(evaluation.progressLabel)}
            </div>
          </div>

          ${
            !evaluation.canUnlockNext && evaluation.missingReasons.length > 0
              ? `
            <div class="hint-banner" style="margin-top: 10px;">
              <strong>Còn thiếu:</strong> ${evaluation.missingReasons.map(escapeHtml).join(' ')}
              <div style="font-size: 12px; margin-top: 4px; color: var(--parchment);">
                MC có thể cho lớp làm lại câu còn thiếu hoặc xác nhận bỏ qua điều kiện trên bảng <strong>/host</strong> (hoặc phím <strong>H</strong>).
              </div>
            </div>
          `
              : evaluation.overridden
              ? `
            <div class="hint-banner" style="margin-top: 10px; border-color: var(--ember);">
              ⚡ <strong>Ghi nhận:</strong> Phase 0${phaseId} được mở khóa bằng quyền Host Override.
            </div>
          `
              : ''
          }

          <table class="rank-table compact">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Đội</th>
                <th>Điểm</th>
                <th>Mạng còn</th>
                <th>Câu đúng</th>
              </tr>
            </thead>
            <tbody>
              ${ranked
                .map(
                  (team, idx) => `
                <tr>
                  <td class="pixel-font" style="color: var(--gold-bright);">#${idx + 1}</td>
                  <td><strong style="color: ${escapeHtml(team.color)};">● ${escapeHtml(team.name)}</strong></td>
                  <td class="pixel-font" style="font-size: 18px;">${team.score}</td>
                  <td>${renderHeartsStrip(team.lives, team.maxLives)}</td>
                  <td>${team.correctCount}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap;">
            <button class="rpg-btn secondary" data-sum="map">🗺 World Map</button>
            ${
              !evaluation.isNaturallyCompleted
                ? `<button class="rpg-btn secondary" data-sum="retry-boss" data-q-idx="${lastGlobalIdx}">Thử lại ${escapeHtml(lastQuestion?.id || 'Boss')}</button>`
                : ''
            }
            ${
              evaluation.canUnlockNext && phaseId < 5
                ? `<button class="rpg-btn emerald" data-sum="next-phase">Sang Phase 0${phaseId + 1} ▶</button>`
                : ''
            }
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('[data-sum="map"]')?.addEventListener('click', () => {
      gameStore.openWorldMap();
    });
    this.root.querySelector('[data-sum="retry-boss"]')?.addEventListener('click', (e) => {
      const idx = Number(e.currentTarget.getAttribute('data-q-idx'));
      gameStore.loadQuestion(idx);
    });
    this.root.querySelector('[data-sum="next-phase"]')?.addEventListener('click', () => {
      gameStore.proceedToNextPhase();
    });
  }

  renderFinalResultScreen(state, ranked) {
    const isTied = hasTopTie(state.teams);
    const coChampion = Boolean(state.tiebreaker?.resolvedCoChampion && isTied);
    const leaders = getTopTiedTeams(state.teams);
    const awards = computeAwards(state.teams);
    const bossHp = state.phaseProgress?.[5]?.bossHp ?? 100;
    const trophyUrl = getAssetUrlIfReady('icn-trophy-gold');
    const trophyPrefix = trophyUrl
      ? `<img class="pixel-hud-icon" style="width:28px;height:28px;vertical-align:middle;margin-right:6px;" src="${trophyUrl}" alt="Trophy" />`
      : '🏆 ';

    this.root.innerHTML = `
      <div class="summary-screen">
        <div class="rpg-panel summary-card">
          <div style="text-align: center;">
            <div class="menu-badge">TỔNG KẾT HÀNH TRÌNH • BOSS HP ${bossHp}%</div>
            <h2 class="menu-title" style="font-size: clamp(22px, 2.5vw, 34px);">
              ${
                coChampion
                  ? `${trophyPrefix}ĐỒNG HẠNG NHẤT: ${leaders.map((t) => escapeHtml(t.name)).join(' & ')}`
                  : isTied
                  ? '⚔ ĐANG HÒA ĐIỂM HẠNG NHẤT!'
                  : `${trophyPrefix}VÔ ĐỊCH: ${escapeHtml(ranked[0]?.name || '—')}`
              }
            </h2>
          </div>

          ${
            isTied && !coChampion
              ? `
            <div class="hint-banner" style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span>Đang đồng điểm dẫn đầu (${leaders.map((t) => escapeHtml(t.name)).join(', ')} • ${leaders[0]?.score || 0}đ). Kích hoạt Tie-breaker (TB-1 → TB-3) để phân định!</span>
              <button class="rpg-btn" data-sum="start-tb">⚔ Bắt đầu Tie-breaker</button>
            </div>
          `
              : ''
          }

          <table class="rank-table compact">
            <thead>
              <tr>
                <th>Hạng</th>
                <th>Đội</th>
                <th>Tổng điểm</th>
                <th>Mạng còn</th>
                <th>Câu đúng</th>
                <th>Phase 4–5</th>
              </tr>
            </thead>
            <tbody>
              ${ranked
                .map(
                  (team, idx) => `
                <tr>
                  <td class="pixel-font" style="color: var(--gold-bright);">#${idx + 1}</td>
                  <td><strong style="color: ${escapeHtml(team.color)};">● ${escapeHtml(team.name)}</strong></td>
                  <td class="pixel-font" style="font-size: 18px;">${team.score}</td>
                  <td>${renderHeartsStrip(team.lives, team.maxLives)}</td>
                  <td>${team.correctCount}</td>
                  <td>${team.phase4And5Score || 0}đ</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div class="awards-grid">
            ${awards
              .map(
                (award) => `
              <div class="award-card">
                <div class="award-title">${award.icon} ${escapeHtml(award.title)}</div>
                <div class="award-winner">${award.winners.map((w) => escapeHtml(w.name)).join(' & ')}</div>
                <div class="award-meta">${escapeHtml(award.metricText)}</div>
                <div class="award-criterion">${escapeHtml(award.criterion)}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; margin-top: 10px;">
            <button class="rpg-btn secondary" data-sum="map">🗺 World Map</button>
            <button class="rpg-btn secondary" data-sum="menu">Về Main Menu</button>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('[data-sum="start-tb"]')?.addEventListener('click', () => {
      gameStore.startTiebreaker();
    });
    this.root.querySelector('[data-sum="map"]')?.addEventListener('click', () => {
      gameStore.openWorldMap();
    });
    this.root.querySelector('[data-sum="menu"]')?.addEventListener('click', () => {
      gameStore.goToMenu();
    });
  }
}
