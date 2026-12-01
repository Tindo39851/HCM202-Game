import { ENV } from '../config/env.js';

/**
 * Quản lý kênh đồng bộ realtime giữa /game và /host cùng trình duyệt
 * thông qua BroadcastChannel và lưu trữ bền vững trên LocalStorage.
 */
export class SyncChannel {
  constructor() {
    this.tabId = `tab-${Math.random().toString(36).slice(2, 10)}`;
    this.listeners = new Set();
    this.closed = false;
    this.channel =
      typeof BroadcastChannel !== 'undefined'
        ? new BroadcastChannel(ENV.syncChannelName)
        : null;

    if (this.channel) {
      this.channel.onmessage = (event) => {
        const msg = event.data;
        if (!msg || msg.sender === this.tabId) return;
        if (ENV.logSyncEvents) {
          console.debug('[SyncChannel] recv:', msg.type, msg);
        }
        this.listeners.forEach((fn) => fn(msg));
      };
    }

    this.onStorage = (event) => {
      if (event.key !== ENV.storageKey || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        this.listeners.forEach((fn) =>
          fn({ type: 'STATE_SNAPSHOT', sender: 'storage', state: parsed })
        );
      } catch {
        // Bỏ qua JSON lỗi
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', this.onStorage);
    }
  }

  loadState() {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(ENV.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  saveState(state) {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(ENV.storageKey, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  clearState() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(ENV.storageKey);
    } catch {
      // Bỏ qua
    }
  }

  post(type, payload = {}) {
    if (!this.channel || this.closed) return;
    const msg = {
      type,
      sender: this.tabId,
      timestamp: Date.now(),
      ...payload
    };
    if (ENV.logSyncEvents) {
      console.debug('[SyncChannel] send:', type, msg);
    }
    this.channel.postMessage(msg);
  }

  broadcastSnapshot(state) {
    this.post('STATE_SNAPSHOT', { state });
  }

  broadcastUIEvent(event, data = {}) {
    this.post('UI_EVENT', { event, data });
  }

  broadcastCommand(command) {
    this.post('HOST_COMMAND', { command });
  }

  broadcastCommandAck(commandId, state) {
    this.post('COMMAND_ACK', { commandId, state });
  }

  broadcastHeartbeat(role) {
    this.post('CONTROLLER_HEARTBEAT', { role });
  }

  broadcastControllerRelease(role) {
    this.post('CONTROLLER_RELEASE', { role });
  }

  requestSync() {
    this.post('SYNC_REQUEST');
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    if (this.channel) {
      this.channel.onmessage = null;
      this.channel.close();
      this.channel = null;
    }
    if (typeof window !== 'undefined' && this.onStorage) {
      window.removeEventListener('storage', this.onStorage);
    }
    this.listeners.clear();
  }
}
