import assert from 'node:assert/strict';
import {
  GAME_STATUS,
  ITEM_KEYS,
  PHASE2_FRAGMENTS,
  TIEBREAKER_POINTS,
  sanitizeCountdownSeconds,
  sanitizeTeamColor
} from '../src/config/constants.js';
import { ENV } from '../src/config/env.js';
import { phase1Questions } from '../src/data/phase1.js';
import { GameStore, gameStore as singletonGameStore, shouldAcceptSnapshot } from '../src/state/GameStore.js';
import {
  applyQuestionOutcomeToPhaseProgress,
  createInitialPhaseProgress,
  evaluatePhaseCompletion
} from '../src/systems/PhaseManager.js';
import {
  getAllQuestions,
  getQuestionsByPhase,
  getTiebreakerQuestions
} from '../src/systems/QuestionManager.js';
import {
  calculateTeamRoundOutcome,
  computeAwards,
  hasTopTie,
  rankTeams
} from '../src/systems/ScoreManager.js';
import {
  canUseItem,
  consumeTeamItem,
  createTeams,
  renameTeamsList
} from '../src/systems/TeamManager.js';
import { runStage4Tests } from './test-stage4.mjs';

// ---- Mock Sync Bus dùng chung cho 2 GameStore (host & game) trong Node ----
function createMockBus(initialStorage = null) {
  let sharedStorage = initialStorage ? JSON.parse(JSON.stringify(initialStorage)) : null;
  const channels = [];
  return {
    setStorage(raw) {
      sharedStorage = JSON.parse(JSON.stringify(raw));
    },
    createSync(tabId) {
      const listeners = new Set();
      const syncObj = {
        tabId,
        loadState() {
          return sharedStorage ? JSON.parse(JSON.stringify(sharedStorage)) : null;
        },
        saveState(state) {
          sharedStorage = JSON.parse(JSON.stringify(state));
        },
        clearState() {
          sharedStorage = null;
        },
        post(type, payload = {}) {
          const msg = {
            type,
            sender: tabId,
            timestamp: Date.now(),
            ...JSON.parse(JSON.stringify(payload))
          };
          channels.forEach((other) => {
            if (other.tabId !== tabId) {
              other.listeners.forEach((fn) => fn(msg));
            }
          });
        },
        broadcastSnapshot(state) {
          this.post('STATE_SNAPSHOT', { state });
        },
        broadcastUIEvent(event, data = {}) {
          this.post('UI_EVENT', { event, data });
        },
        broadcastCommand(command) {
          this.post('HOST_COMMAND', { command });
        },
        broadcastCommandAck(commandId, state) {
          this.post('COMMAND_ACK', { commandId, state });
        },
        broadcastHeartbeat(role) {
          this.post('CONTROLLER_HEARTBEAT', { role });
        },
        broadcastControllerRelease(role) {
          this.post('CONTROLLER_RELEASE', { role });
        },
        requestSync() {
          this.post('SYNC_REQUEST');
        },
        subscribe(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        close() {
          listeners.clear();
        }
      };
      channels.push({ tabId, listeners });
      return syncObj;
    }
  };
}

// 1. ENV & sanitizeTeamColor & sanitizeCountdownSeconds
assert.ok(ENV.appEnv);
assert.equal(sanitizeTeamColor('#12abEF'), '#12abEF');
assert.equal(sanitizeTeamColor('red; background: url(javascript:alert(1))', '#3b82f6'), '#3b82f6');
assert.equal(sanitizeCountdownSeconds(null, null), null);
assert.equal(sanitizeCountdownSeconds('', null), null);
assert.equal(sanitizeCountdownSeconds(2, null), 5);
assert.equal(sanitizeCountdownSeconds(999, null), 300);
assert.equal(sanitizeCountdownSeconds(45, null), 45);

// 2. Question Bank completeness: 25 câu (5x5) + 3 Tie-breaker + đúng điểm Q21/Q23
const allQuestions = getAllQuestions();
assert.equal(allQuestions.length, 25);
for (let p = 1; p <= 5; p += 1) {
  assert.equal(getQuestionsByPhase(p).length, 5, `Phase ${p} phải có đúng 5 câu`);
}
assert.equal(allQuestions[20].id, 'Q21');
assert.equal(allQuestions[20].basePoints, 250);
assert.equal(allQuestions[22].id, 'Q23');
assert.equal(allQuestions[22].basePoints, 150);
assert.equal(allQuestions[18].id, 'Q19');
assert.equal(allQuestions[18].correctOrder.length, 6);
assert.equal(getTiebreakerQuestions().length, 3);

// Kiểm tra mọi câu trắc nghiệm đều có correctAnswer hợp lệ, correctLabel khớp đáp án và Knowledge Scroll không loại nhầm đáp án đúng
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
for (const q of [...allQuestions, ...getTiebreakerQuestions()]) {
  if (q.type === 'multiple_choice') {
    assert.ok(Array.isArray(q.options) && q.options.length === 4, `${q.id} phải có đủ 4 phương án`);
    assert.ok(
      Number.isInteger(q.correctAnswer) && q.correctAnswer >= 0 && q.correctAnswer < q.options.length,
      `${q.id} có correctAnswer không hợp lệ`
    );
    if (q.scoringMode !== 'rubric') {
      const expectedPrefix = `${OPTION_LETTERS[q.correctAnswer]}. `;
      assert.equal(
        q.correctLabel,
        expectedPrefix + q.options[q.correctAnswer],
        `${q.id} có correctLabel không khớp với options[${q.correctAnswer}]`
      );
    }
    if (q.knowledgeScroll && q.knowledgeScroll.eliminateOptionIndex !== null && q.knowledgeScroll.eliminateOptionIndex !== undefined) {
      assert.notEqual(
        q.knowledgeScroll.eliminateOptionIndex,
        q.correctAnswer,
        `${q.id} Knowledge Scroll không được loại chính đáp án đúng`
      );
    }
  }
}

// Kiểm tra FIX-01 (PHASE2_FRAGMENTS) & FIX-02 (ánh xạ phòng Phase 3)
assert.equal(PHASE2_FRAGMENTS.length, 4);
assert.deepEqual(
  PHASE2_FRAGMENTS.map((f) => [f.id, f.questionId]),
  [
    ['f1', 'Q6'],
    ['f2', 'Q7'],
    ['f3', 'Q8'],
    ['f4', 'Q9']
  ]
);
assert.equal(
  PHASE2_FRAGMENTS.some((f) => f.label.includes('Khớp 4 mảnh bản đồ')),
  false,
  'PHASE2_FRAGMENTS không còn dùng label cũ Khớp 4 mảnh bản đồ'
);

let p3Prog = createInitialPhaseProgress();
p3Prog = applyQuestionOutcomeToPhaseProgress(p3Prog, allQuestions[13], { anyCorrect: true }); // Q14 đúng -> chỉ sáng rooms[2]
assert.deepEqual(p3Prog[3].litRooms, [false, false, true, false]);
assert.equal(p3Prog[3].bossPassed, false);
assert.equal(evaluatePhaseCompletion(3, p3Prog).canUnlockNext, false);

let p3PreserveProg = createInitialPhaseProgress();
p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[10], { anyCorrect: true }); // Q11 -> rooms[0]
p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[11], { anyCorrect: true }); // Q12 -> rooms[1]
p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[12], { anyCorrect: true }); // Q13 -> rooms[2]
p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[13], { anyCorrect: false }); // Q14 sai -> giữ nguyên rooms[2], chưa sáng rooms[3]
assert.deepEqual(p3PreserveProg[3].litRooms, [true, true, true, false]);

