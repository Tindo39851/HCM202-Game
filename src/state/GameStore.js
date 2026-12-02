import {
  DEFAULT_TEAM_COLORS,
  DEFAULT_TEAM_COUNT,
  GAME_STATUS,
  ITEM_KEYS,
  MAX_COUNTDOWN_SECONDS,
  MIN_COUNTDOWN_SECONDS,
  MIN_TEAMS,
  SCHEMA_VERSION,
  TIEBREAKER_POINTS,
  sanitizeCountdownSeconds
} from '../config/constants.js';
import {
  applyQuestionOutcomeToPhaseProgress,
  createInitialPhaseProgress,
  evaluatePhaseCompletion,
  normalizePhaseProgress
} from '../systems/PhaseManager.js';
import {
  getAllQuestions,
  getQuestionByIndex,
  getQuestionsByPhase,
  getTiebreakerByIndex,
  getTiebreakerQuestions,
  isChoiceCorrect
} from '../systems/QuestionManager.js';
import {
  calculateTeamRoundOutcome,
  getTopTiedTeams,
  hasTopTie
} from '../systems/ScoreManager.js';
import {
  canUseItem,
  consumeTeamItem,
  createTeams,
  normalizeTeam,
  renameTeamsList
} from '../systems/TeamManager.js';
import { SyncChannel } from './SyncChannel.js';

const HOST_HEARTBEAT_INTERVAL_MS = 1500;
const HOST_ALIVE_TTL_MS = 4000;
const COMMAND_FALLBACK_TIMEOUT_MS = 700;

function createEmptyRound(question) {
  return {
    questionId: question ? question.id : null,
    revealedAnswer: false,
    lockedSubmissions: false,
    usedHints: false,
    eliminatedOptionIndex: null,
    showFillBlankChoices: false,
    timeUpEmitted: false,
    presentingTeamId: null,
    presentedTeamIds: [],
    activeItemsByTeam: {},
    teamInputs: {},
    lastOutcomes: {}
  };
}

function createInitialTiebreaker() {
  return {
    active: false,
    currentIndex: 0,
    tiedTeamIds: [],
    lockedSubmissions: false,
    revealedAnswer: false,
    teamInputs: {},
    lastOutcomes: {},
    resolvedCoChampion: false
  };
}

