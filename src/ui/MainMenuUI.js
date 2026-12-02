import { audioEngine } from '../audio/AudioEngine.js';
import {
  COUNTDOWN_PRESETS,
  MAX_COUNTDOWN_SECONDS,
  MIN_COUNTDOWN_SECONDS,
  sanitizeCountdownSeconds
} from '../config/constants.js';
import { gameStore } from '../state/GameStore.js';

/**
 * Render màn hình Main Menu kèm modal How to Play & Settings.
 */
export function renderMainMenu(
  root,
  state,
  { activeModal, setModal, confirmReset, setConfirmReset, onOpenHostDrawer }
) {
  const hasSaved = gameStore.hasSavedProgress();

  root.innerHTML = `
    <div class="menu-screen">
      <div class="rpg-panel menu-logo-card">
        <div class="menu-badge">GAME GIÁO DỤC TƯƠNG TÁC • 16:9 RPG</div>
        <h1 class="menu-title">HCM202: THE SOCIALISM QUEST</h1>
        <p class="menu-subtitle">Hành trình khám phá Tư tưởng Hồ Chí Minh về Chủ nghĩa xã hội</p>
      </div>

      <div class="menu-actions">
        <button class="rpg-btn" data-menu="start">${hasSaved ? '✏ Thiết lập / Ván mới' : '⚔ Start Adventure'}</button>
        ${hasSaved ? `<button class="rpg-btn emerald" data-menu="continue">▶ Continue Quest</button>` : ''}
        <button class="rpg-btn secondary" data-menu="how">📜 How to Play</button>
        <button class="rpg-btn secondary" data-menu="settings">⚙ Settings</button>
        <button class="rpg-btn secondary" data-menu="open-host">🎛 Mở Host (/host)</button>
      </div>

      <div class="menu-hint-footer">
        Mẹo MC: Mở <span class="kbd-pill">/host</span> trên laptop hoặc bấm phím <span class="kbd-pill">H</span> để bật Host Drawer
      </div>

      ${activeModal === 'how' ? renderHowToPlayModal() : ''}
      ${activeModal === 'settings' ? renderSettingsModal(state, confirmReset) : ''}
    </div>
  `;

  root.querySelector('[data-menu="start"]')?.addEventListener('click', () => {
    gameStore.openSetup();
  });
  root.querySelector('[data-menu="continue"]')?.addEventListener('click', () => {
    gameStore.continueGame();
  });
  root.querySelector('[data-menu="how"]')?.addEventListener('click', () => {
    setModal('how');
  });
  root.querySelector('[data-menu="settings"]')?.addEventListener('click', () => {
    setModal('settings');
  });
  root.querySelector('[data-menu="open-host"]')?.addEventListener('click', () => {
    window.open('/host', 'hcm202-host-window');
  });
  root.querySelector('[data-modal-close]')?.addEventListener('click', () => {
    setModal(null);
  });
  root.querySelector('[data-setting="open-drawer"]')?.addEventListener('click', () => {
    setModal(null);
    onOpenHostDrawer?.();
  });
  root.querySelector('[data-setting="mute"]')?.addEventListener('change', (e) => {
    audioEngine.unlock();
    gameStore.updateSettings({ muted: e.target.checked });
  });
  const bgmInput = root.querySelector('[data-setting="bgm-volume"]');
  const bgmValueLabel = root.querySelector('[data-setting="bgm-volume-label"]');
  bgmInput?.addEventListener('input', (e) => {
    const val = Number(e.target.value) / 100;
    if (bgmValueLabel) bgmValueLabel.textContent = `${e.target.value}%`;
    audioEngine.unlock();
    audioEngine.applySettings({ bgmVolume: val });
  });
  bgmInput?.addEventListener('change', (e) => {
    gameStore.updateSettings({ bgmVolume: Number(e.target.value) / 100 });
  });

  const sfxInput = root.querySelector('[data-setting="sfx-volume"]');
  const sfxValueLabel = root.querySelector('[data-setting="sfx-volume-label"]');
  sfxInput?.addEventListener('input', (e) => {
    const val = Number(e.target.value) / 100;
    if (sfxValueLabel) sfxValueLabel.textContent = `${e.target.value}%`;
    audioEngine.unlock();
    audioEngine.applySettings({ sfxVolume: val });
  });
  sfxInput?.addEventListener('change', (e) => {
    gameStore.updateSettings({ sfxVolume: Number(e.target.value) / 100 });
  });

  root.querySelector('[data-setting="test-sfx"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioEngine.unlock();
    audioEngine.playSfx('correct');
  });

  const applyCustomCountdown = () => {
    const defInput = root.querySelector('[data-setting="default-countdown"]');
    const presInput = root.querySelector('[data-setting="presentation-countdown"]');
    gameStore.updateSettings({
      defaultCountdownSeconds: sanitizeCountdownSeconds(defInput?.value, null),
      presentationCountdownSeconds: sanitizeCountdownSeconds(presInput?.value, null)
    });
  };

  root.querySelectorAll('[data-setting-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = btn.getAttribute('data-setting-preset');
      const nextDef = raw === '' ? null : sanitizeCountdownSeconds(raw, null);
      gameStore.updateSettings({ defaultCountdownSeconds: nextDef });
    });
  });
  root.querySelector('[data-setting="apply-countdown"]')?.addEventListener('click', applyCustomCountdown);
  root.querySelector('[data-setting="default-countdown"]')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyCustomCountdown();
    }
  });
  root.querySelector('[data-setting="presentation-countdown"]')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyCustomCountdown();
    }
  });

  root.querySelector('[data-setting="ask-reset"]')?.addEventListener('click', () => {
    setConfirmReset(true);
  });
  root.querySelector('[data-setting="cancel-reset"]')?.addEventListener('click', () => {
    setConfirmReset(false);
  });
  root.querySelector('[data-setting="confirm-reset"]')?.addEventListener('click', () => {
    gameStore.resetGame();
    setConfirmReset(false);
    setModal(null);
  });
}