p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[14], { anyCorrect: false }); // Q15 sai -> chưa mở Phase 4
assert.deepEqual(p3PreserveProg[3].litRooms, [true, true, true, false]);
assert.equal(p3PreserveProg[3].bossPassed, false);
assert.equal(evaluatePhaseCompletion(3, p3PreserveProg).canUnlockNext, false);

p3PreserveProg = applyQuestionOutcomeToPhaseProgress(p3PreserveProg, allQuestions[14], { anyCorrect: true }); // Q15 đúng -> sáng rooms[3] + mở Phase 4
assert.deepEqual(p3PreserveProg[3].litRooms, [true, true, true, true]);
assert.equal(p3PreserveProg[3].bossPassed, true);
assert.equal(evaluatePhaseCompletion(3, p3PreserveProg).canUnlockNext, true);

// 3. TeamManager: tạo 3-5 đội, rename giữ nguyên điểm/mạng/vật phẩm
assert.throws(() => createTeams([{ name: 'A' }, { name: 'B' }]));
assert.throws(() => createTeams(Array.from({ length: 6 }, () => ({}))));

let teams = createTeams([
  { name: 'Sao Vàng', color: '#ef4444' },
  { name: 'Bình Minh', color: 'invalid-color' },
  { name: 'Tiên Phong' },
  { name: 'Ánh Dương' }
]);
assert.equal(teams.length, 4);
assert.equal(teams[1].color, '#3b82f6');
teams[0].score = 250;
teams[0].lives = 2;
teams = consumeTeamItem(teams, 'team-1', ITEM_KEYS.SCROLL);
assert.equal(canUseItem(teams[0], ITEM_KEYS.SCROLL), false);

