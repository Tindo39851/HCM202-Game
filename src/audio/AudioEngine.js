/**
 * AudioEngine (Web Audio API 8-bit Synthesizer) — 0 KB external audio, offline-ready.
 * Hỗ trợ: 4 BGM đơn luồng không chồng lặp + 9 SFX, tôn trọng autoplay policy của trình duyệt.
 */

export const NOTE_FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5
};

export const BGM_TRACKS = {
  // Nhạc nền ngũ cung ấm áp phong cách khám phá làng quê Việt Nam (~112 BPM)
  'bgm-menu-map': {
    stepMs: 268,
    leadType: 'triangle',
    bassType: 'triangle',
    lead: ['D4', 'E4', 'G4', 'A4', 'C5', null, 'A4', 'G4', 'E4', 'G4', 'A4', null, 'G4', 'E4', 'D4', null],
    bass: ['D3', null, 'A3', null, 'C3', null, 'G3', null, 'E3', null, 'A3', null, 'D3', null, 'A3', null]
  },
  // Nhạc nền câu hỏi nhịp điệu tập trung (~124 BPM)
  'bgm-question': {
    stepMs: 240,
    leadType: 'square',
    bassType: 'triangle',
    lead: ['E4', null, 'G4', 'A4', 'B4', null, 'A4', 'G4', 'E4', 'G4', 'A4', 'C5', 'B4', null, 'A4', null],
    bass: ['E3', 'E3', 'B3', 'E3', 'A3', 'A3', 'E3', 'A3', 'C3', 'C3', 'G3', 'C3', 'B3', null, 'E3', null]
  },
  // Nhạc nền Boss Phase 5 kịch tính (~138 BPM)
  'bgm-boss': {
    stepMs: 215,
    leadType: 'sawtooth',
    bassType: 'square',
    lead: ['E4', 'E4', 'G4', 'Fs4', 'E4', 'B4', 'A4', 'G4', 'Fs4', 'G4', 'A4', 'Bb4', 'B4', null, 'G4', 'Fs4'],
    bass: ['E3', 'E3', 'E3', 'E3', 'C3', 'C3', 'D3', 'D3', 'E3', 'E3', 'G3', 'Fs3', 'B3', null, 'B3', null]
  },
  // Nhạc chiến thắng trang trọng vui tươi (~126 BPM)
  'bgm-victory': {
    stepMs: 235,
    leadType: 'triangle',
    bassType: 'triangle',
    lead: ['C5', 'E5', 'G5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5', 'D5', 'E5', 'C5', null, 'G4', null],
    bass: ['C3', null, 'G3', null, 'A3', null, 'F3', null, 'G3', null, 'G3', null, 'C3', null, 'G3', null]
  }
};

