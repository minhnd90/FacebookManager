import { isRecord } from '../shared/value';
import { createStorageWriteScheduler } from './queuedStorage';

const storageScheduler = createStorageWriteScheduler();

function normalizeStorageMap<T>(current: unknown, validator: (value: unknown) => value is T): Record<string, T> {
  if (!isRecord(current)) {
    return {};
  }

  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(current)) {
    if (validator(value)) {
      result[key] = value;
    }
  }

  return result;
}

export async function readStorageMap<T>(
  storageKey: string,
  validator: (value: unknown) => value is T,
): Promise<Record<string, T>> {
  const result = await chrome.storage.local.get(storageKey);
  return normalizeStorageMap(result[storageKey], validator);
}

export function enqueueStorageMapUpdate<T>(
  storageKey: string,
  validator: (value: unknown) => value is T,
  updater: (current: Record<string, T>) => Record<string, T>,
): Promise<void> {
  return storageScheduler.enqueueWrite<Record<string, T>>(storageKey, (current) => {
    const map = normalizeStorageMap(current, validator);
    return updater(map);
  });
}
