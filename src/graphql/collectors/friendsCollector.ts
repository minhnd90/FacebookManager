import type { ProcessedGraphQLItem } from '../../background/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFriendProfiles = createProfileCollector('friend');

export function collectFriends(event: ProcessedGraphQLItem): Promise<FacebookProfile[]> {
  return collectFriendProfiles(event);
}