function renderHowToPlayModal() {
  return `
    <div class="modal-backdrop">
      <div class="rpg-panel modal-card">
        <div class="modal-header">
          <h2>📜 Hướng dẫn chơi trên lớp</h2>
          <button class="rpg-btn secondary" data-modal-close>Đóng</button>
        </div>
        <ul style="line-height: 1.65; padding-left: 20px; margin: 0;">
          <li>Chia lớp thành <strong>3–5 đội</strong>, mỗi đội có <strong>3 mạng (❤️)</strong> và <strong>4 vật phẩm</strong> dùng 1 lần/loại.</li>
          <li>Khi câu hỏi hiện trên máy chiếu, các đội thảo luận và giơ bảng <strong>A/B/C/D</strong> hoặc bảng viết nhỏ.</li>
          <li>MC điều khiển đồng hồ và nhập kết quả từng đội trên cửa sổ <strong>/host</strong> (hoặc bấm phím <strong>H</strong>).</li>
          <li>Trả lời đúng trong <strong>5 giây đầu</strong> nhận <strong>+50 bonus</strong> (trừ khi dùng Knowledge Scroll).</li>
          <li>Đội hết mạng vẫn tiếp tục chơi đến cuối; đội có tổng điểm cao nhất sau Phase 05 giành chiến thắng!</li>
        </ul>
      </div>
    </div>
  `;
}

function renderSettingsModal(state, confirmReset) {
  const bgmPct = Math.round((state.settings?.bgmVolume ?? 0.4) * 100);
  const sfxPct = Math.round((state.settings?.sfxVolume ?? 0.7) * 100);
  const defSec = state.settings?.defaultCountdownSeconds ?? null;
  const presSec = state.settings?.presentationCountdownSeconds ?? null;

  return `
    <div class="modal-backdrop">
      <div class="rpg-panel modal-card">
        <div class="modal-header">
          <h2>⚙ Cài đặt & Quản trò</h2>
          <button class="rpg-btn secondary" data-modal-close>Đóng</button>
        </div>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
            <input type="checkbox" data-setting="mute" ${state.settings.muted ? 'checked' : ''} />
            Tắt toàn bộ âm thanh (Mute)
          </label>
          <div class="settings-slider-row">
            <span>Nhạc nền (BGM): <strong data-setting="bgm-volume-label">${bgmPct}%</strong></span>
            <input type="range" min="0" max="100" step="5" value="${bgmPct}" data-setting="bgm-volume" />
          </div>
          <div class="settings-slider-row">
            <span>Hiệu ứng (SFX): <strong data-setting="sfx-volume-label">${sfxPct}%</strong></span>
            <input type="range" min="0" max="100" step="5" value="${sfxPct}" data-setting="sfx-volume" />
          </div>
          <div class="settings-timer-box">
            <div class="settings-timer-head">
              <span>⏱ Thời gian đếm ngược:</span>
              <strong>${defSec ? `Cố định ${defSec}s / câu` : 'Theo từng câu (15–35s)'}</strong>
            </div>
            <div class="settings-timer-presets">
              <button class="rpg-btn secondary settings-mini-btn ${defSec === null ? 'active' : ''}" data-setting-preset="">Theo từng câu</button>
              ${COUNTDOWN_PRESETS.map(
                (s) =>
                  `<button class="rpg-btn secondary settings-mini-btn ${defSec === s ? 'active' : ''}" data-setting-preset="${s}">${s}s</button>`
              ).join('')}
            </div>
            <div class="settings-timer-inputs">
              <label>
                Mỗi câu (giây):
                <input type="number" class="settings-number-input" min="${MIN_COUNTDOWN_SECONDS}" max="${MAX_COUNTDOWN_SECONDS}" step="1" placeholder="Mặc định" value="${defSec ?? ''}" data-setting="default-countdown" />
              </label>
              <label>
                Lượt nói Q25 (giây):
                <input type="number" class="settings-number-input" min="${MIN_COUNTDOWN_SECONDS}" max="${MAX_COUNTDOWN_SECONDS}" step="1" placeholder="30" value="${presSec ?? ''}" data-setting="presentation-countdown" />
              </label>
              <button class="rpg-btn secondary settings-mini-btn" data-setting="apply-countdown">Áp dụng</button>
            </div>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
            <button class="rpg-btn secondary" data-setting="test-sfx">🔊 Thử âm thanh</button>
            <button class="rpg-btn secondary" data-setting="open-drawer">Bật Host Drawer (Phím H)</button>
            ${
              confirmReset
                ? `<button class="rpg-btn danger" data-setting="confirm-reset">✔ Xác nhận xóa toàn bộ</button>
                   <button class="rpg-btn secondary" data-setting="cancel-reset">Hủy</button>`
                : `<button class="rpg-btn danger" data-setting="ask-reset">Xóa tiến trình lưu (Reset)</button>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}
