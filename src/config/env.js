const metaEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const nodeEnv =
  typeof process !== 'undefined' && process && process.env ? process.env.NODE_ENV : undefined;

/**
 * Cấu hình môi trường runtime an toàn cho cả Vite (browser) và Node test runner.
 */
export const ENV = {
  appEnv: metaEnv.VITE_APP_ENV || nodeEnv || 'development',
  enableDebugTools: metaEnv.VITE_ENABLE_DEBUG_TOOLS === 'true',
  logSyncEvents: metaEnv.VITE_LOG_SYNC_EVENTS === 'true',
  syncChannelName: 'hcm202-socialism-quest',
  storageKey: 'hcm202_quest_state_v1'
};