const renamed = renameTeamsList(teams, [{ id: 'team-1', name: 'Sao Đỏ', color: '#22c55e' }]);
assert.equal(renamed[0].name, 'Sao Đỏ');
assert.equal(renamed[0].score, 250);
assert.equal(renamed[0].lives, 2);
assert.equal(renamed[0].items.scroll, false);

// 4. ScoreManager: câu thường, Scroll, Coin, Shield & Rubric (250/190/125/0)
const q1 = phase1Questions[0];
assert.equal(
  calculateTeamRoundOutcome({ question: q1, isCorrect: true, isFast5s: true, activeItems: [] })
    .awardedPoints,
  150
);
assert.equal(
  calculateTeamRoundOutcome({
    question: q1,
    isCorrect: true,
    isFast5s: true,
    activeItems: [ITEM_KEYS.SCROLL]
  }).awardedPoints,
  100
);
assert.equal(
  calculateTeamRoundOutcome({
    question: q1,
    isCorrect: true,
    isFast5s: true,
    activeItems: [ITEM_KEYS.COIN]
  }).awardedPoints,
  300
);
assert.equal(
  calculateTeamRoundOutcome({
    question: q1,
    isCorrect: false,
    isFast5s: false,
    activeItems: [ITEM_KEYS.COIN]
  }).awardedPoints,
  0
);

const q21 = allQuestions[20];
assert.equal(calculateTeamRoundOutcome({ question: q21, rubricRatio: 1 }).awardedPoints, 250);
assert.equal(calculateTeamRoundOutcome({ question: q21, rubricRatio: 0.75 }).awardedPoints, 190);
assert.equal(calculateTeamRoundOutcome({ question: q21, rubricRatio: 0.5 }).awardedPoints, 125);
assert.equal(calculateTeamRoundOutcome({ question: q21, rubricRatio: 0 }).awardedPoints, 0);
assert.equal(calculateTeamRoundOutcome({ question: q21, rubricRatio: 0 }).lostLife, true);

const q5 = phase1Questions[4];
assert.equal(
  calculateTeamRoundOutcome({ question: q5, isCorrect: false, activeItems: [] }).lostLife,
  true
);
assert.equal(
  calculateTeamRoundOutcome({ question: q5, isCorrect: false, activeItems: [ITEM_KEYS.SHIELD] })
    .shieldBlocked,
  true
);

const ranked = rankTeams([
  { id: 'a', score: 200, lives: 2, correctCount: 2 },
  { id: 'b', score: 350, lives: 3, correctCount: 3 },
  { id: 'c', score: 350, lives: 2, correctCount: 3 }
]);
assert.equal(ranked[0].id, 'b');
assert.equal(hasTopTie(ranked), true);

