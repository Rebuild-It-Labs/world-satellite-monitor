/**
 * Client-Side Load Balancing & Stream Lifecycle Manager
 * ------------------------------------------------------------------------------------------------
 * Coordinates multi-source real-time monitoring streams, AbortController request cancellation,
 * interval timer clearance, circular FIFO memory buffers, and Page Visibility throttling.
 */

/**
 * Bounded FIFO Ring Buffer
 * Enforces strict capacity limits on event feeds, coordinate traces, and telemetry logs,
 * preventing progressive JavaScript heap growth in 24/7 client monitoring sessions.
 */
export class FIFORingBuffer {
  constructor(capacity = 50) {
    this.capacity = Math.max(1, capacity);
    this.items = [];
  }

  /**
   * Push an item to the front of the buffer, truncating oldest items beyond capacity.
   * @param {*} item 
   * @returns {Array} The items array
   */
  push(item) {
    this.items.unshift(item);
    if (this.items.length > this.capacity) {
      this.items.length = this.capacity; // O(1) truncation
    }
    return this.items;
  }

  clear() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  get latest() {
    return this.items[0] || null;
  }

  toArray() {
    return [...this.items];
  }
}

/**
 * StreamResource
 * Encapsulates an individual data feed (HTTP polling, WebSocket, EventSource, or kinematic model)
 * with strict lifecycle states ('idle', 'active', 'paused', 'stopped', 'error'),
 * AbortController in-flight cancellation, and exponential backoff on error.
 */
