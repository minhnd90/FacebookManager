import { createProfileRepository, type FacebookProfile } from './profileRepository';

export const FACEBOOK_FOLLOWERS_STORAGE_KEY = 'facebookFollowers';

const repository = createProfileRepository(FACEBOOK_FOLLOWERS_STORAGE_KEY);

export function upsertFollowers(profiles: readonly FacebookProfile[]): Promise<void> {
  return repository.upsert(profiles);
}

export function listFollowers(): Promise<FacebookProfile[]> {
  return repository.list();
}