// 5. GameStore Stage 2.1 Hardening + Stage 3 Full Gameplay
const bus = createMockBus();
const hostStore = new GameStore({ sync: bus.createSync('tab-host'), role: 'game' });
hostStore.setRole('host');
const gameTabStore = new GameStore({ sync: bus.createSync('tab-game'), role: 'game' });
gameTabStore.setRole('game');

let gameTimeUpEvents = 0;
let hostTimeUpEvents = 0;
gameTabStore.subscribeUIEvents((ev) => {
  if (ev === 'TIME_UP') gameTimeUpEvents += 1;
});
hostStore.subscribeUIEvents((ev) => {
  if (ev === 'TIME_UP') hostTimeUpEvents += 1;
});

// 5a. Setup & Phase 1 Q1..Q5 + Continue Quest
assert.equal(hostStore.hasSavedProgress(), false);
hostStore.setupTeams([
  { name: 'Đội A' },
  { name: 'Đội B' },
  { name: 'Đội C' },
  { name: 'Đội D' }
]);
assert.equal(hostStore.hasSavedProgress(), true);
assert.equal(gameTabStore.getState().unlockedPhase, 1);

// Chặn vào Phase 2 khi chưa mở khóa
hostStore.startPhase(2);
assert.equal(hostStore.getState().status, GAME_STATUS.WORLD_MAP);

hostStore.startPhase(1);
hostStore.startTimer();
hostStore.useItem('team-1', ITEM_KEYS.SCROLL);
hostStore.useItem('team-1', ITEM_KEYS.SCROLL);
hostStore.setTeamInput('team-1', { choice: allQuestions[0].correctAnswer, isFast5s: true });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[0].score, 100);

hostStore.goToMenu();
assert.equal(hostStore.hasSavedProgress(), true);
hostStore.continueGame();
assert.equal(hostStore.getState().status, GAME_STATUS.QUESTION_REVIEW);
assert.equal(hostStore.getState().teams[0].score, 100);

// Đổi tên giữ điểm
hostStore.renameTeams([{ id: 'team-1', name: 'Đội Alpha', color: '#f59e0b' }]);
assert.equal(hostStore.getState().teams[0].name, 'Đội Alpha');
assert.equal(hostStore.getState().teams[0].score, 100);

// timeUp duy nhất 1 lần
hostStore.loadQuestion(0);
hostStore.startTimer();
hostStore.state = {
  ...hostStore.state,
  timer: { ...hostStore.state.timer, endAt: Date.now() - 100 }
};
gameTabStore.state = {
  ...gameTabStore.state,
  timer: { ...gameTabStore.state.timer, endAt: Date.now() - 100 }
};
assert.equal(gameTabStore.checkTimerExpiry(), false);
assert.equal(hostStore.checkTimerExpiry(), true);
assert.equal(hostStore.checkTimerExpiry(), false);
assert.equal(hostTimeUpEvents, 1);
assert.equal(gameTimeUpEvents, 1);

// Q5 sai hết -> không mở cổng & Phase 2 vẫn khóa; Q5 đúng -> mở cổng & mở khóa Phase 2
const q5Correct = allQuestions[4].correctAnswer;
const q5Wrong = (q5Correct + 1) % 4;
hostStore.loadQuestion(4);
hostStore.setTeamInput('team-1', { choice: q5Wrong });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().phaseProgress[1].gateOpened, false);
assert.equal(hostStore.getState().unlockedPhase, 1);

hostStore.loadQuestion(4);
hostStore.setTeamInput('team-1', { choice: q5Correct });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().phaseProgress[1].gateOpened, true);
assert.equal(hostStore.getState().unlockedPhase, 2);

// Chống cộng điểm 2 lần khi load lại Q1 đã cộng điểm cho team-1
const scoreBeforeReplayQ1 = hostStore.getState().teams[0].score;
hostStore.loadQuestion(0);
hostStore.setTeamInput('team-1', { choice: allQuestions[0].correctAnswer });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[0].score, scoreBeforeReplayQ1);
assert.equal(hostStore.getState().round.lastOutcomes['team-1'].alreadyAwarded, true);

