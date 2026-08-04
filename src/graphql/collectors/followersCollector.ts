import type { ProcessedGraphQLItem } from '../../background/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFollowerProfiles = createProfileCollector('follower');

export function collectFollowers(event: ProcessedGraphQLItem): Promise<FacebookProfile[]> {
  return collectFollowerProfiles(event);
}
