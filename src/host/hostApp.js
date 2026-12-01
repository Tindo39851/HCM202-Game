import '../styles/tokens.css';
import '../styles/host.css';
import { gameStore } from '../state/GameStore.js';
import { HostPanel } from './HostPanel.js';

/**
 * Entrypoint độc lập cho /host (không nạp Phaser 3 để tải tức thì trên laptop MC).
 */
export function mountHostApp(rootEl) {
  document.title = 'Host Console — HCM202: The Socialism Quest';
  gameStore.setRole('host');
  rootEl.innerHTML = `<div class="host-page"><div id="host-root"></div></div>`;
  const hostRoot = rootEl.querySelector('#host-root');
  const panel = new HostPanel(hostRoot, { mode: 'full', active: true });
  return {
    panel,
    destroy: () => {
      panel.destroy();
    }
  };
}