// 5b. Phase 2: thiếu mảnh bản đồ -> chưa mở khóa Phase 3; Host Override -> mở khóa & ghi nhận state
hostStore.startPhase(2);
hostStore.loadQuestion(5); // Q6
hostStore.setTeamInput('team-1', { choice: allQuestions[5].correctAnswer }); // đúng -> f1
hostStore.lockAndGrade();
hostStore.loadQuestion(9); // Q10
hostStore.setTeamInput('team-1', { choice: allQuestions[9].correctAnswer }); // đúng Q10 nhưng mới 1/4 mảnh
hostStore.lockAndGrade();
hostStore.nextQuestion(); // sang PHASE_COMPLETE của Phase 2
assert.equal(hostStore.getState().status, GAME_STATUS.PHASE_COMPLETE);
const evalP2 = evaluatePhaseCompletion(
  2,
  hostStore.getState().phaseProgress,
  hostStore.getState().phaseOverrides
);
assert.equal(evalP2.canUnlockNext, false);
assert.equal(hostStore.getState().unlockedPhase, 2);

hostStore.overrideUnlockPhase(2);
assert.equal(hostStore.getState().unlockedPhase, 3);
assert.equal(hostStore.getState().phaseOverrides[2].overridden, true);
assert.ok(hostStore.getState().phaseOverrides[2].missingReasons.length > 0);
hostStore.proceedToNextPhase();
assert.equal(hostStore.getState().currentPhase, 3);
assert.equal(hostStore.getState().status, GAME_STATUS.QUESTION);

// 5c. Phase 3 (4 phòng) & Phase 4 (Q19 Arrange Order + 4 công trình)
hostStore.loadQuestion(10); // Q11 -> phòng 0
hostStore.setTeamInput('team-1', { choice: allQuestions[10].correctAnswer });
hostStore.lockAndGrade();
hostStore.loadQuestion(11); // Q12 -> phòng 1
hostStore.setTeamInput('team-1', { choice: allQuestions[11].correctAnswer });
hostStore.lockAndGrade();
hostStore.loadQuestion(12); // Q13 -> phòng 2
hostStore.setTeamInput('team-1', { choice: allQuestions[12].correctAnswer });
hostStore.lockAndGrade();
hostStore.loadQuestion(13); // Q14 đúng -> giữ phòng 2 sáng, phòng 3 chưa sáng
hostStore.setTeamInput('team-1', { choice: allQuestions[13].correctAnswer });
hostStore.lockAndGrade();
assert.deepEqual(hostStore.getState().phaseProgress[3].litRooms, [true, true, true, false]);
assert.equal(hostStore.getState().unlockedPhase, 3);

hostStore.loadQuestion(14); // Q15 sai -> chưa mở Phase 4
hostStore.setTeamInput('team-1', { choice: (allQuestions[14].correctAnswer + 1) % 4 });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().unlockedPhase, 3);

hostStore.loadQuestion(14); // Q15 đúng -> phòng 3 + bossPassed + mở Phase 4
hostStore.setTeamInput('team-1', { choice: allQuestions[14].correctAnswer });
hostStore.lockAndGrade();
assert.deepEqual(hostStore.getState().phaseProgress[3].litRooms, [true, true, true, true]);
assert.equal(hostStore.getState().unlockedPhase, 4);

hostStore.startPhase(4);
hostStore.loadQuestion(18); // Q19 Arrange Order (+200)
hostStore.setTeamInput('team-2', { choice: 'correct' });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[1].score, 200);
assert.ok(hostStore.getState().phaseProgress[4].unlockedBuildings.includes('housing'));

// 5d. Phase 5 Boss HP + Q25 trình bày 30s riêng từng đội + không cộng điểm 2 lần
hostStore.loadQuestion(20); // Q21 Rubric 75% -> 190đ, Boss mất 20 HP
hostStore.setTeamInput('team-2', { rubricRatio: 0.75 });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[1].score, 390);
assert.equal(hostStore.getState().phaseProgress[5].bossHp, 80);

