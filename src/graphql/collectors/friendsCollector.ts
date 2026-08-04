import { createProfileCollector } from './profileParser';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFriendProfiles = createProfileCollector('friend');

export function collectFriends(entry: GraphQLLogEntry): Promise<FacebookProfile[]> {
  return collectFriendProfiles(entry);
}
