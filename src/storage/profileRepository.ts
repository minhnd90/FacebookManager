import type { FacebookProfile } from '../shared/profiles';

export type { FacebookProfile };

export interface ProfileRepository {
  upsert(profiles: readonly FacebookProfile[]): Promise<void>;
  list(): Promise<FacebookProfile[]>;
}

function isFacebookProfile(value: unknown): value is FacebookProfile {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.uid === 'string'
    && typeof candidate.name === 'string'
    && typeof candidate.profileUrl === 'string'
    && (typeof candidate.avatar === 'string' || candidate.avatar === undefined);
}

function mergeProfiles(existing: FacebookProfile | undefined, incoming: FacebookProfile): FacebookProfile {
  if (!existing || incoming.avatar) {
    return incoming;
  }

  return { ...incoming, avatar: existing.avatar };
}

export function createProfileRepository(storageKey: string): ProfileRepository {
  let writeQueue: Promise<void> = Promise.resolve();

  async function readProfiles(): Promise<FacebookProfile[]> {
    const result = await chrome.storage.local.get(storageKey);
    const value = result[storageKey];
    return Array.isArray(value) ? value.filter(isFacebookProfile) : [];
  }

  async function persistProfiles(profiles: readonly FacebookProfile[]): Promise<void> {
    if (profiles.length === 0) {
      return;
    }

    const profilesByUid = new Map<string, FacebookProfile>();
    (await readProfiles()).forEach((profile) => profilesByUid.set(profile.uid, profile));
    profiles.forEach((profile) => {
      profilesByUid.set(profile.uid, mergeProfiles(profilesByUid.get(profile.uid), profile));
    });
    await chrome.storage.local.set({ [storageKey]: [...profilesByUid.values()] });
  }

  return {
    upsert(profiles: readonly FacebookProfile[]): Promise<void> {
      const pendingWrite = writeQueue.then(() => persistProfiles(profiles));
      writeQueue = pendingWrite.catch(() => undefined);
      return pendingWrite;
    },
    async list(): Promise<FacebookProfile[]> {
      return readProfiles();
    },
  };
}
