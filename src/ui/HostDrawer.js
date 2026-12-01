import '../styles/host.css';
import { HostPanel } from '../host/HostPanel.js';

/**
 * Host Drawer dự phòng mở bằng phím H trên màn hình /game.
 * Không chạy render hay timer interval khi đang đóng.
 */
export class HostDrawer {
  constructor(backdropEl) {
    this.backdropEl = backdropEl;
    this.isOpen = false;
    this.destroyed = false;
    this.backdropEl.innerHTML = `<div class="host-drawer-panel" id="drawer-host-mount"></div>`;
    const mount = this.backdropEl.querySelector('#drawer-host-mount');
    this.panel = new HostPanel(mount, {
      mode: 'drawer',
      active: false,
      onCloseDrawer: () => this.close()
    });

    this.onBackdropClick = (e) => {
      if (e.target === this.backdropEl) this.close();
    };
    this.backdropEl.addEventListener('click', this.onBackdropClick);

    this.onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        this.toggle();
      } else if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  open() {
    if (this.destroyed || this.isOpen) return;
    this.isOpen = true;
    this.backdropEl.classList.remove('hidden');
    this.panel.setActive(true);
  }

  close() {
    if (this.destroyed || !this.isOpen) return;
    this.isOpen = false;
    this.backdropEl.classList.add('hidden');
    this.panel.setActive(false);
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  getDebugMetrics() {
    return {
      isOpen: this.isOpen,
      ...this.panel.getMetrics()
    };
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.backdropEl.removeEventListener('click', this.onBackdropClick);
    window.removeEventListener('keydown', this.onKeyDown);
    this.panel.destroy();
  }
}
