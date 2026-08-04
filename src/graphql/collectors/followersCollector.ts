import { createProfileCollector } from './profileParser';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFollowerProfiles = createProfileCollector('follower');

export function collectFollowers(entry: GraphQLLogEntry): Promise<FacebookProfile[]> {
  return collectFollowerProfiles(entry);
}
