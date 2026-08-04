import { createProfileRepository, type FacebookProfile } from './profileRepository';

export const FACEBOOK_FRIENDS_STORAGE_KEY = 'facebookFriends';

const repository = createProfileRepository(FACEBOOK_FRIENDS_STORAGE_KEY);

export type { FacebookProfile };

export function upsertFriends(profiles: readonly FacebookProfile[]): Promise<void> {
  return repository.upsert(profiles);
}

export function listFriends(): Promise<FacebookProfile[]> {
  return repository.list();
}