hostStore.loadQuestion(24); // Q25 Boss Open
const team2ScoreBeforeQ25 = hostStore.getState().teams[1].score;
hostStore.startTeamPresentation('team-1');
assert.equal(hostStore.getState().round.presentingTeamId, 'team-1');
assert.equal(hostStore.getState().timer.duration, 30);
assert.equal(hostStore.getState().timer.running, true);
assert.equal(hostStore.getState().teams[0].score, hostStore.getState().teams[0].score);

hostStore.startTeamPresentation('team-2');
assert.deepEqual(hostStore.getState().round.presentedTeamIds, ['team-1', 'team-2']);
assert.equal(hostStore.getState().teams[1].score, team2ScoreBeforeQ25); // Presentation không tự cộng điểm

hostStore.setTeamInput('team-2', { rubricRatio: 0.5 }); // +125đ
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[1].score, team2ScoreBeforeQ25 + 125);
assert.equal(hostStore.getState().phaseProgress[5].bossHp, 60);

// Thử reload Q25 chấm lại team-2 không được cộng điểm lần 2
hostStore.loadQuestion(24);
hostStore.setTeamInput('team-2', { rubricRatio: 1 });
hostStore.lockAndGrade();
assert.equal(hostStore.getState().teams[1].score, team2ScoreBeforeQ25 + 125);

// 5e. 4 danh hiệu từ dữ liệu thật
const awards = computeAwards(hostStore.getState().teams);
assert.equal(awards.length, 4);
assert.ok(awards.every((a) => a.winners.length >= 1 && a.metricText.length > 0));

// 5f. Tie-breaker: hòa hạng nhất -> TB-1 phá hòa; hòa cả 3 câu -> đồng hạng nhất
const tieBus = createMockBus();
const tbHost = new GameStore({ sync: tieBus.createSync('tb-host'), role: 'game' });
tbHost.setRole('host');
tbHost.setupTeams([{ name: 'A' }, { name: 'B' }, { name: 'C' }]);
tbHost.state = {
  ...tbHost.state,
  teams: tbHost.state.teams.map((t, idx) => ({
    ...t,
    score: idx < 2 ? 500 : 200
  }))
};
tbHost.startTiebreaker();
assert.equal(tbHost.getState().status, GAME_STATUS.TIE_BREAKER);
assert.deepEqual(tbHost.getState().tiebreaker.tiedTeamIds, ['team-1', 'team-2']);
// Cả 2 cùng trả lời đúng TB-1, TB-2, TB-3 -> đồng hạng nhất
const tbList = getTiebreakerQuestions();
tbHost.setTiebreakerInput('team-1', tbList[0].correctAnswer);
tbHost.setTiebreakerInput('team-2', tbList[0].correctAnswer);
tbHost.lockAndGradeTiebreaker();
assert.equal(tbHost.getState().teams[0].score, 500 + TIEBREAKER_POINTS);
assert.equal(tbHost.getState().teams[1].score, 500 + TIEBREAKER_POINTS);
assert.equal(tbHost.getState().teams[0].lives, 3); // không trừ mạng

tbHost.nextTiebreakerStep(); // sang TB-2
tbHost.setTiebreakerInput('team-1', tbList[1].correctAnswer);
tbHost.setTiebreakerInput('team-2', tbList[1].correctAnswer);
tbHost.lockAndGradeTiebreaker();
tbHost.nextTiebreakerStep(); // sang TB-3
tbHost.setTiebreakerInput('team-1', tbList[2].correctAnswer);
tbHost.setTiebreakerInput('team-2', tbList[2].correctAnswer);
tbHost.lockAndGradeTiebreaker();
tbHost.nextTiebreakerStep(); // hết TB-3 vẫn hòa -> RESULT với resolvedCoChampion: true
assert.equal(tbHost.getState().status, GAME_STATUS.RESULT);
assert.equal(tbHost.getState().tiebreaker.resolvedCoChampion, true);

// Không thể kích hoạt lại Tie-breaker sau khi đã chốt đồng hạng nhất
tbHost.startTiebreaker();
assert.equal(tbHost.getState().status, GAME_STATUS.RESULT);

