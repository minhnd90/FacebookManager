import type { ProcessedGraphQLItem } from '../../background/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';

const collectFollowingProfiles = createProfileCollector('following');

export function collectFollowing(event: ProcessedGraphQLItem): Promise<FacebookProfile[]> {
  return collectFollowingProfiles(event);
}
