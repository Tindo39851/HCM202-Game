import { DEFAULT_TEAM_COLORS, MAX_TEAMS, MIN_TEAMS } from '../config/constants.js';
import { gameStore } from '../state/GameStore.js';
import { escapeHtml } from '../utils/html.js';

/**
 * Render màn hình thiết lập 3-5 đội.
 * Nếu đã có phiên chơi đang hoạt động: mặc định cho ĐỔI TÊN ĐỘI (giữ nguyên điểm/mạng/vật phẩm);
 * chỉ tạo ván mới (xóa điểm cũ) khi người điều khiển xác nhận rõ ràng.
 */
export function renderSetupModal(root, state) {
  const hasActive = Boolean(state.hasActiveSession && state.teams.length >= MIN_TEAMS);
  let newGameMode = !hasActive;
  let confirmingNewGame = false;
  let draftCount = Math.min(MAX_TEAMS, Math.max(MIN_TEAMS, state.teams.length || 4));
  let draftNames = Array.from({ length: MAX_TEAMS }, (_, i) =>
    state.teams[i]?.name || `Đội ${i + 1}`
  );

  const draw = () => {
    const activeCount = hasActive && !newGameMode ? state.teams.length : draftCount;

    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="rpg-panel modal-card">
          <div class="modal-header">
            <h2>${hasActive && !newGameMode ? '✏️ Đổi tên đội (Giữ nguyên tiến trình)' : `🛡 Thiết lập đội chơi (${MIN_TEAMS}–${MAX_TEAMS} đội)`}</h2>
            <button class="rpg-btn secondary" data-setup="back">Quay lại</button>
          </div>

          ${
            hasActive && !newGameMode
              ? `<div class="hint-banner" style="margin-bottom: 12px;">
                  Đang có ván chơi (${state.teams.length} đội). Đổi tên tại đây sẽ <strong>giữ nguyên điểm, mạng và vật phẩm</strong>.
                </div>`
              : `
                <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                  <span>Số lượng đội:</span>
                  ${[3, 4, 5]
                    .map(
                      (n) => `
                    <button class="rpg-btn ${draftCount === n ? '' : 'secondary'}" data-team-count="${n}">${n} Đội</button>
                  `
                    )
                    .join('')}
                </div>
              `
          }

          <div class="setup-grid">
            ${Array.from({ length: activeCount }, (_, i) => {
              const color = state.teams[i]?.color || DEFAULT_TEAM_COLORS[i];
              return `
                <div class="team-input-card">
                  <span class="team-color-dot" style="background: ${escapeHtml(color)};"></span>
                  <input type="text" maxlength="24" data-team-idx="${i}" value="${escapeHtml(draftNames[i])}" placeholder="Đội ${i + 1}" />
                </div>
              `;
            }).join('')}
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
            ${
              hasActive && !newGameMode
                ? confirmingNewGame
                  ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                      <span style="font-size:13px; color:#ff9e9e;">Xóa điểm hiện tại để tạo ván mới?</span>
                      <button class="rpg-btn danger" data-setup="confirm-new-mode">Xác nhận tạo ván mới</button>
                      <button class="rpg-btn secondary" data-setup="cancel-new-mode">Hủy</button>
                    </div>`
                  : `<button class="rpg-btn danger" data-setup="ask-new-mode">🔄 Tạo ván mới (Xóa điểm cũ)</button>`
                : `<span></span>`
            }
            <div style="display: flex; gap: 10px;">
              ${
                hasActive && !newGameMode
                  ? `<button class="rpg-btn emerald" data-setup="save-rename">💾 Lưu tên đội (Giữ nguyên điểm)</button>`
                  : `<button class="rpg-btn emerald" data-setup="confirm-start">Vào Bản đồ Thế giới ▶</button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelector('[data-setup="back"]')?.addEventListener('click', () => {
      if (hasActive) {
        gameStore.continueGame();
      } else {
        gameStore.goToMenu();
      }
    });

    root.querySelectorAll('[data-team-count]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftCount = Number(btn.getAttribute('data-team-count'));
        draw();
      });
    });

    root.querySelectorAll('[data-team-idx]').forEach((input) => {
      input.addEventListener('input', () => {
        const idx = Number(input.getAttribute('data-team-idx'));
        draftNames[idx] = input.value;
      });
    });

    root.querySelector('[data-setup="ask-new-mode"]')?.addEventListener('click', () => {
      confirmingNewGame = true;
      draw();
    });

    root.querySelector('[data-setup="cancel-new-mode"]')?.addEventListener('click', () => {
      confirmingNewGame = false;
      draw();
    });

    root.querySelector('[data-setup="confirm-new-mode"]')?.addEventListener('click', () => {
      newGameMode = true;
      confirmingNewGame = false;
      draw();
    });

    root.querySelector('[data-setup="save-rename"]')?.addEventListener('click', () => {
      const updates = state.teams.map((t, i) => ({
        id: t.id,
        name: draftNames[i]?.trim() || t.name,
        color: t.color
      }));
      gameStore.renameTeams(updates);
    });

    root.querySelector('[data-setup="confirm-start"]')?.addEventListener('click', () => {
      const configs = Array.from({ length: draftCount }, (_, i) => ({
        name: draftNames[i]?.trim() || `Đội ${i + 1}`,
        color: DEFAULT_TEAM_COLORS[i]
      }));
      gameStore.setupTeams(configs);
    });
  };

  draw();
}