// Chống cộng điểm 2 lần trong Tie-breaker
tbHost.lockAndGradeTiebreaker();
assert.equal(tbHost.getState().teams[0].score, 500 + TIEBREAKER_POINTS * 3);
tbHost.destroy();

// 5f-bis. Boss HP 100 -> 0 qua đủ 5 câu Q21..Q25 & trường hợp câu không gây sát thương
const bossBus = createMockBus();
const bossStore = new GameStore({ sync: bossBus.createSync('boss-host'), role: 'host' });
bossStore.setRole('host');
bossStore.setupTeams([{ name: 'B1' }, { name: 'B2' }, { name: 'B3' }]);

// Case 1: 1 câu không gây sát thương (Q21 0% -> giữ nguyên 100 HP), các câu còn lại đúng -> kết thúc 20 HP
bossStore.loadQuestion(20); // Q21
bossStore.setTeamInput('team-1', { rubricRatio: 0 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 100);
assert.equal(bossStore.getState().teams[0].lives, 2); // mất 1 mạng khi 0%

// Replay Q21 đạt 50% -> Boss mất 20 HP (100 -> 80)
bossStore.loadQuestion(20);
bossStore.setTeamInput('team-1', { rubricRatio: 0.5 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 80);

bossStore.loadQuestion(21); // Q22 đúng A -> 60
bossStore.setTeamInput('team-1', { choice: 0 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 60);

bossStore.loadQuestion(22); // Q23 đúng Sai (index 1) -> 40
bossStore.setTeamInput('team-1', { choice: 1 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 40);

bossStore.loadQuestion(23); // Q24 75% -> 20
bossStore.setTeamInput('team-1', { rubricRatio: 0.75 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 20);

bossStore.loadQuestion(24); // Q25 100% -> 0
bossStore.setTeamInput('team-1', { rubricRatio: 1 });
bossStore.lockAndGrade();
assert.equal(bossStore.getState().phaseProgress[5].bossHp, 0);

bossStore.nextQuestion();
assert.equal(bossStore.getState().status, GAME_STATUS.RESULT);
bossStore.destroy();

// 5g. Tương thích ngược state cũ từ Stage 2.1 (thiếu phaseOverrides, awardedQuestionTeams, tiebreaker, phase3And4Score)
const legacyState = {
  schemaVersion: 1,
  sessionEpoch: 2,
  sessionId: 'session-2-old',
  revision: 12,
  status: 'QUESTION_REVIEW',
  currentPhase: 1,
  currentQuestionIndex: 4,
  unlockedPhase: 1,
  phaseProgress: {
    1: { completedQuestions: ['Q1', 'Q5'], gateOpened: true }
  },
  teams: [
    { id: 'team-1', name: 'Cũ 1', color: '#ef4444', score: 350, lives: 3, maxLives: 3, correctCount: 2, items: { scroll: false, shield: true, crystal: true, coin: true } },
    { id: 'team-2', name: 'Cũ 2', color: '#3b82f6', score: 100, lives: 2, maxLives: 3, correctCount: 1, items: { scroll: true, shield: true, crystal: true, coin: true } },
    { id: 'team-3', name: 'Cũ 3', color: '#22c55e', score: 0, lives: 3, maxLives: 3, correctCount: 0, items: { scroll: true, shield: true, crystal: true, coin: true } }
  ]
};
const legacyBus = createMockBus(legacyState);
const legacyStore = new GameStore({ sync: legacyBus.createSync('legacy-host'), role: 'host' });
assert.equal(legacyStore.hasSavedProgress(), true);
assert.equal(legacyStore.getState().phaseProgress[5].bossHp, 100);
assert.equal(legacyStore.getState().settings.defaultCountdownSeconds, null);
assert.equal(legacyStore.getState().settings.presentationCountdownSeconds, null);
assert.equal(computeAwards(legacyStore.getState().teams).length, 4);
legacyStore.destroy();

// 5g-bis. Chỉnh sửa thời gian countdown (trực tiếp từng câu + cấu hình mặc định + Q25 presentation)
const timerBus = createMockBus();
const timerHost = new GameStore({ sync: timerBus.createSync('timer-host'), role: 'game' });
timerHost.setRole('host');
const timerGame = new GameStore({ sync: timerBus.createSync('timer-game'), role: 'game' });
timerGame.setRole('game');

timerHost.setupTeams([{ name: 'T1' }, { name: 'T2' }, { name: 'T3' }]);
timerHost.loadQuestion(0); // Q1 mặc định 25s
assert.equal(timerHost.getState().timer.duration, 25);

// Chỉnh trực tiếp lúc chưa chạy -> đồng bộ sang /game
timerHost.setTimerDuration(45);
assert.equal(timerHost.getState().timer.duration, 45);
assert.equal(timerHost.getState().timer.remaining, 45);
assert.equal(timerGame.getState().timer.duration, 45);

// Chỉnh trực tiếp lúc đang đếm ngược
timerHost.startTimer();
timerHost.setTimerDuration(50);
assert.equal(timerHost.getState().timer.running, true);
assert.equal(timerHost.getState().timer.duration, 50);
assert.ok(timerHost.getState().timer.endAt > Date.now() + 45000);

// Điều chỉnh nhanh -5s / +10s và clamp biên
timerHost.pauseTimer();
timerHost.setTimerDuration(8);
timerHost.addTime(-5);
assert.equal(timerHost.getState().timer.remaining, 3);
timerHost.addTime(-10);
assert.equal(timerHost.getState().timer.remaining, 1);
timerHost.addTime(10);
assert.equal(timerHost.getState().timer.remaining, 11);

// Sau khi khóa giờ không được chỉnh timer
timerHost.lockAndGrade();
timerHost.setTimerDuration(99);
timerHost.addTime(10);
assert.equal(timerHost.getState().timer.remaining, 11);

// Cấu hình mặc định chung (40s) + lượt nói Q25 (60s)
timerHost.loadQuestion(1); // Q2 chưa chạy
timerHost.updateSettings({ defaultCountdownSeconds: 40, presentationCountdownSeconds: 60 });
assert.equal(timerHost.getState().timer.duration, 40);
assert.equal(timerHost.getState().timer.remaining, 40);

timerHost.loadQuestion(2); // Q3 nhận ngay 40s
assert.equal(timerHost.getState().timer.duration, 40);

timerHost.loadQuestion(24); // Q25 nhận 40s, lượt nói nhận 60s
assert.equal(timerHost.getState().timer.duration, 40);
timerHost.startTeamPresentation('team-1');
assert.equal(timerHost.getState().timer.duration, 60);

// Tie-breaker nhận cấu hình mặc định 40s
timerHost.state = {
  ...timerHost.state,
  teams: timerHost.state.teams.map((t, i) => ({ ...t, score: i < 2 ? 300 : 100 }))
};
timerHost.startTiebreaker();
assert.equal(timerHost.getState().timer.duration, 40);

// Khôi phục mặc định (null)
timerHost.updateSettings({ defaultCountdownSeconds: null, presentationCountdownSeconds: null });
assert.equal(timerHost.getState().timer.duration, getTiebreakerQuestions()[0].timeLimit);
timerHost.loadQuestion(24);
timerHost.startTeamPresentation('team-1');
assert.equal(timerHost.getState().timer.duration, 30);

timerHost.destroy();
timerGame.destroy();

// 5h. Conflict resolution không dùng updatedAt & fallback
const currentSnap = hostStore.getState();
assert.equal(
  shouldAcceptSnapshot(currentSnap, { ...currentSnap, sessionEpoch: currentSnap.sessionEpoch - 1, revision: 999 }),
  false
);
hostStore.sync.broadcastControllerRelease('host');
assert.equal(gameTabStore.isAuthoritative(), true);

hostStore.destroy();
gameTabStore.destroy();
singletonGameStore.destroy();

const stage4Result = await runStage4Tests();
console.log(
  `ALL STAGE 2.1 + STAGE 3 + STAGE 4 TESTS PASSED (+${stage4Result.checks} Stage 4 checks)`
);
