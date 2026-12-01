import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  AudioEngine,
  BGM_TRACKS,
  NOTE_FREQ,
  resolveRoundGradedSfx,
  shouldPlayDelegatedClickSfx
} from '../src/audio/AudioEngine.js';
import { ASSET_MANIFEST } from '../src/config/assetManifest.js';
import { GAME_STATUS } from '../src/config/constants.js';
import {
  buildPhasePropsPlan,
  isQuestionScreenStatus,
  shouldTriggerVictoryCelebration
} from '../src/scenes/stageVisualHelpers.js';
import { GameStore, gameStore as singletonGameStore } from '../src/state/GameStore.js';
import { renderHeartsStrip, renderPixelIcon } from '../src/ui/hudIcons.js';

function createMockSyncBus() {
  let sharedStorage = null;
  const channels = [];
  return {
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

function createMockAudioContextClass(tracker) {
  return class MockAudioContext {
    constructor() {
      this.state = 'suspended';
      this.currentTime = 1.0;
      this.destination = { id: 'dest' };
      this.closed = false;
      this.resumeCalls = 0;
      this.closeCalls = 0;
      tracker.contexts.push(this);
    }

    resume() {
      this.resumeCalls += 1;
      this.state = 'running';
      return Promise.resolve();
    }

    close() {
      this.closeCalls += 1;
      this.closed = true;
      return Promise.resolve();
    }

    createGain() {
      const node = {
        connectedTo: null,
        disconnected: false,
        gain: {
          lastTarget: null,
          setTargetAtTime(val) {
            this.lastTarget = val;
          },
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect(dest) {
          this.connectedTo = dest;
        },
        disconnect() {
          this.disconnected = true;
        }
      };
      tracker.gains.push(node);
      return node;
    }

    createOscillator() {
      const osc = {
        type: 'sine',
        startedAt: null,
        stoppedAt: null,
        forceStopped: false,
        disconnected: false,
        onended: null,
        frequency: {
          value: null,
          rampedTo: null,
          setValueAtTime(f) {
            this.value = f;
          },
          exponentialRampToValueAtTime(f) {
            this.rampedTo = f;
          }
        },
        connect() {},
        disconnect() {
          this.disconnected = true;
        },
        start(t) {
          this.startedAt = t;
        },
        stop(t) {
          if (t === undefined) this.forceStopped = true;
          this.stoppedAt = t ?? 'now';
        }
      };
      tracker.oscillators.push(osc);
      return osc;
    }
  };
}

export async function runStage4Tests() {
  let checks = 0;
  const ROOT = process.cwd();
  const PUBLIC_DIR = path.resolve(ROOT, 'public');
  const PUBLIC_ASSETS_ROOT = path.resolve(PUBLIC_DIR, 'assets');

  // 1. FIX-05: Asset Manifest integrity & path safety
  assert.equal(ASSET_MANIFEST.length, 25);
  let readyAssets = 0;
  let unreadyAssets = 0;
  for (const entry of ASSET_MANIFEST) {
    assert.equal(typeof entry.url, 'string');
    assert.ok(entry.url.startsWith('/assets/'), `Unexpected asset prefix: ${entry.url}`);
    assert.ok(!entry.url.includes('..') && !entry.url.includes('\\'), `Unsafe asset path: ${entry.url}`);
    const rel = entry.url.replace(/^\/+/, '');
    const resolved = path.resolve(PUBLIC_DIR, rel);
    assert.ok(
      resolved.startsWith(PUBLIC_ASSETS_ROOT + path.sep),
      `Path escapes public/assets: ${entry.url}`
    );

    if (entry.ready) {
      readyAssets += 1;
      await fs.access(resolved);
    } else {
      unreadyAssets += 1;
    }
    checks += 1;
  }
  assert.equal(readyAssets, 25, 'All 25 assets in manifest must be ready');
  assert.equal(unreadyAssets, 0, 'No assets in manifest should remain pending');

  // 2. FIX-07: NOTE_FREQ & BGM_TRACKS validation (no missing Fs3 note or redundant checks)
  Object.entries(BGM_TRACKS).forEach(([trackName, track]) => {
    [...track.lead, ...track.bass].forEach((note) => {
      if (note !== null) {
        assert.ok(
          Number.isFinite(NOTE_FREQ[note]) && NOTE_FREQ[note] > 0,
          `Missing frequency for note "${note}" in ${trackName}`
        );
      }
    });
    checks += 1;
  });

  // 3. FIX-05 & FIX-02: AudioEngine behavior with mock AudioContext
  const tracker = { contexts: [], gains: [], oscillators: [] };
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window');
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: createMockAudioContextClass(tracker) };

  try {
    const engine = new AudioEngine();

    // Volume clamping [0, 1]
    engine.applySettings({ bgmVolume: -0.5, sfxVolume: 2.5, muted: false });
    assert.equal(engine.bgmVolume, 0);
    assert.equal(engine.sfxVolume, 1);
    engine.applySettings({ bgmVolume: Number.NaN, sfxVolume: 0.65 });
    assert.equal(engine.bgmVolume, 0);
    assert.equal(engine.sfxVolume, 0.65);
    engine.applySettings({ bgmVolume: 0.5, sfxVolume: 0.8 });
    assert.equal(engine.bgmVolume, 0.5);
    assert.equal(engine.sfxVolume, 0.8);
    checks += 1;

    // Unlock + idempotent playBgm (same track should not recreate timer or spawn extra oscillators)
    assert.equal(engine.unlock(), true);
    assert.equal(tracker.contexts[0].resumeCalls, 1);
    engine.playBgm('bgm-menu-map');
    const firstTimer = engine.bgmTimer;
    const oscCountAfterFirstStart = tracker.oscillators.length;
    assert.ok(firstTimer, 'BGM timer should start after unlock');
    assert.equal(engine.currentBgm, 'bgm-menu-map');

    engine.playBgm('bgm-menu-map');
    assert.equal(engine.bgmTimer, firstTimer, 'Repeated playBgm of same track must reuse timer');
    assert.equal(tracker.oscillators.length, oscCountAfterFirstStart);
    checks += 1;

    // Switching tracks cleans old timer and sets new track
    engine.playBgm('bgm-boss');
    assert.equal(engine.currentBgm, 'bgm-boss');
    assert.notEqual(engine.bgmTimer, firstTimer);
    checks += 1;

    // Mute stops BGM and suppresses SFX oscillator creation; unmute resumes desiredBgm
    const oscBeforeMute = tracker.oscillators.length;
    engine.applySettings({ muted: true });
    assert.equal(engine.muted, true);
    assert.equal(engine.bgmTimer, null);
    assert.equal(engine.currentBgm, null);
    engine.playSfx('click');
    assert.equal(tracker.oscillators.length, oscBeforeMute, 'Muted state must not emit SFX oscillators');

    engine.applySettings({ muted: false });
    assert.equal(engine.muted, false);
    assert.equal(engine.currentBgm, 'bgm-boss');
    assert.ok(engine.bgmTimer, 'Unmuting should resume desiredBgm');
    checks += 1;

    // Trigger all 9 SFX without error
    const allSfx = [
      'click',
      'timer-tick',
      'time-up',
      'correct',
      'wrong',
      'item-use',
      'boss-hit',
      'phase-unlock',
      'confetti'
    ];
    for (const sfx of allSfx) {
      const before = tracker.oscillators.length;
      engine.playSfx(sfx);
      assert.ok(tracker.oscillators.length > before, `SFX ${sfx} should schedule oscillator(s)`);
    }
    checks += 1;

    // destroy() clears timer, stops/disconnects active oscillators, and closes ctx
    assert.ok(engine.activeOscillators.size > 0);
    const createdOscs = [...engine.activeOscillators];
    engine.destroy();
    assert.equal(engine.bgmTimer, null);
    assert.equal(engine.activeOscillators.size, 0);
    assert.equal(tracker.contexts[0].closeCalls, 1);
    assert.ok(createdOscs.every((o) => o.forceStopped && o.disconnected));
    checks += 1;
  } finally {
    if (hadWindow) {
      globalThis.window = prevWindow;
    } else {
      delete globalThis.window;
    }
  }

  // 4. FIX-01: Victory celebration fires only once on transition into RESULT
  assert.equal(shouldTriggerVictoryCelebration(GAME_STATUS.QUESTION_REVIEW, GAME_STATUS.RESULT), true);
  assert.equal(shouldTriggerVictoryCelebration(GAME_STATUS.TIE_BREAKER, GAME_STATUS.RESULT), true);
  assert.equal(shouldTriggerVictoryCelebration(GAME_STATUS.RESULT, GAME_STATUS.RESULT), false);
  assert.equal(shouldTriggerVictoryCelebration(null, GAME_STATUS.RESULT), false);
  assert.equal(shouldTriggerVictoryCelebration(GAME_STATUS.QUESTION_REVIEW, GAME_STATUS.PHASE_COMPLETE), false);
  checks += 1;

  // 5. FIX-02: Click delegation exclusion & two-tab mute/unmute consistency
  const makeTarget = (isEnabledBtn, isExcludedBtn) => ({
    closest(sel) {
      if (sel === '.rpg-btn:not(:disabled)' && isEnabledBtn) {
        return {
          matches(matchSel) {
            return Boolean(isExcludedBtn && matchSel.includes('test-sfx') && matchSel.includes('mute'));
          }
        };
      }
      return null;
    }
  });
  assert.equal(shouldPlayDelegatedClickSfx(makeTarget(true, false)), true);
  assert.equal(shouldPlayDelegatedClickSfx(makeTarget(true, true)), false);
  assert.equal(shouldPlayDelegatedClickSfx(makeTarget(false, false)), false);

  const bus = createMockSyncBus();
  const host = new GameStore({ sync: bus.createSync('host-audio'), role: 'host' });
  const game = new GameStore({ sync: bus.createSync('game-audio'), role: 'game' });
  host.sync.broadcastHeartbeat('host');
  game.updateSettings({ muted: true });
  assert.equal(host.getState().settings.muted, true);
  assert.equal(game.getState().settings.muted, true);
  game.updateSettings({ muted: false });
  assert.equal(host.getState().settings.muted, false);
  assert.equal(game.getState().settings.muted, false);
  host.destroy();
  game.destroy();
  checks += 1;

  // 6. FIX-03: Q5 gateOpened prioritizes phase-unlock without overlapping correct
  assert.equal(resolveRoundGradedSfx({ anyCorrect: true, gateOpened: true }), 'phase-unlock');
  assert.equal(resolveRoundGradedSfx({ anyCorrect: true, gateOpened: false }), 'correct');
  assert.equal(resolveRoundGradedSfx({ anyCorrect: true, bossHit: true }), 'boss-hit');
  assert.equal(resolveRoundGradedSfx({ anyCorrect: false, anyLostLife: true }), 'wrong');
  assert.equal(resolveRoundGradedSfx({ anyCorrect: false, anyLostLife: false }), null);
  checks += 1;

  // 7. FIX-04: Phase 2 props + QUESTION/QUESTION_REVIEW status gating
  assert.equal(isQuestionScreenStatus(GAME_STATUS.QUESTION), true);
  assert.equal(isQuestionScreenStatus(GAME_STATUS.QUESTION_REVIEW), true);
  assert.equal(isQuestionScreenStatus(GAME_STATUS.PHASE_COMPLETE), false);

  assert.deepEqual(
    buildPhasePropsPlan(2, GAME_STATUS.QUESTION, { mapFragments: 0 }, () => true),
    []
  );
  // Khi cả prp-map-pieces và icn-map-fragment cùng ready, phải ưu tiên prp-map-pieces và cropRatioX đúng
  const bothReadyPlan = buildPhasePropsPlan(2, GAME_STATUS.QUESTION, { mapFragments: 2 }, () => true);
  assert.equal(bothReadyPlan.length, 1);
  assert.equal(bothReadyPlan[0].key, 'prp-map-pieces');
  assert.equal(bothReadyPlan[0].cropRatioX, 0.5);

  const bothReadyFullPlan = buildPhasePropsPlan(2, GAME_STATUS.QUESTION, { mapFragments: 4 }, () => true);
  assert.equal(bothReadyFullPlan.length, 1);
  assert.equal(bothReadyFullPlan[0].key, 'prp-map-pieces');
  assert.equal(bothReadyFullPlan[0].cropRatioX, 1);
  assert.ok(
    bothReadyFullPlan[0].x >= 340 &&
      bothReadyFullPlan[0].x <= 985 &&
      bothReadyFullPlan[0].y >= 380 &&
      bothReadyFullPlan[0].y <= 560 &&
      bothReadyFullPlan[0].scale >= 1.0,
    'prp-map-pieces phải nằm trong vùng an toàn giữa/dưới không bị panel UI che'
  );

  // Khi prp-map-pieces chưa ready nhưng icn-map-fragment ready, phải fallback sang icon theo đúng số mảnh
  const fallbackIconPlan = buildPhasePropsPlan(
    2,
    GAME_STATUS.QUESTION,
    { mapFragments: 3 },
    (k) => k === 'icn-map-fragment'
  );
  assert.equal(fallbackIconPlan.length, 3);
  assert.ok(fallbackIconPlan.every((item) => item.key === 'icn-map-fragment'));

  // Khi chỉ prp-map-pieces ready, vẫn trả về prop chính với cropRatioX đúng
  const croppedPieces = buildPhasePropsPlan(
    2,
    GAME_STATUS.QUESTION_REVIEW,
    { mapFragments: 2 },
    (k) => k === 'prp-map-pieces'
  );
  assert.equal(croppedPieces.length, 1);
  assert.equal(croppedPieces[0].key, 'prp-map-pieces');
  assert.equal(croppedPieces[0].cropRatioX, 0.5);
  assert.deepEqual(
    buildPhasePropsPlan(2, GAME_STATUS.QUESTION, { mapFragments: 4 }, () => false),
    []
  );
  assert.deepEqual(
    buildPhasePropsPlan(1, GAME_STATUS.PHASE_COMPLETE, { gateOpened: true }, () => true),
    []
  );
  assert.deepEqual(
    buildPhasePropsPlan(
      4,
      GAME_STATUS.PHASE_COMPLETE,
      { unlockedBuildings: ['school', 'hospital'] },
      () => true
    ),
    []
  );
  const phase4AllBuildings = buildPhasePropsPlan(
    4,
    GAME_STATUS.QUESTION,
    { unlockedBuildings: ['school', 'hospital', 'housing', 'community'] },
    () => true
  );
  assert.deepEqual(
    phase4AllBuildings.map((item) => item.key),
    ['prp-city-school', 'prp-city-hospital', 'prp-city-housing', 'prp-city-community']
  );
  phase4AllBuildings.forEach((b, idx) => {
    assert.ok(
      b.x >= 340 && b.x <= 985 && b.y >= 380 && b.y <= 560,
      `${b.key} phải nằm trong vùng an toàn giữa/dưới giữa hai sidebar`
    );
    if (idx > 0) {
      assert.ok(
        b.x - phase4AllBuildings[idx - 1].x >= 120,
        `Khoảng cách giữa ${phase4AllBuildings[idx - 1].key} và ${b.key} phải >= 120px để tránh đè nhau`
      );
    }
  });
  checks += 1;

  // 8. FIX-06: Shared renderHeartsStrip & renderPixelIcon with fallback + ready asset
  assert.equal(renderHeartsStrip(2, 3, () => null), '❤️❤️🖤');
  assert.equal(renderHeartsStrip(0, 3, () => null), '🖤🖤🖤');
  const pixelStrip = renderHeartsStrip(1, 3, (key) =>
    key === 'icn-heart-full' ? '/assets/icons/heart-full.png' : '/assets/icons/heart-empty.png'
  );
  assert.equal((pixelStrip.match(/heart-full\.png/g) || []).length, 1);
  assert.equal((pixelStrip.match(/heart-empty\.png/g) || []).length, 2);
  assert.ok(renderPixelIcon('icn-scroll', '📜', 'Scroll', () => null).includes('📜'));
  checks += 1;

  return { checks, readyAssets, unreadyAssets };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  runStage4Tests()
    .then(({ checks, readyAssets, unreadyAssets }) => {
      console.log(`ALL STAGE 4 AUDIT TESTS PASSED (${checks} checks, ${readyAssets} ready / ${unreadyAssets} pending assets)`);
    })
    .catch((err) => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(() => {
      singletonGameStore.destroy();
    });
}
