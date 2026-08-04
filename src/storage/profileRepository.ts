import { isFacebookProfile } from '../shared/value';
import { readStorageMap, enqueueStorageMapUpdate } from './objectMapRepository';
import type { FacebookProfile } from '../shared/profiles';

export type { FacebookProfile };

export interface ProfileRepository {
  upsert(profiles: readonly FacebookProfile[]): Promise<void>;
  list(): Promise<FacebookProfile[]>;
}

function mergeProfiles(existing: FacebookProfile | undefined, incoming: FacebookProfile): FacebookProfile {
  if (!existing || incoming.avatar) {
    return incoming;
  }

  return { ...incoming, avatar: existing.avatar };
}

export function createProfileRepository(storageKey: string): ProfileRepository {
  async function readProfiles(): Promise<FacebookProfile[]> {
    const profiles = await readStorageMap(storageKey, isFacebookProfile);
    return Object.values(profiles);
  }

  return {
    upsert(profiles: readonly FacebookProfile[]): Promise<void> {
      return enqueueStorageMapUpdate(storageKey, isFacebookProfile, (current) => {
        const next = { ...current };
        profiles.forEach((profile) => {
          next[profile.uid] = mergeProfiles(next[profile.uid], profile);
        });
        return next;
      });
    },
    async list(): Promise<FacebookProfile[]> {
      return readProfiles();
    },
  };
}
