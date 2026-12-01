import { getAssetUrlIfReady } from '../config/assetManifest.js';
import { escapeHtml } from '../utils/html.js';

/**
 * Render pixel icon khi asset đã sẵn sàng, ngược lại trả về emoji fallback an toàn.
 */
export function renderPixelIcon(assetKey, fallbackEmoji, alt, urlResolver = getAssetUrlIfReady) {
  const url = urlResolver(assetKey);
  if (!url) return fallbackEmoji;
  return `<img class="pixel-hud-icon" src="${escapeHtml(url)}" alt="${escapeHtml(alt)}" />`;
}

/**
 * Render dải mạng (❤️ / 🖤) dùng chung giữa QuestionOverlay, World Map, Phase Complete và Result.
 */
export function renderHeartsStrip(lives, maxLives = 3, urlResolver = getAssetUrlIfReady) {
  const safeMax = Math.max(0, Number(maxLives) || 3);
  const full = Math.max(0, Math.min(safeMax, Number(lives) || 0));
  const empty = Math.max(0, safeMax - full);
  const fullHtml = renderPixelIcon('icn-heart-full', '❤️', 'Heart', urlResolver);
  const emptyHtml = renderPixelIcon('icn-heart-empty', '🖤', 'Lost heart', urlResolver);
  return `${fullHtml.repeat(full)}${emptyHtml.repeat(empty)}`;
}