function makeSessionId(epoch) {
  return `session-${epoch}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Xác định số giây đếm ngược cho câu hỏi hoặc tie-breaker (ưu tiên cấu hình chung nếu có).
 */
export function resolveQuestionDuration(question, settings) {
  const custom = sanitizeCountdownSeconds(settings?.defaultCountdownSeconds, null);
  return custom ?? (question?.timeLimit || 25);
}

/**
 * Xác định số giây lượt trình bày riêng cho câu Q25 (mặc định 30s).
 */
export function resolvePresentationDuration(question, settings) {
  const custom = sanitizeCountdownSeconds(settings?.presentationCountdownSeconds, null);
  return custom ?? (question?.presentationTimeLimit || 30);
}

function createDefaultState(sessionEpoch = 1, role = 'game', tabId = 'local') {
  const firstQ = getQuestionByIndex(0);
  const initialDuration = resolveQuestionDuration(firstQ, null);
  return {
    schemaVersion: SCHEMA_VERSION,
    sessionEpoch,
    sessionId: makeSessionId(sessionEpoch),
    revision: 0,
    controllerRole: role,
    controllerTabId: tabId,
    lastCommandId: null,
    hasActiveSession: false,
    lastActiveStatus: GAME_STATUS.WORLD_MAP,
    status: GAME_STATUS.MENU,
    currentPhase: 1,
    currentQuestionIndex: 0,
    unlockedPhase: 1,
    phaseProgress: createInitialPhaseProgress(),
    phaseOverrides: {},
    awardedQuestionTeams: {},
    timer: {
      duration: initialDuration,
      remaining: initialDuration,
      running: false,
      paused: false,
      endAt: null
    },
    round: createEmptyRound(firstQ),
    tiebreaker: createInitialTiebreaker(),
    teams: [],
    settings: {
      bgmVolume: 0.4,
      sfxVolume: 0.7,
      muted: false,
      defaultCountdownSeconds: null,
      presentationCountdownSeconds: null
    }
  };
}

function normalizeLoadedState(raw, fallbackRole, fallbackTabId) {
  const base = createDefaultState(raw.sessionEpoch || 1, fallbackRole, fallbackTabId);
  const safeTeams = Array.isArray(raw.teams)
    ? raw.teams.map((t, idx) => normalizeTeam(t, idx))
    : [];
  const inferredActive =
    typeof raw.hasActiveSession === 'boolean'
      ? raw.hasActiveSession
      : safeTeams.length >= MIN_TEAMS &&
        ((raw.revision || 0) > 0 || raw.status !== GAME_STATUS.MENU);

  const fallbackLastStatus =
    raw.status && raw.status !== GAME_STATUS.MENU && raw.status !== GAME_STATUS.SETUP
      ? raw.status
      : GAME_STATUS.WORLD_MAP;

  return {
    ...base,
    ...raw,
    schemaVersion: SCHEMA_VERSION,
    sessionEpoch: raw.sessionEpoch || 1,
    sessionId: raw.sessionId || base.sessionId,
    revision: Number(raw.revision) || 0,
    unlockedPhase: Math.min(5, Math.max(1, Number(raw.unlockedPhase) || 1)),
    hasActiveSession: inferredActive,
    lastActiveStatus: raw.lastActiveStatus || fallbackLastStatus,
    teams: safeTeams,
    phaseProgress: normalizePhaseProgress(raw.phaseProgress),
    phaseOverrides: raw.phaseOverrides || {},
    awardedQuestionTeams: raw.awardedQuestionTeams || {},
    timer: {
      ...base.timer,
      ...(raw.timer || {})
    },
    round: {
      ...base.round,
      ...(raw.round || {}),
      presentedTeamIds: Array.isArray(raw.round?.presentedTeamIds)
        ? raw.round.presentedTeamIds
        : []
    },
    tiebreaker: {
      ...base.tiebreaker,
      ...(raw.tiebreaker || {}),
      tiedTeamIds: Array.isArray(raw.tiebreaker?.tiedTeamIds)
        ? raw.tiebreaker.tiedTeamIds
        : []
    },
    settings: {
      ...base.settings,
      ...(raw.settings || {}),
      defaultCountdownSeconds: sanitizeCountdownSeconds(raw.settings?.defaultCountdownSeconds, null),
      presentationCountdownSeconds: sanitizeCountdownSeconds(
        raw.settings?.presentationCountdownSeconds,
        null
      )
    }
  };
}

/**
 * Quy tắc phân giải xung đột tất định dựa trên sessionEpoch, sessionId, revision và controllerRole.
 * Không dùng timestamp tường (updatedAt).
 */
export function shouldAcceptSnapshot(current, incoming) {
  if (!incoming || incoming.schemaVersion !== SCHEMA_VERSION) return false;
  if (!current) return true;

  const curEpoch = Number(current.sessionEpoch) || 1;
  const inEpoch = Number(incoming.sessionEpoch) || 1;
  if (inEpoch > curEpoch) return true;
  if (inEpoch < curEpoch) return false;

  const curSession = String(current.sessionId || '');
  const inSession = String(incoming.sessionId || '');
  const curRev = Number(current.revision) || 0;
  const inRev = Number(incoming.revision) || 0;

  if (inSession !== curSession) {
    if (incoming.controllerRole === 'host' && current.controllerRole !== 'host') return true;
    if (current.controllerRole === 'host' && incoming.controllerRole !== 'host') return false;
    if (inRev !== curRev) return inRev > curRev;
    return inSession > curSession;
  }

  if (inRev > curRev) return true;
  if (inRev < curRev) return false;

  if (incoming.controllerRole === 'host' && current.controllerRole !== 'host') return true;
  if (current.controllerRole === 'host' && incoming.controllerRole !== 'host') return false;
  return String(incoming.controllerTabId || '') > String(current.controllerTabId || '');
}

/**
 * Tính số giây còn lại dựa trên mốc endAt để đồng hồ đồng bộ chuẩn giữa mọi tab.
 */
export function getRemainingSeconds(state) {
  const timer = state?.timer;
  if (!timer) return 0;
  if (timer.running && timer.endAt) {
    return Math.max(0, Math.ceil((timer.endAt - Date.now()) / 1000));
  }
  return Math.max(0, Number(timer.remaining) || 0);
}

/**
 * Nguồn sự thật duy nhất (Single Source of Truth) cho cả /game và /host.
 * Ưu tiên /host làm authoritative controller; /game tự động fallback nếu /host chưa mở hoặc đã đóng.
 */
export class GameStore {
  constructor({ sync = null, role = 'game' } = {}) {
    this.sync = sync || new SyncChannel();
    this.role = role;
    this.stateListeners = new Set();
    this.uiEventListeners = new Set();
    this.remoteHostTabId = null;
    this.lastHostSeenAt = 0;
    this.commandSeq = 0;
    this.pendingCommandTimers = new Map();
    this.processedCommandIds = new Set();
    this.heartbeatInterval = null;
    this.onBeforeUnload = null;
    this.destroyed = false;

    const saved = this.sync.loadState();
    if (saved && saved.schemaVersion === SCHEMA_VERSION) {
      this.state = normalizeLoadedState(saved, this.role, this.sync.tabId);
    } else {
      this.state = createDefaultState(1, this.role, this.sync.tabId);
    }

    this.unsubscribeSync = this.sync.subscribe((msg) => this.handleSyncMessage(msg));
    this.sync.requestSync();
  }

  setRole(role) {
    if (role !== 'host' && role !== 'game') return;
    this.stopHostHeartbeat();
    this.role = role;

    if (this.role === 'host') {
      this.remoteHostTabId = null;
      this.lastHostSeenAt = 0;
      this.sync.broadcastHeartbeat('host');
      this.heartbeatInterval = setInterval(() => {
        if (!this.destroyed) {
          this.sync.broadcastHeartbeat('host');
        }
      }, HOST_HEARTBEAT_INTERVAL_MS);

      if (typeof window !== 'undefined') {
        this.onBeforeUnload = () => {
          this.sync.broadcastControllerRelease('host');
        };
        window.addEventListener('beforeunload', this.onBeforeUnload);
      }
    }
  }

  stopHostHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (typeof window !== 'undefined' && this.onBeforeUnload) {
      window.removeEventListener('beforeunload', this.onBeforeUnload);
      this.onBeforeUnload = null;
    }
  }

  isRemoteHostAlive() {
    if (this.role === 'host') return false;
    if (!this.remoteHostTabId) return false;
    return Date.now() - this.lastHostSeenAt < HOST_ALIVE_TTL_MS;
  }

  isAuthoritative() {
    return this.role === 'host' || !this.isRemoteHostAlive();
  }

  handleSyncMessage(msg) {
    if (!msg) return;

    if (msg.type === 'CONTROLLER_HEARTBEAT' && msg.role === 'host') {
      if (this.role === 'game') {
        this.remoteHostTabId = msg.sender;
        this.lastHostSeenAt = Date.now();
      }
      return;
    }

    if (msg.type === 'CONTROLLER_RELEASE' && msg.role === 'host') {
      if (msg.sender === this.remoteHostTabId) {
        this.remoteHostTabId = null;
        this.lastHostSeenAt = 0;
      }
      return;
    }

    if (msg.type === 'SYNC_REQUEST') {
      if (this.role === 'host') {
        this.sync.broadcastHeartbeat('host');
      }
      if (this.state.revision > 0 || this.state.hasActiveSession) {
        this.sync.broadcastSnapshot(this.state);
      }
      return;
    }

    if (msg.type === 'HOST_COMMAND' && msg.command) {
      if (this.role !== 'host') return;
      const cmd = msg.command;
      if (cmd.sessionEpoch && cmd.sessionEpoch !== this.state.sessionEpoch) {
        return;
      }
      if (this.processedCommandIds.has(cmd.commandId)) {
        this.sync.broadcastCommandAck(cmd.commandId, this.state);
        return;
      }
      this.recordProcessedCommand(cmd.commandId);
      this.applyAction(cmd.action, cmd.payload, cmd.commandId);
      this.sync.broadcastCommandAck(cmd.commandId, this.state);
      return;
    }

    if (msg.type === 'COMMAND_ACK' && msg.commandId) {
      this.clearPendingCommand(msg.commandId);
      if (msg.state && shouldAcceptSnapshot(this.state, msg.state)) {
        this.acceptIncomingSnapshot(msg.state);
      }
      return;
    }

    if (msg.type === 'STATE_SNAPSHOT' && msg.state) {
      const incoming = msg.state;
      if (
        this.role === 'game' &&
        incoming.controllerRole === 'host' &&
        msg.sender !== 'storage'
      ) {
        this.remoteHostTabId = msg.sender;
        this.lastHostSeenAt = Date.now();
      }
      if (incoming.lastCommandId) {
        this.clearPendingCommand(incoming.lastCommandId);
      }
      if (shouldAcceptSnapshot(this.state, incoming)) {
        this.acceptIncomingSnapshot(incoming);
      }
      return;
    }

    if (msg.type === 'UI_EVENT' && msg.event) {
      this.emitLocalUIEvent(msg.event, msg.data || {});
    }
  }

  recordProcessedCommand(commandId) {
    if (!commandId) return;
    this.processedCommandIds.add(commandId);
    if (this.processedCommandIds.size > 200) {
      const oldest = this.processedCommandIds.values().next().value;
      this.processedCommandIds.delete(oldest);
    }
  }

  clearPendingCommand(commandId) {
    const timer = this.pendingCommandTimers.get(commandId);
    if (timer) {
      clearTimeout(timer);
      this.pendingCommandTimers.delete(commandId);
    }
  }

  acceptIncomingSnapshot(incoming) {
    this.state = normalizeLoadedState(
      incoming,
      incoming.controllerRole || 'game',
      incoming.controllerTabId || ''
    );
    this.sync.saveState(this.state);
    this.notifyState();
  }

  getState() {
    return this.state;
  }

  hasSavedProgress() {
    return Boolean(this.state.hasActiveSession && this.state.teams.length >= MIN_TEAMS);
  }

  subscribe(fn) {
    this.stateListeners.add(fn);
    fn(this.state);
    return () => this.stateListeners.delete(fn);
  }

  subscribeUIEvents(fn) {
    this.uiEventListeners.add(fn);
    return () => this.uiEventListeners.delete(fn);
  }

  notifyState() {
    this.stateListeners.forEach((fn) => fn(this.state));
  }

  emitLocalUIEvent(event, data = {}) {
    this.uiEventListeners.forEach((fn) => fn(event, data));
  }

  emitUIEvent(event, data = {}) {
    this.emitLocalUIEvent(event, data);
    this.sync.broadcastUIEvent(event, data);
  }

  commit(nextState, { broadcast = true, commandId = null } = {}) {
    const nextStatus = nextState.status;
    const nextLastActive =
      nextStatus && nextStatus !== GAME_STATUS.MENU && nextStatus !== GAME_STATUS.SETUP
        ? nextStatus
        : nextState.lastActiveStatus || this.state.lastActiveStatus || GAME_STATUS.WORLD_MAP;

    this.state = {
      ...nextState,
      schemaVersion: SCHEMA_VERSION,
      revision: (this.state.revision || 0) + 1,
      controllerRole: this.role,
      controllerTabId: this.sync.tabId,
      lastCommandId: commandId,
      lastActiveStatus: nextLastActive
    };
    this.sync.saveState(this.state);
    this.notifyState();
    if (broadcast) {
      this.sync.broadcastSnapshot(this.state);
    }
  }

  dispatchAction(action, payload = {}) {
    if (this.isAuthoritative()) {
      this.applyAction(action, payload, null);
      return;
    }

    const commandId = `${this.sync.tabId}-${++this.commandSeq}`;
    const expectedEpoch = this.state.sessionEpoch;
    this.sync.broadcastCommand({
      commandId,
      sessionId: this.state.sessionId,
      sessionEpoch: expectedEpoch,
      action,
      payload
    });

    const fallbackTimer = setTimeout(() => {
      this.pendingCommandTimers.delete(commandId);
      if (this.destroyed) return;
      if (this.state.sessionEpoch !== expectedEpoch) return;
      this.remoteHostTabId = null;
      this.lastHostSeenAt = 0;
      this.applyAction(action, payload, commandId);
    }, COMMAND_FALLBACK_TIMEOUT_MS);

    this.pendingCommandTimers.set(commandId, fallbackTimer);
  }

  applyAction(action, payload = {}, commandId = null) {
    switch (action) {
      case 'GO_TO_MENU':
        this.applyGoToMenu(commandId);
        break;
      case 'OPEN_SETUP':
        this.applyOpenSetup(commandId);
        break;
      case 'SETUP_TEAMS':
        this.applySetupTeams(payload.teamConfigs, commandId);
        break;
      case 'RENAME_TEAMS':
        this.applyRenameTeams(payload.teamUpdates, commandId);
        break;
      case 'CONTINUE_GAME':
        this.applyContinueGame(commandId);
        break;
      case 'OPEN_WORLD_MAP':
        this.applyOpenWorldMap(commandId);
        break;
      case 'START_PHASE':
        this.applyStartPhase(payload.phaseId, commandId, Boolean(payload.force));
        break;
      case 'PROCEED_NEXT_PHASE':
        this.applyProceedToNextPhase(commandId);
        break;
      case 'OVERRIDE_UNLOCK_PHASE':
        this.applyOverrideUnlockPhase(payload.phaseId, commandId);
        break;
      case 'LOAD_QUESTION':
        this.applyLoadQuestion(payload.questionIndex, commandId);
        break;
      case 'START_TIMER':
        this.applyStartTimer(commandId);
        break;
      case 'PAUSE_TIMER':
        this.applyPauseTimer(commandId);
        break;
      case 'RESUME_TIMER':
        this.applyResumeTimer(commandId);
        break;
      case 'ADD_TIME':
        this.applyAddTime(payload.seconds, commandId);
        break;
      case 'SET_TIMER_DURATION':
        this.applySetTimerDuration(payload.seconds, commandId);
        break;
      case 'TIME_UP':
        this.applyTimeUp(commandId);
        break;
      case 'START_TEAM_PRESENTATION':
        this.applyStartTeamPresentation(payload.teamId, commandId);
        break;
      case 'USE_ITEM':
        this.applyUseItem(payload.teamId, payload.itemKey, commandId);
        break;
      case 'SET_TEAM_INPUT':
        this.applySetTeamInput(payload.teamId, payload.partialInput, commandId);
        break;
      case 'TOGGLE_FILL_BLANK_CHOICES':
        this.applyToggleFillBlankChoices(commandId);
        break;
      case 'LOCK_AND_GRADE':
        this.applyLockAndGrade(commandId);
        break;
      case 'NEXT_QUESTION':
        this.applyNextQuestion(commandId);
        break;
      case 'START_TIEBREAKER':
        this.applyStartTiebreaker(commandId);
        break;
      case 'SET_TIEBREAKER_INPUT':
        this.applySetTiebreakerInput(payload.teamId, payload.choice, commandId);
        break;
      case 'LOCK_AND_GRADE_TIEBREAKER':
        this.applyLockAndGradeTiebreaker(commandId);
        break;
      case 'NEXT_TIEBREAKER_STEP':
        this.applyNextTiebreakerStep(commandId);
        break;
      case 'END_GAME':
        this.applyEndGame(commandId);
        break;
      case 'RESET_GAME':
        this.applyResetGame(commandId);
        break;
      case 'UPDATE_SETTINGS':
        this.applyUpdateSettings(payload.partial, commandId);
        break;
      default:
        break;
    }
  }

  // ---- Public Action API ----

  goToMenu() {
    this.dispatchAction('GO_TO_MENU');
  }

  openSetup() {
    this.dispatchAction('OPEN_SETUP');
  }

  setupTeams(teamConfigs) {
    this.dispatchAction('SETUP_TEAMS', { teamConfigs });
  }

  renameTeams(teamUpdates) {
    this.dispatchAction('RENAME_TEAMS', { teamUpdates });
  }

  quickStartDefaultTeams() {
    const configs = Array.from({ length: DEFAULT_TEAM_COUNT }, (_, i) => ({
      name: `Đội ${i + 1}`,
      color: DEFAULT_TEAM_COLORS[i]
    }));
    this.setupTeams(configs);
  }

  continueGame() {
    this.dispatchAction('CONTINUE_GAME');
  }

  openWorldMap() {
    this.dispatchAction('OPEN_WORLD_MAP');
  }

  startPhase(phaseId, { force = false } = {}) {
    this.dispatchAction('START_PHASE', { phaseId, force });
  }

  proceedToNextPhase() {
    this.dispatchAction('PROCEED_NEXT_PHASE');
  }

  overrideUnlockPhase(phaseId) {
    this.dispatchAction('OVERRIDE_UNLOCK_PHASE', { phaseId });
  }

  loadQuestion(questionIndex) {
    this.dispatchAction('LOAD_QUESTION', { questionIndex });
  }

  startTimer() {
    this.dispatchAction('START_TIMER');
  }

  pauseTimer() {
    this.dispatchAction('PAUSE_TIMER');
  }

  resumeTimer() {
    this.dispatchAction('RESUME_TIMER');
  }

  addTime(seconds) {
    this.dispatchAction('ADD_TIME', { seconds });
  }

  setTimerDuration(seconds) {
    this.dispatchAction('SET_TIMER_DURATION', { seconds });
  }

  timeUp() {
    this.dispatchAction('TIME_UP');
  }

  startTeamPresentation(teamId) {
    this.dispatchAction('START_TEAM_PRESENTATION', { teamId });
  }

  /**
   * Chỉ tab đang nắm quyền authoritative mới tự kích hoạt TIME_UP khi hết giờ.
   */
  checkTimerExpiry() {
    if (!this.isAuthoritative()) return false;
    if (!this.state.timer.running || this.state.round.timeUpEmitted) return false;
    if (getRemainingSeconds(this.state) <= 0) {
      this.applyTimeUp(null);
      return true;
    }
    return false;
  }

  useItem(teamId, itemKey) {
    this.dispatchAction('USE_ITEM', { teamId, itemKey });
  }

  setTeamInput(teamId, partialInput) {
    this.dispatchAction('SET_TEAM_INPUT', { teamId, partialInput });
  }

  toggleFillBlankChoices() {
    this.dispatchAction('TOGGLE_FILL_BLANK_CHOICES');
  }

  lockAndGrade() {
    this.dispatchAction('LOCK_AND_GRADE');
  }

  nextQuestion() {
    this.dispatchAction('NEXT_QUESTION');
  }

  startTiebreaker() {
    this.dispatchAction('START_TIEBREAKER');
  }

  setTiebreakerInput(teamId, choice) {
    this.dispatchAction('SET_TIEBREAKER_INPUT', { teamId, choice });
  }

  lockAndGradeTiebreaker() {
    this.dispatchAction('LOCK_AND_GRADE_TIEBREAKER');
  }

  nextTiebreakerStep() {
    this.dispatchAction('NEXT_TIEBREAKER_STEP');
  }

  endGame() {
    this.dispatchAction('END_GAME');
  }

  resetGame() {
    this.dispatchAction('RESET_GAME');
  }

  updateSettings(partial) {
    this.dispatchAction('UPDATE_SETTINGS', { partial });
  }

  // ---- Internal Action Implementations ----

  applyGoToMenu(commandId) {
    const remaining = getRemainingSeconds(this.state);
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.MENU,
        timer: this.state.timer.running
          ? { ...this.state.timer, remaining, running: false, paused: true, endAt: null }
          : this.state.timer
      },
      { commandId }
    );
  }

  applyOpenSetup(commandId) {
    const existingTeams =
      this.state.teams.length >= MIN_TEAMS
        ? this.state.teams
        : createTeams(
            Array.from({ length: DEFAULT_TEAM_COUNT }, (_, idx) => ({
              name: `Đội ${idx + 1}`,
              color: DEFAULT_TEAM_COLORS[idx]
            }))
          );
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.SETUP,
        teams: existingTeams
      },
      { commandId }
    );
  }

  applySetupTeams(teamConfigs, commandId) {
    const teams = createTeams(teamConfigs);
    const firstQ = getQuestionByIndex(0);
    const initialDuration = resolveQuestionDuration(firstQ, this.state.settings);
    const nextEpoch = (Number(this.state.sessionEpoch) || 1) + 1;
    const fresh = createDefaultState(nextEpoch, this.role, this.sync.tabId);

    this.commit(
      {
        ...fresh,
        settings: this.state.settings,
        teams,
        hasActiveSession: true,
        status: GAME_STATUS.WORLD_MAP,
        lastActiveStatus: GAME_STATUS.WORLD_MAP,
        currentPhase: 1,
        currentQuestionIndex: 0,
        unlockedPhase: 1,
        timer: {
          duration: initialDuration,
          remaining: initialDuration,
          running: false,
          paused: false,
          endAt: null
        },
        round: createEmptyRound(firstQ)
      },
      { commandId }
    );
    this.emitUIEvent('GAME_STARTED', { teamCount: teams.length });
  }

  applyRenameTeams(teamUpdates, commandId) {
    if (!this.hasSavedProgress()) return;
    const renamed = renameTeamsList(this.state.teams, teamUpdates);
    const nextStatus =
      this.state.status === GAME_STATUS.SETUP
        ? this.state.lastActiveStatus || GAME_STATUS.WORLD_MAP
        : this.state.status;
    this.commit(
      {
        ...this.state,
        status: nextStatus,
        teams: renamed
      },
      { commandId }
    );
  }

  applyContinueGame(commandId) {
    if (!this.hasSavedProgress()) {
      this.applyOpenSetup(commandId);
      return;
    }
    const targetStatus =
      this.state.lastActiveStatus &&
      this.state.lastActiveStatus !== GAME_STATUS.MENU &&
      this.state.lastActiveStatus !== GAME_STATUS.SETUP
        ? this.state.lastActiveStatus
        : GAME_STATUS.WORLD_MAP;

    this.commit(
      {
        ...this.state,
        status: targetStatus
      },
      { commandId }
    );
  }

  applyOpenWorldMap(commandId) {
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.WORLD_MAP,
        timer: { ...this.state.timer, running: false, paused: false, endAt: null }
      },
      { commandId }
    );
  }

  applyStartPhase(phaseId, commandId, force = false) {
    if (!force && phaseId > this.state.unlockedPhase) return;
    const phaseQuestions = getQuestionsByPhase(phaseId);
    if (phaseQuestions.length === 0) return;
    const all = getAllQuestions();
    const firstIndex = all.findIndex((q) => q.id === phaseQuestions[0].id);
    this.applyLoadQuestion(firstIndex >= 0 ? firstIndex : 0, commandId);
  }

  applyProceedToNextPhase(commandId) {
    const nextPhase = this.state.currentPhase + 1;
    if (nextPhase > 5 || nextPhase > this.state.unlockedPhase) return;
    this.applyStartPhase(nextPhase, commandId);
  }

  applyOverrideUnlockPhase(phaseId, commandId) {
    if (phaseId < 1 || phaseId >= 5) return;
    const evaluation = evaluatePhaseCompletion(phaseId, this.state.phaseProgress, {});
    const nextUnlocked = Math.max(this.state.unlockedPhase, Math.min(5, phaseId + 1));
    const nextOverrides = {
      ...this.state.phaseOverrides,
      [phaseId]: {
        overridden: true,
        missingReasons: evaluation.missingReasons,
        atRevision: (this.state.revision || 0) + 1
      }
    };

    this.commit(
      {
        ...this.state,
        unlockedPhase: nextUnlocked,
        phaseOverrides: nextOverrides
      },
      { commandId }
    );
    this.emitUIEvent('PHASE_OVERRIDDEN', { phaseId, unlockedPhase: nextUnlocked });
  }

  applyLoadQuestion(questionIndex, commandId) {
    const question = getQuestionByIndex(questionIndex);
    if (!question) return;
    const nextUnlocked = Math.max(this.state.unlockedPhase, question.phase);
    const duration = resolveQuestionDuration(question, this.state.settings);
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.QUESTION,
        currentPhase: question.phase,
        currentQuestionIndex: questionIndex,
        unlockedPhase: nextUnlocked,
        timer: {
          duration,
          remaining: duration,
          running: false,
          paused: false,
          endAt: null
        },
        round: createEmptyRound(question)
      },
      { commandId }
    );
    this.emitUIEvent('QUESTION_LOADED', { questionId: question.id });
  }

  applyStartTimer(commandId) {
    if (
      this.state.status !== GAME_STATUS.QUESTION &&
      this.state.status !== GAME_STATUS.TIE_BREAKER
    ) {
      return;
    }
    if (this.state.status === GAME_STATUS.QUESTION && this.state.round.lockedSubmissions) return;
    if (this.state.status === GAME_STATUS.TIE_BREAKER && this.state.tiebreaker.lockedSubmissions) {
      return;
    }

    const remaining = getRemainingSeconds(this.state) || this.state.timer.duration;
    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          timeUpEmitted: false
        },
        timer: {
          ...this.state.timer,
          remaining,
          running: true,
          paused: false,
          endAt: Date.now() + remaining * 1000
        }
      },
      { commandId }
    );
  }

  applyPauseTimer(commandId) {
    if (!this.state.timer.running) return;
    const remaining = getRemainingSeconds(this.state);
    this.commit(
      {
        ...this.state,
        timer: {
          ...this.state.timer,
          remaining,
          running: false,
          paused: true,
          endAt: null
        }
      },
      { commandId }
    );
  }

  applyResumeTimer(commandId) {
    if (this.state.timer.running) return;
    const remaining = Math.max(1, getRemainingSeconds(this.state));
    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          timeUpEmitted: false
        },
        timer: {
          ...this.state.timer,
          remaining,
          running: true,
          paused: false,
          endAt: Date.now() + remaining * 1000
        }
      },
      { commandId }
    );
  }

  applyAddTime(seconds, commandId) {
    const isQuestion =
      this.state.status === GAME_STATUS.QUESTION && !this.state.round.lockedSubmissions;
    const isTb =
      this.state.status === GAME_STATUS.TIE_BREAKER && !this.state.tiebreaker.lockedSubmissions;
    if (!isQuestion && !isTb) return;
    const delta = Math.round(Number(seconds));
    if (!Number.isFinite(delta) || delta === 0) return;

    const timer = this.state.timer;
    if (timer.running && timer.endAt) {
      const curRem = getRemainingSeconds(this.state);
      const nextRem = Math.min(MAX_COUNTDOWN_SECONDS, Math.max(1, curRem + delta));
      const nextDuration = Math.min(
        MAX_COUNTDOWN_SECONDS,
        Math.max(nextRem, (Number(timer.duration) || nextRem) + delta)
      );
      this.commit(
        {
          ...this.state,
          round: { ...this.state.round, timeUpEmitted: false },
          timer: {
            ...timer,
            duration: nextDuration,
            remaining: nextRem,
            endAt: Date.now() + nextRem * 1000
          }
        },
        { commandId }
      );
    } else {
      const curRem = Number(timer.remaining) || 0;
      const nextRem = Math.min(MAX_COUNTDOWN_SECONDS, Math.max(1, curRem + delta));
      const nextDuration = Math.min(
        MAX_COUNTDOWN_SECONDS,
        Math.max(nextRem, (Number(timer.duration) || nextRem) + delta)
      );
      this.commit(
        {
          ...this.state,
          round: { ...this.state.round, timeUpEmitted: false },
          timer: {
            ...timer,
            duration: nextDuration,
            remaining: nextRem
          }
        },
        { commandId }
      );
    }
  }

  applySetTimerDuration(seconds, commandId) {
    const isQuestion =
      this.state.status === GAME_STATUS.QUESTION && !this.state.round.lockedSubmissions;
    const isTb =
      this.state.status === GAME_STATUS.TIE_BREAKER && !this.state.tiebreaker.lockedSubmissions;
    if (!isQuestion && !isTb) return;

    const nextSec = sanitizeCountdownSeconds(seconds, null);
    if (nextSec === null) return;

    if (this.state.timer.running) {
      this.commit(
        {
          ...this.state,
          round: { ...this.state.round, timeUpEmitted: false },
          timer: {
            ...this.state.timer,
            duration: nextSec,
            remaining: nextSec,
            running: true,
            paused: false,
            endAt: Date.now() + nextSec * 1000
          }
        },
        { commandId }
      );
    } else {
      this.commit(
        {
          ...this.state,
          round: { ...this.state.round, timeUpEmitted: false },
          timer: {
            ...this.state.timer,
            duration: nextSec,
            remaining: nextSec,
            running: false,
            paused: false,
            endAt: null
          }
        },
        { commandId }
      );
    }
  }

  applyTimeUp(commandId) {
    if (!this.state.timer.running || this.state.round.timeUpEmitted) return;
    const eventQId =
      this.state.status === GAME_STATUS.TIE_BREAKER
        ? getTiebreakerByIndex(this.state.tiebreaker.currentIndex)?.id
        : this.state.round.questionId;

    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          timeUpEmitted: true
        },
        timer: {
          ...this.state.timer,
          remaining: 0,
          running: false,
          paused: false,
          endAt: null
        }
      },
      { commandId }
    );
    this.emitUIEvent('TIME_UP', { questionId: eventQId });
  }

  applyStartTeamPresentation(teamId, commandId) {
    if (this.state.status !== GAME_STATUS.QUESTION) return;
    if (this.state.round.lockedSubmissions) return;
    const question = getQuestionByIndex(this.state.currentQuestionIndex);
    if (!question || !question.presentationTimeLimit) return;
    const teamExists = this.state.teams.some((t) => t.id === teamId);
    if (!teamExists) return;

    const duration = resolvePresentationDuration(question, this.state.settings);
    const presented = new Set(this.state.round.presentedTeamIds || []);
    presented.add(teamId);

    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          presentingTeamId: teamId,
          presentedTeamIds: Array.from(presented),
          timeUpEmitted: false
        },
        timer: {
          duration,
          remaining: duration,
          running: true,
          paused: false,
          endAt: Date.now() + duration * 1000
        }
      },
      { commandId }
    );
  }

  applyUseItem(teamId, itemKey, commandId) {
    if (this.state.status !== GAME_STATUS.QUESTION) return;
    if (this.state.round.lockedSubmissions) return;
    const team = this.state.teams.find((t) => t.id === teamId);
    if (!canUseItem(team, itemKey)) return;

    const currentActive = this.state.round.activeItemsByTeam[teamId] || [];
    if (currentActive.includes(itemKey)) return;

    const updatedTeams = consumeTeamItem(this.state.teams, teamId, itemKey);
    const question = getQuestionByIndex(this.state.currentQuestionIndex);

    let nextUsedHints = this.state.round.usedHints;
    let nextEliminated = this.state.round.eliminatedOptionIndex;
    let nextTimeUpEmitted = this.state.round.timeUpEmitted;
    let nextTimer = this.state.timer;

    if (itemKey === ITEM_KEYS.SCROLL && question?.knowledgeScroll) {
      nextUsedHints = true;
      if (typeof question.knowledgeScroll.eliminateOptionIndex === 'number') {
        nextEliminated = question.knowledgeScroll.eliminateOptionIndex;
      }
    }

    if (itemKey === ITEM_KEYS.CRYSTAL) {
      nextTimeUpEmitted = false;
      if (nextTimer.running && nextTimer.endAt) {
        nextTimer = {
          ...nextTimer,
          duration: nextTimer.duration + 10,
          endAt: nextTimer.endAt + 10000
        };
      } else {
        nextTimer = {
          ...nextTimer,
          duration: nextTimer.duration + 10,
          remaining: nextTimer.remaining + 10
        };
      }
    }

    this.commit(
      {
        ...this.state,
        teams: updatedTeams,
        timer: nextTimer,
        round: {
          ...this.state.round,
          usedHints: nextUsedHints,
          eliminatedOptionIndex: nextEliminated,
          timeUpEmitted: nextTimeUpEmitted,
          activeItemsByTeam: {
            ...this.state.round.activeItemsByTeam,
            [teamId]: [...currentActive, itemKey]
          }
        }
      },
      { commandId }
    );

    this.emitUIEvent('ITEM_USED', { teamId, itemKey });
  }

  applySetTeamInput(teamId, partialInput, commandId) {
    if (this.state.round.lockedSubmissions) return;
    const prev = this.state.round.teamInputs[teamId] || {};
    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          teamInputs: {
            ...this.state.round.teamInputs,
            [teamId]: {
              ...prev,
              ...partialInput
            }
          }
        }
      },
      { commandId }
    );
  }

  applyToggleFillBlankChoices(commandId) {
    if (this.state.status !== GAME_STATUS.QUESTION) return;
    if (this.state.round.lockedSubmissions) return;
    this.commit(
      {
        ...this.state,
        round: {
          ...this.state.round,
          showFillBlankChoices: !this.state.round.showFillBlankChoices
        }
      },
      { commandId }
    );
  }

  applyLockAndGrade(commandId) {
    const question = getQuestionByIndex(this.state.currentQuestionIndex);
    if (!question || this.state.round.lockedSubmissions) return;

    const remaining = getRemainingSeconds(this.state);
    const outcomes = {};
    let anyCorrect = false;
    let anyLostLife = false;

    const prevAwardedForQ = {
      ...(this.state.awardedQuestionTeams?.[question.id] || {})
    };

    const updatedTeams = this.state.teams.map((team) => {
      const input = this.state.round.teamInputs[team.id] || {};
      const activeItems = this.state.round.activeItemsByTeam[team.id] || [];
      const isCorrect = isChoiceCorrect(question, input.choice);

      let outcome = calculateTeamRoundOutcome({
        question,
        isCorrect,
        rubricRatio: typeof input.rubricRatio === 'number' ? input.rubricRatio : undefined,
        isFast5s: Boolean(input.isFast5s),
        activeItems
      });

      const alreadyAwarded = Boolean(prevAwardedForQ[team.id]);
      if (alreadyAwarded && outcome.awardedPoints > 0) {
        outcome = {
          ...outcome,
          awardedPoints: 0,
          earnedBase: 0,
          speedBonus: 0,
          doubled: false,
          alreadyAwarded: true
        };
      } else if (!alreadyAwarded && outcome.awardedPoints > 0) {
        prevAwardedForQ[team.id] = true;
      }

      outcomes[team.id] = outcome;
      if (outcome.isCorrectCounted) anyCorrect = true;
      if (outcome.lostLife) anyLostLife = true;

      const phase34Add =
        question.phase === 3 || question.phase === 4 ? outcome.awardedPoints : 0;
      const phase45Add =
        question.phase === 4 || question.phase === 5 ? outcome.awardedPoints : 0;
      const nextPhaseCorrect = { ...(team.phaseCorrectCounts || {}) };
      if (!alreadyAwarded && outcome.isCorrectCounted) {
        nextPhaseCorrect[question.phase] = (nextPhaseCorrect[question.phase] || 0) + 1;
      }

      return {
        ...team,
        score: team.score + outcome.awardedPoints,
        lives: outcome.lostLife ? Math.max(0, team.lives - 1) : team.lives,
        correctCount:
          !alreadyAwarded && outcome.isCorrectCounted
            ? team.correctCount + 1
            : team.correctCount,
        strategyScore: team.strategyScore + (question.phase === 5 ? outcome.awardedPoints : 0),
        phase3And4Score: (team.phase3And4Score || 0) + phase34Add,
        phase4And5Score: (team.phase4And5Score || 0) + phase45Add,
        fastBonusCount: (team.fastBonusCount || 0) + (outcome.speedBonus > 0 ? 1 : 0),
        phaseCorrectCounts: nextPhaseCorrect
      };
    });

    const updatedPhaseProgress = applyQuestionOutcomeToPhaseProgress(
      this.state.phaseProgress,
      question,
      { anyCorrect }
    );

    const completion = evaluatePhaseCompletion(
      question.phase,
      updatedPhaseProgress,
      this.state.phaseOverrides
    );
    const nextUnlocked =
      completion.canUnlockNext && question.phase < 5
        ? Math.max(this.state.unlockedPhase, question.phase + 1)
        : this.state.unlockedPhase;

    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.QUESTION_REVIEW,
        unlockedPhase: nextUnlocked,
        teams: updatedTeams,
        phaseProgress: updatedPhaseProgress,
        awardedQuestionTeams: {
          ...this.state.awardedQuestionTeams,
          [question.id]: prevAwardedForQ
        },
        timer: {
          ...this.state.timer,
          remaining,
          running: false,
          paused: false,
          endAt: null
        },
        round: {
          ...this.state.round,
          lockedSubmissions: true,
          revealedAnswer: true,
          presentingTeamId: null,
          lastOutcomes: outcomes
        }
      },
      { commandId }
    );

    this.emitUIEvent('ROUND_GRADED', {
      questionId: question.id,
      anyCorrect,
      anyLostLife,
      gateOpened: question.id === 'Q5' && anyCorrect,
      bossHit: question.phase === 5 && anyCorrect
    });
  }

  applyNextQuestion(commandId) {
    const currentQ = getQuestionByIndex(this.state.currentQuestionIndex);
    const nextIdx = this.state.currentQuestionIndex + 1;
    const nextQ = getQuestionByIndex(nextIdx);

    if (currentQ && nextQ && nextQ.phase === currentQ.phase) {
      this.applyLoadQuestion(nextIdx, commandId);
      return;
    }

    if (currentQ && currentQ.phase < 5) {
      this.commit(
        {
          ...this.state,
          status: GAME_STATUS.PHASE_COMPLETE,
          timer: { ...this.state.timer, running: false, paused: false, endAt: null }
        },
        { commandId }
      );
      this.emitUIEvent('PHASE_COMPLETED', { phase: currentQ.phase });
      return;
    }

    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.RESULT,
        timer: { ...this.state.timer, running: false, paused: false, endAt: null }
      },
      { commandId }
    );
    this.emitUIEvent('GAME_ENDED', {});
  }

  // ---- Tie-breaker Implementations ----

  applyStartTiebreaker(commandId) {
    if (this.state.tiebreaker?.resolvedCoChampion) return;
    if (!hasTopTie(this.state.teams)) return;
    const tbFirst = getTiebreakerByIndex(0);
    if (!tbFirst) return;
    const tiedIds = getTopTiedTeams(this.state.teams).map((t) => t.id);
    const duration = resolveQuestionDuration(tbFirst, this.state.settings);

    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.TIE_BREAKER,
        timer: {
          duration,
          remaining: duration,
          running: false,
          paused: false,
          endAt: null
        },
        round: {
          ...createEmptyRound(tbFirst),
          questionId: tbFirst.id
        },
        tiebreaker: {
          active: true,
          currentIndex: 0,
          tiedTeamIds: tiedIds,
          lockedSubmissions: false,
          revealedAnswer: false,
          teamInputs: {},
          lastOutcomes: {},
          resolvedCoChampion: false
        }
      },
      { commandId }
    );
    this.emitUIEvent('TIEBREAKER_STARTED', { questionId: tbFirst.id, tiedIds });
  }

  applySetTiebreakerInput(teamId, choice, commandId) {
    if (this.state.status !== GAME_STATUS.TIE_BREAKER) return;
    if (this.state.tiebreaker.lockedSubmissions) return;
    if (!this.state.tiebreaker.tiedTeamIds.includes(teamId)) return;

    this.commit(
      {
        ...this.state,
        tiebreaker: {
          ...this.state.tiebreaker,
          teamInputs: {
            ...this.state.tiebreaker.teamInputs,
            [teamId]: choice
          }
        }
      },
      { commandId }
    );
  }

  applyLockAndGradeTiebreaker(commandId) {
    if (this.state.status !== GAME_STATUS.TIE_BREAKER) return;
    if (this.state.tiebreaker.lockedSubmissions) return;
    const tbQuestion = getTiebreakerByIndex(this.state.tiebreaker.currentIndex);
    if (!tbQuestion) return;

    const remaining = getRemainingSeconds(this.state);
    const tiedSet = new Set(this.state.tiebreaker.tiedTeamIds);
    const outcomes = {};
    let anyCorrect = false;
    const prevAwardedForTb = {
      ...(this.state.awardedQuestionTeams?.[tbQuestion.id] || {})
    };

    const updatedTeams = this.state.teams.map((team) => {
      if (!tiedSet.has(team.id)) return team;
      const choice = this.state.tiebreaker.teamInputs[team.id];
      const correct = isChoiceCorrect(tbQuestion, choice);
      const alreadyAwarded = Boolean(prevAwardedForTb[team.id]);
      const pts = correct && !alreadyAwarded ? TIEBREAKER_POINTS : 0;
      if (correct) anyCorrect = true;
      if (pts > 0) prevAwardedForTb[team.id] = true;
      outcomes[team.id] = { awardedPoints: pts, isCorrect: correct, alreadyAwarded };
      return {
        ...team,
        score: team.score + pts,
        correctCount: correct && !alreadyAwarded ? team.correctCount + 1 : team.correctCount
      };
    });

    this.commit(
      {
        ...this.state,
        teams: updatedTeams,
        awardedQuestionTeams: {
          ...this.state.awardedQuestionTeams,
          [tbQuestion.id]: prevAwardedForTb
        },
        timer: {
          ...this.state.timer,
          remaining,
          running: false,
          paused: false,
          endAt: null
        },
        tiebreaker: {
          ...this.state.tiebreaker,
          lockedSubmissions: true,
          revealedAnswer: true,
          lastOutcomes: outcomes
        }
      },
      { commandId }
    );

    this.emitUIEvent('ROUND_GRADED', {
      questionId: tbQuestion.id,
      anyCorrect,
      anyLostLife: false
    });
  }

  applyNextTiebreakerStep(commandId) {
    if (this.state.status !== GAME_STATUS.TIE_BREAKER) return;
    const stillTied = hasTopTie(this.state.teams);
    const nextIdx = this.state.tiebreaker.currentIndex + 1;
    const nextTb = getTiebreakerByIndex(nextIdx);

    if (!stillTied) {
      this.commit(
        {
          ...this.state,
          status: GAME_STATUS.RESULT,
          tiebreaker: {
            ...this.state.tiebreaker,
            active: false,
            resolvedCoChampion: false
          }
        },
        { commandId }
      );
      this.emitUIEvent('GAME_ENDED', {});
      return;
    }

    if (nextTb) {
      const tiedIds = getTopTiedTeams(this.state.teams).map((t) => t.id);
      const duration = resolveQuestionDuration(nextTb, this.state.settings);
      this.commit(
        {
          ...this.state,
          timer: {
            duration,
            remaining: duration,
            running: false,
            paused: false,
            endAt: null
          },
          round: {
            ...createEmptyRound(nextTb),
            questionId: nextTb.id
          },
          tiebreaker: {
            active: true,
            currentIndex: nextIdx,
            tiedTeamIds: tiedIds,
            lockedSubmissions: false,
            revealedAnswer: false,
            teamInputs: {},
            lastOutcomes: {},
            resolvedCoChampion: false
          }
        },
        { commandId }
      );
      return;
    }

    // Vẫn hòa sau TB-3 → Đồng hạng nhất
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.RESULT,
        tiebreaker: {
          ...this.state.tiebreaker,
          active: false,
          resolvedCoChampion: true
        }
      },
      { commandId }
    );
    this.emitUIEvent('GAME_ENDED', {});
  }

  applyEndGame(commandId) {
    this.commit(
      {
        ...this.state,
        status: GAME_STATUS.RESULT,
        timer: { ...this.state.timer, running: false, paused: false, endAt: null }
      },
      { commandId }
    );
    this.emitUIEvent('GAME_ENDED', {});
  }

  applyResetGame(commandId) {
    this.sync.clearState();
    const nextEpoch = (Number(this.state.sessionEpoch) || 1) + 1;
    const fresh = {
      ...createDefaultState(nextEpoch, this.role, this.sync.tabId),
      settings: this.state.settings,
      hasActiveSession: false,
      lastActiveStatus: GAME_STATUS.WORLD_MAP,
      revision: (this.state.revision || 0) + 1,
      lastCommandId: commandId
    };
    this.state = fresh;
    this.sync.saveState(this.state);
    this.notifyState();
    this.sync.broadcastSnapshot(this.state);
  }

  applyUpdateSettings(partial, commandId) {
    const safePartial = { ...(partial || {}) };
    const hasDefaultOverride = Object.prototype.hasOwnProperty.call(
      safePartial,
      'defaultCountdownSeconds'
    );
    const hasPresOverride = Object.prototype.hasOwnProperty.call(
      safePartial,
      'presentationCountdownSeconds'
    );

    if (hasDefaultOverride) {
      safePartial.defaultCountdownSeconds = sanitizeCountdownSeconds(
        safePartial.defaultCountdownSeconds,
        null
      );
    }
    if (hasPresOverride) {
      safePartial.presentationCountdownSeconds = sanitizeCountdownSeconds(
        safePartial.presentationCountdownSeconds,
        null
      );
    }

    const nextSettings = {
      ...this.state.settings,
      ...safePartial
    };

    let nextTimer = this.state.timer;
    const isUnstartedTimer =
      !this.state.timer.running &&
      !this.state.timer.paused &&
      this.state.timer.remaining === this.state.timer.duration;

    if (hasDefaultOverride && isUnstartedTimer) {
      if (
        this.state.status === GAME_STATUS.QUESTION &&
        !this.state.round.lockedSubmissions &&
        !this.state.round.presentingTeamId
      ) {
        const q = getQuestionByIndex(this.state.currentQuestionIndex);
        if (q) {
          const resolved = resolveQuestionDuration(q, nextSettings);
          nextTimer = {
            ...this.state.timer,
            duration: resolved,
            remaining: resolved
          };
        }
      } else if (
        this.state.status === GAME_STATUS.TIE_BREAKER &&
        !this.state.tiebreaker.lockedSubmissions
      ) {
        const tb = getTiebreakerByIndex(this.state.tiebreaker.currentIndex);
        if (tb) {
          const resolved = resolveQuestionDuration(tb, nextSettings);
          nextTimer = {
            ...this.state.timer,
            duration: resolved,
            remaining: resolved
          };
        }
      }
    }

    this.commit(
      {
        ...this.state,
        settings: nextSettings,
        timer: nextTimer
      },
      { commandId }
    );
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopHostHeartbeat();
    this.pendingCommandTimers.forEach((timer) => clearTimeout(timer));
    this.pendingCommandTimers.clear();
    this.unsubscribeSync?.();
    this.stateListeners.clear();
    this.uiEventListeners.clear();
    this.sync.close();
  }
}

export const gameStore = new GameStore();
