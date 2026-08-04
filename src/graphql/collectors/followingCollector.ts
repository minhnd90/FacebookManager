import { createProfileCollector } from './profileParser';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFollowingProfiles = createProfileCollector('following');

export function collectFollowing(entry: GraphQLLogEntry): Promise<FacebookProfile[]> {
  return collectFollowingProfiles(entry);
}
