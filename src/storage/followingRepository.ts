import { createProfileRepository, type FacebookProfile } from './profileRepository';

export const FACEBOOK_FOLLOWING_STORAGE_KEY = 'facebookFollowing';

const repository = createProfileRepository(FACEBOOK_FOLLOWING_STORAGE_KEY);

export function upsertFollowing(profiles: readonly FacebookProfile[]): Promise<void> {
  return repository.upsert(profiles);
}

export function listFollowing(): Promise<FacebookProfile[]> {
  return repository.list();
}