export class StreamResource {
  constructor(config = {}) {
    this.id = config.id || `res-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    this.themeId = config.themeId || 'general';
    this.name = config.name || this.id;
    this.type = config.type || 'HTTP_POLL'; // 'HTTP_POLL' | 'WEBSOCKET' | 'EVENT_SOURCE' | 'STATIC_MODEL'
    this.endpoint = config.endpoint || null;
    this.intervalMs = config.intervalMs || 15000;
    this.retryTimeoutsMs = config.retryTimeoutsMs || [6000, 12000, 18000];
    this.retryCooldownMs = config.retryCooldownMs ?? 10000;
    this.timeoutMs = this.retryTimeoutsMs[0];
    this.maxBufferItems = config.maxBufferItems || 50;
    this.fetchFn = config.fetchFn || null;
    this.fallbackFn = config.fallbackFn || null;

    this.state = 'idle'; // 'idle' | 'active' | 'paused' | 'stopped' | 'error'
    this.enabled = config.enabledByDefault ?? true;
    this.abortController = null;
    this.timerId = null;
    this.cooldownTimerId = null;
    this.cooldownResolve = null;
    this.ws = null;
    this.eventSource = null;
    this.listeners = new Set();
    this.statusListeners = new Set();
    this.ringBuffer = new FIFORingBuffer(this.maxBufferItems);
    this.failureCount = 0;
    this.attemptCount = 0;
    this.maxRetriesReached = false;
    this.retryStatus = 'idle';
    this.lastFetchedAt = 0;
    this.lastLatencyMs = null;
    this.lastError = null;
    this.hasSettledInitial = false;
    this.isFallback = false;
  }

  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    // If we already have items in buffer, immediately inform listener
    if (this.ringBuffer.size > 0) {
      try {
        listener(this.ringBuffer.toArray(), this.ringBuffer.latest);
      } catch (err) {
        console.error(`[StreamResource:${this.id}] Listener initial call error:`, err);
      }
    }
    return () => this.listeners.delete(listener);
  }

  subscribeStatus(listener) {
    if (typeof listener !== 'function') return () => {};
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  _emitStatus() {
    const snapshot = {
      id: this.id,
      name: this.name,
      state: this.state,
      attemptCount: this.attemptCount,
      maxAttempts: this.retryTimeoutsMs.length,
      retryStatus: this.retryStatus,
      maxRetriesReached: this.maxRetriesReached,
      hasSettledInitial: this.hasSettledInitial,
      lastError: this.lastError,
    };
    for (const listener of this.statusListeners) {
      try {
        listener(snapshot);
      } catch {}
    }
  }

  notify(data, isFallback = false) {
    this.hasSettledInitial = true;
    this.isFallback = isFallback;
    const entry = {
      timestamp: Date.now(),
      data,
      isFallback,
      latencyMs: this.lastLatencyMs,
    };
    this.ringBuffer.push(entry);
    const items = this.ringBuffer.toArray();
    for (const listener of this.listeners) {
      try {
        listener(items, entry);
      } catch (err) {
        console.error(`[StreamResource:${this.id}] Listener notification error:`, err);
      }
    }
  }

  async start() {
    if (!this.enabled) {
      this.state = 'stopped';
      return;
    }
    if (this.state === 'active') return;

    this.state = 'active';
    this.failureCount = 0;
    this.attemptCount = 0;
    this.maxRetriesReached = false;
    this.lastError = null;

    if (this.type === 'HTTP_POLL' || this.type === 'ONE_SHOT') {
      const ok = await this._executePollWithRetries();
      if (ok && this.type === 'HTTP_POLL' && this.state === 'active') {
        this._scheduleNextPoll();
      }
    } else if (this.type === 'WEBSOCKET') {
      this._connectWebSocket();
    } else if (this.type === 'EVENT_SOURCE') {
      this._connectEventSource();
    } else if (this.type === 'STATIC_MODEL') {
      if (typeof this.fallbackFn === 'function') {
        this.lastLatencyMs = 0;
        this.notify(this.fallbackFn(), true);
      } else {
        this.hasSettledInitial = true;
      }
    }
  }

  pause() {
    if (this.state !== 'active') return;
    this.state = 'paused';
    this._abortInFlight();
    this._clearTimer();
  }

  async resume() {
    if (this.state !== 'paused' || !this.enabled) return;
    return this.start();
  }

  stop() {
    this.state = 'stopped';
    this._abortInFlight();
    this._clearTimer();
    this._teardownSockets();
  }

  destroy() {
    this.stop();
    this.listeners.clear();
    this.ringBuffer.clear();
    this.state = 'idle';
  }

  _abortInFlight() {
    if (this.abortController) {
      try {
        this.abortController.abort('RESOURCE_STOPPED_OR_PAUSED');
      } catch {}
      this.abortController = null;
    }
  }

  _clearTimer() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.cooldownTimerId) {
      clearTimeout(this.cooldownTimerId);
      this.cooldownTimerId = null;
    }
    if (this.cooldownResolve) {
      this.cooldownResolve();
      this.cooldownResolve = null;
    }
  }

  _waitCooldown(ms) {
    return new Promise((resolve) => {
      this.cooldownResolve = resolve;
      this.cooldownTimerId = setTimeout(() => {
        this.cooldownTimerId = null;
        this.cooldownResolve = null;
        resolve();
      }, ms);
    });
  }

  _teardownSockets() {
    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.onmessage = null;
        this.ws.close(1000, 'RESOURCE_STOPPED');
      } catch {}
      this.ws = null;
    }
    if (this.eventSource) {
      try {
        this.eventSource.onerror = null;
        this.eventSource.onmessage = null;
        this.eventSource.close();
      } catch {}
      this.eventSource = null;
    }
  }

  async _executePollWithRetries() {
    for (let idx = 0; idx < this.retryTimeoutsMs.length; idx++) {
      if (this.state !== 'active' || !this.enabled) return false;

      this.attemptCount = idx + 1;
      this.retryStatus = 'fetching';
      this._emitStatus();

      const succeeded = await this._executeSinglePoll(this.retryTimeoutsMs[idx]);
      if (succeeded) {
        this.retryStatus = 'settled';
        this._emitStatus();
        return true;
      }

      if (this.state !== 'active' || !this.enabled) return false;

      if (idx < this.retryTimeoutsMs.length - 1) {
        this.retryStatus = 'cooldown';
        this._emitStatus();
        await this._waitCooldown(this.retryCooldownMs);
      }
    }

    // All 3 attempts failed: engage fallback once, then stop sending requests
    if (this.state !== 'active' || !this.enabled) return false;
    this.maxRetriesReached = true;
    this.retryStatus = 'stopped';
    if (typeof this.fallbackFn === 'function') {
      try {
        const fallbackData = this.fallbackFn();
        this.notify(fallbackData, true);
      } catch (fbErr) {
        this.hasSettledInitial = true;
        console.warn(`[StreamResource:${this.id}] Fallback generator error:`, fbErr);
      }
    } else {
      this.hasSettledInitial = true;
    }
    this.stop();
    this._emitStatus();
    return false;
  }

  async _executeSinglePoll(timeoutMs = 6000) {
    if (this.state !== 'active' || !this.enabled) return false;

    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.abortController = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      try {
        this.abortController?.abort('REQUEST_TIMEOUT');
      } catch {}
    }, timeoutMs);

    try {
      let result;
      let usedFallback = false;
      if (typeof this.fetchFn === 'function') {
        result = await this.fetchFn(this.abortController.signal);
        if (this.state !== 'active' || !this.enabled) return false;
      } else if (this.endpoint && typeof fetch === 'function') {
        const response = await fetch(this.endpoint, {
          signal: this.abortController.signal,
          headers: { Accept: 'application/json, text/plain, */*' },
        });
        if (this.state !== 'active' || !this.enabled) return false;
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        result = await response.json();
        if (this.state !== 'active' || !this.enabled) return false;
      } else if (typeof this.fallbackFn === 'function') {
        result = this.fallbackFn();
        usedFallback = true;
      }

      if (this.state !== 'active' || !this.enabled) return false;

      const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.lastLatencyMs = Math.max(0, Math.round(endedAt - startedAt));
      this.failureCount = 0;
      this.lastFetchedAt = Date.now();
      this.lastError = null;
      if (result !== undefined && result !== null) {
        this.notify(result, usedFallback);
      } else {
        this.hasSettledInitial = true;
      }
      return true;
    } catch (err) {
      if (!timedOut && (err?.name === 'AbortError' || err?.message?.includes('aborted'))) {
        // Clean intentional teardown, do not treat as retryable error
        return false;
      }
      if (this.state !== 'active' || !this.enabled) return false;
      const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      this.lastLatencyMs = Math.max(0, Math.round(endedAt - startedAt));
      this.failureCount++;
      this.lastError = timedOut ? `Timeout (${timeoutMs / 1000}s)` : (err?.message || 'Poll error');
      return false;
    } finally {
      clearTimeout(timeoutId);
      this.abortController = null;
    }
  }

  _scheduleNextPoll() {
    if (this.state !== 'active' || !this.enabled || this.maxRetriesReached) return;

    const delay = this.intervalMs;
    this.timerId = setTimeout(async () => {
      const ok = await this._executePollWithRetries();
      if (ok && this.state === 'active' && this.enabled) {
        this._scheduleNextPoll();
      }
    }, delay);
  }

  _connectWebSocket() {
    this._teardownSockets();
    if (typeof WebSocket === 'undefined' || !this.endpoint) {
      if (typeof this.fallbackFn === 'function') {
        this.notify(this.fallbackFn());
      }
      return;
    }

    try {
      this.ws = new WebSocket(this.endpoint);
      this.ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          this.notify(parsed);
        } catch {}
      };
      this.ws.onerror = (err) => {
        this.lastError = 'WebSocket error';
        if (typeof this.fallbackFn === 'function') {
          this.notify(this.fallbackFn());
        }
      };
      this.ws.onclose = () => {
        if (this.state === 'active' && this.enabled) {
          this.timerId = setTimeout(() => this._connectWebSocket(), 5000);
        }
      };
    } catch (err) {
      this.lastError = err.message;
      if (typeof this.fallbackFn === 'function') {
        this.notify(this.fallbackFn());
      }
    }
  }

  _connectEventSource() {
    this._teardownSockets();
    if (typeof EventSource === 'undefined' || !this.endpoint) {
      if (typeof this.fallbackFn === 'function') {
        this.notify(this.fallbackFn());
      }
      return;
    }

    try {
      this.eventSource = new EventSource(this.endpoint);
      this.eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          this.notify(parsed);
        } catch {}
      };
      this.eventSource.onerror = () => {
        if (this.state !== 'active') {
          this._teardownSockets();
        }
      };
    } catch (err) {
      this.lastError = err.message;
      if (typeof this.fallbackFn === 'function') {
        this.notify(this.fallbackFn());
      }
    }
  }
}

/**
 * StreamLifecycleManager
 * Master coordinator managing all stream resources across thematic categories,
 * handling batch toggles, Page Visibility API integration, and staggered resumption.
 */
export class StreamLifecycleManager {
  constructor() {
    this.resources = new Map(); // id -> StreamResource
    this.themeMap = new Map();  // themeId -> Set<resourceId>
    this.isTabVisible = true;
    this.isUserActive = true;
    this._visibilityHandler = null;
    this._staggerTimeouts = new Set();
  }

  _clearStaggerTimeouts() {
    for (const timerId of this._staggerTimeouts) {
      clearTimeout(timerId);
    }
    this._staggerTimeouts.clear();
  }

  registerResource(config) {
    if (!config || !config.id) throw new Error('Resource config must include an id');
    if (this.resources.has(config.id)) {
      return this.resources.get(config.id);
    }
    const stream = new StreamResource(config);
    this.resources.set(stream.id, stream);

    const themeId = stream.themeId || 'general';
    if (!this.themeMap.has(themeId)) {
      this.themeMap.set(themeId, new Set());
    }
    this.themeMap.get(themeId).add(stream.id);
    return stream;
  }

  getResource(id) {
    return this.resources.get(id) || null;
  }

  getAllResources() {
    return Array.from(this.resources.values());
  }

  getResourcesForTheme(themeId) {
    const ids = this.themeMap.get(themeId);
    if (!ids) return [];
    return Array.from(ids).map((id) => this.resources.get(id)).filter(Boolean);
  }

  toggleResource(resourceId, enabled) {
    const stream = this.resources.get(resourceId);
    if (!stream) return;
    stream.enabled = enabled;
    if (enabled) {
      if (this.isTabVisible && this.isUserActive) {
        stream.start();
      }
    } else {
      stream.stop();
    }
  }

  toggleTheme(themeId, enabled) {
    const resourceIds = this.themeMap.get(themeId);
    if (!resourceIds) return;
    if (!enabled) {
      this._clearStaggerTimeouts();
    }
    let staggerDelay = 0;

    for (const rId of resourceIds) {
      const stream = this.resources.get(rId);
      if (!stream) continue;
      stream.enabled = enabled;
      if (enabled) {
        if (this.isTabVisible && this.isUserActive) {
          // Staggered startup (150ms delay) to avoid network thundering herd
          const timerId = setTimeout(() => {
            this._staggerTimeouts.delete(timerId);
            if (stream.enabled && this.isTabVisible) {
              stream.start();
            }
          }, staggerDelay);
          this._staggerTimeouts.add(timerId);
          staggerDelay += 150;
        }
      } else {
        stream.stop();
      }
    }
  }

  pauseAll() {
    this._clearStaggerTimeouts();
    for (const stream of this.resources.values()) {
      stream.pause();
    }
  }

  resumeAll() {
    this._clearStaggerTimeouts();
    let staggerDelay = 0;
    for (const stream of this.resources.values()) {
      if (stream.enabled) {
        const timerId = setTimeout(() => {
          this._staggerTimeouts.delete(timerId);
          if (stream.enabled && this.isTabVisible) {
            stream.resume();
          }
        }, staggerDelay);
        this._staggerTimeouts.add(timerId);
        staggerDelay += 150;
      }
    }
  }

  stopAll() {
    this._clearStaggerTimeouts();
    for (const stream of this.resources.values()) {
      stream.stop();
    }
  }

  setupVisibilityListener() {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
      return () => {};
    }

    this._visibilityHandler = () => {
      if (document.visibilityState === 'hidden') {
        this.isTabVisible = false;
        this.pauseAll();
      } else if (document.visibilityState === 'visible') {
        this.isTabVisible = true;
        this.resumeAll();
      }
    };

    document.addEventListener('visibilitychange', this._visibilityHandler);
    return () => {
      if (this._visibilityHandler) {
        document.removeEventListener('visibilitychange', this._visibilityHandler);
        this._visibilityHandler = null;
      }
    };
  }

  destroy() {
    this._clearStaggerTimeouts();
    if (this._visibilityHandler && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._visibilityHandler);
      this._visibilityHandler = null;
    }
    for (const stream of this.resources.values()) {
      stream.destroy();
    }
    this.resources.clear();
    this.themeMap.clear();
  }
}

// Global default singleton instance for unified app access
export const globalResourceManager = new StreamLifecycleManager();
