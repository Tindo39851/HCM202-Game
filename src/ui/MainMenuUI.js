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
    gameStore.updateSettings({ muted: e.target.checked });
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
          <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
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