function clampVolume(value, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, num));
}

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.unlocked = false;
    this.muted = false;
    this.bgmVolume = 0.4;
    this.sfxVolume = 0.7;
    this.desiredBgm = null;
    this.currentBgm = null;
    this.bgmTimer = null;
    this.stepIndex = 0;
    this.lastSfx = null;
    this.activeOscillators = new Set();
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;

    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    try {
      this.ctx = new Ctx();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.bgmGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.syncGainNodes();
      return this.ctx;
    } catch {
      this.ctx = null;
      return null;
    }
  }

  syncGainNodes() {
    if (!this.ctx || !this.bgmGain || !this.sfxGain) return;
    try {
      const now = this.ctx.currentTime;
      const bgmLevel = this.muted ? 0 : this.bgmVolume * 0.22;
      const sfxLevel = this.muted ? 0 : this.sfxVolume * 0.45;
      this.bgmGain.gain.setTargetAtTime(bgmLevel, now, 0.02);
      this.sfxGain.gain.setTargetAtTime(sfxLevel, now, 0.01);
    } catch {
      // Ignore Web Audio scheduling errors safely
    }
  }

  /**
   * Mở khóa Web Audio sau thao tác tương tác đầu tiên của người dùng.
   */
  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      this.syncGainNodes();

      if (this.desiredBgm && !this.muted && this.bgmVolume > 0 && !this.bgmTimer) {
        this.startBgmLoop(this.desiredBgm);
      }
      return true;
    } catch {
      return false;
    }
  }

  applySettings(settings = {}) {
    if (settings.bgmVolume !== undefined) {
      this.bgmVolume = clampVolume(settings.bgmVolume, this.bgmVolume);
    }
    if (settings.sfxVolume !== undefined) {
      this.sfxVolume = clampVolume(settings.sfxVolume, this.sfxVolume);
    }
    if (settings.muted !== undefined) {
      this.muted = Boolean(settings.muted);
    }

    this.syncGainNodes();

    if (this.muted || this.bgmVolume <= 0) {
      this.stopBgm();
    } else if (this.unlocked && this.desiredBgm && (!this.bgmTimer || this.currentBgm !== this.desiredBgm)) {
      this.startBgmLoop(this.desiredBgm);
    }
  }

  playBgm(trackId) {
    if (!trackId || !BGM_TRACKS[trackId]) return;
    this.desiredBgm = trackId;

    if (this.currentBgm === trackId && this.bgmTimer) {
      return;
    }

    if (!this.unlocked || this.muted || this.bgmVolume <= 0) {
      if (this.bgmTimer) {
        this.stopBgm();
      }
      return;
    }

    this.startBgmLoop(trackId);
  }

  startBgmLoop(trackId) {
    const track = BGM_TRACKS[trackId];
    const ctx = this.ensureContext();
    if (!track || !ctx || !this.unlocked || this.muted || this.bgmVolume <= 0) return;

    this.stopBgm();
    this.currentBgm = trackId;
    this.stepIndex = 0;

    const triggerStep = () => {
      if (!this.ctx || !this.unlocked || this.muted || this.bgmVolume <= 0) return;
      if (this.ctx.state === 'suspended') return;

      const idx = this.stepIndex % track.lead.length;
      const leadNote = track.lead[idx];
      const bassNote = track.bass[idx];
      const now = this.ctx.currentTime;

      if (leadNote && NOTE_FREQ[leadNote]) {
        this.scheduleTone({
          freq: NOTE_FREQ[leadNote],
          duration: (track.stepMs / 1000) * 0.72,
          type: track.leadType,
          gainNode: this.bgmGain,
          peak: 0.24,
          startTime: now
        });
      }
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.scheduleTone({
          freq: NOTE_FREQ[bassNote],
          duration: (track.stepMs / 1000) * 0.85,
          type: track.bassType,
          gainNode: this.bgmGain,
          peak: 0.18,
          startTime: now
        });
      }

      this.stepIndex = (this.stepIndex + 1) % track.lead.length;
    };

    triggerStep();
    this.bgmTimer = setInterval(triggerStep, track.stepMs);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.currentBgm = null;
  }

  scheduleTone({ freq, endFreq = null, duration = 0.12, type = 'square', gainNode, peak = 0.35, startTime = null }) {
    if (!this.ctx || !gainNode) return;
    try {
      const t0 = startTime ?? this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
      }

      env.gain.setValueAtTime(0.001, t0);
      env.gain.linearRampToValueAtTime(peak, t0 + 0.01);
      env.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

      osc.connect(env);
      env.connect(gainNode);
      this.activeOscillators.add(osc);
      osc.onended = () => {
        this.activeOscillators.delete(osc);
        try {
          osc.disconnect();
          env.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch {
      // Never crash game on audio error
    }
  }

  playSfx(sfxId) {
    this.lastSfx = sfxId;
    if (!this.unlocked || this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    switch (sfxId) {
      case 'click':
        this.scheduleTone({ freq: 660, endFreq: 880, duration: 0.045, type: 'square', gainNode: this.sfxGain, peak: 0.2, startTime: now });
        break;
      case 'timer-tick':
        this.scheduleTone({ freq: 920, duration: 0.055, type: 'square', gainNode: this.sfxGain, peak: 0.22, startTime: now });
        break;
      case 'time-up':
        this.scheduleTone({ freq: 520, endFreq: 220, duration: 0.26, type: 'sawtooth', gainNode: this.sfxGain, peak: 0.32, startTime: now });
        this.scheduleTone({ freq: 340, endFreq: 160, duration: 0.3, type: 'square', gainNode: this.sfxGain, peak: 0.25, startTime: now + 0.14 });
        break;
      case 'correct':
        this.scheduleTone({ freq: NOTE_FREQ.C5, duration: 0.09, type: 'square', gainNode: this.sfxGain, peak: 0.26, startTime: now });
        this.scheduleTone({ freq: NOTE_FREQ.E5, duration: 0.09, type: 'square', gainNode: this.sfxGain, peak: 0.26, startTime: now + 0.08 });
        this.scheduleTone({ freq: NOTE_FREQ.G5, duration: 0.18, type: 'square', gainNode: this.sfxGain, peak: 0.3, startTime: now + 0.16 });
        break;
      case 'wrong':
        this.scheduleTone({ freq: 240, endFreq: 180, duration: 0.14, type: 'sawtooth', gainNode: this.sfxGain, peak: 0.28, startTime: now });
        this.scheduleTone({ freq: 180, endFreq: 120, duration: 0.2, type: 'sawtooth', gainNode: this.sfxGain, peak: 0.28, startTime: now + 0.12 });
        break;
      case 'item-use':
        this.scheduleTone({ freq: 440, endFreq: 880, duration: 0.12, type: 'triangle', gainNode: this.sfxGain, peak: 0.35, startTime: now });
        this.scheduleTone({ freq: 660, endFreq: 1174, duration: 0.16, type: 'triangle', gainNode: this.sfxGain, peak: 0.3, startTime: now + 0.09 });
        break;
      case 'boss-hit':
        this.scheduleTone({ freq: 190, endFreq: 70, duration: 0.18, type: 'sawtooth', gainNode: this.sfxGain, peak: 0.42, startTime: now });
        this.scheduleTone({ freq: NOTE_FREQ.C5, duration: 0.08, type: 'square', gainNode: this.sfxGain, peak: 0.22, startTime: now + 0.06 });
        this.scheduleTone({ freq: NOTE_FREQ.G5, duration: 0.16, type: 'square', gainNode: this.sfxGain, peak: 0.26, startTime: now + 0.14 });
        break;
      case 'phase-unlock':
        [NOTE_FREQ.D4, NOTE_FREQ.G4, NOTE_FREQ.A4, NOTE_FREQ.D5].forEach((freq, i) => {
          this.scheduleTone({
            freq,
            duration: i === 3 ? 0.26 : 0.1,
            type: 'square',
            gainNode: this.sfxGain,
            peak: 0.26,
            startTime: now + i * 0.09
          });
        });
        break;
      case 'confetti':
        [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6, NOTE_FREQ.G5, NOTE_FREQ.C6].forEach((freq, i) => {
          this.scheduleTone({
            freq,
            duration: i === 5 ? 0.3 : 0.08,
            type: 'triangle',
            gainNode: this.sfxGain,
            peak: 0.32,
            startTime: now + i * 0.075
          });
        });
        break;
      default:
        break;
    }
  }

  getDebugState() {
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      bgmVolume: this.bgmVolume,
      sfxVolume: this.sfxVolume,
      desiredBgm: this.desiredBgm,
      currentBgm: this.currentBgm,
      lastSfx: this.lastSfx
    };
  }

  destroy() {
    this.stopBgm();
    this.unlocked = false;
    this.activeOscillators.forEach((osc) => {
      try {
        osc.stop?.();
        osc.disconnect?.();
      } catch {
        // Ignore cleanup errors
      }
    });
    this.activeOscillators.clear();
    if (this.ctx) {
      try {
        this.ctx.close?.()?.catch?.(() => {});
      } catch {
        // Ignore close errors
      }
      this.ctx = null;
      this.bgmGain = null;
      this.sfxGain = null;
    }
  }
}

/**
 * Chọn SFX chính khi chấm điểm vòng chơi, tránh phát chồng correct + phase-unlock ở Q5.
 */
export function resolveRoundGradedSfx(data = {}) {
  if (data.bossHit) return 'boss-hit';
  if (data.gateOpened) return 'phase-unlock';
  if (data.anyCorrect) return 'correct';
  if (data.anyLostLife) return 'wrong';
  return null;
}

/**
 * Xác định có phát SFX click mặc định cho nút được bấm hay không.
 */
export function shouldPlayDelegatedClickSfx(target) {
  const btn = target?.closest?.('.rpg-btn:not(:disabled)');
  if (!btn) return false;
  if (btn.matches?.('[data-setting="test-sfx"], [data-map="mute"]')) return false;
  return true;
}

export const audioEngine = new AudioEngine();
