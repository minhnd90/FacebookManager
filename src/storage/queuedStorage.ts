type StorageUpdater<T> = (current: T | undefined) => T | undefined;

type PendingUpdater = (current: unknown) => unknown | undefined;

type PendingResolver = () => void;

const FLUSH_DELAY_MS = 50;

export function createStorageWriteScheduler() {
  const pendingUpdaters = new Map<string, PendingUpdater[]>();
  const pendingResolvers = new Map<string, PendingResolver[]>();
  let flushTimer: number | undefined;

  function scheduleFlush(): void {
    if (flushTimer !== undefined) {
      return;
    }

    flushTimer = globalThis.setTimeout(async () => {
      flushTimer = undefined;
      const keys = Array.from(pendingUpdaters.keys());
      if (keys.length === 0) {
        return;
      }

      const currentValues = await chrome.storage.local.get(keys);
      const writes: Record<string, unknown> = {};

      for (const key of keys) {
        let value = currentValues[key];
        const updaters = pendingUpdaters.get(key)!;
        pendingUpdaters.delete(key);

        for (const updater of updaters) {
          value = updater(value);
        }

        if (value !== undefined) {
          writes[key] = value;
        }
      }

      const resolvers = Array.from(pendingResolvers.entries());
      pendingResolvers.clear();

      try {
        if (Object.keys(writes).length > 0) {
          await chrome.storage.local.set(writes);
        }
      } catch (error) {
        console.warn('[Facebook Manager] Storage flush failed.', error);
      } finally {
        for (const [, callbacks] of resolvers) {
          callbacks.forEach((resolve) => resolve());
        }
      }
    }, FLUSH_DELAY_MS);
  }

  return {
    enqueueWrite<T>(storageKey: string, updater: StorageUpdater<T>): Promise<void> {
      return new Promise((resolve) => {
        const updaters = pendingUpdaters.get(storageKey) ?? [];
        updaters.push((current: unknown) => updater(current as T));
        pendingUpdaters.set(storageKey, updaters);

        const resolvers = pendingResolvers.get(storageKey) ?? [];
        resolvers.push(resolve);
        pendingResolvers.set(storageKey, resolvers);

        scheduleFlush();
      });
    },
  };
}
