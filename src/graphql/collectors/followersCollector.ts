import type { Collector } from './collector';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';
import { upsertFollowers } from '../../storage/followersRepository';

const collectFollowerProfiles = createProfileCollector('follower');

export const FollowersCollector: Collector<FacebookProfile> = {
  id: 'followers-collector',
  priority: 60,
  match(operation) {
    return operation !== null && typeof operation.operationName === 'string' && operation.operationName.toLowerCase().includes('follower');
  },
  async collect(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
    return collectFollowerProfiles(event);
  },
  async save(items: FacebookProfile[]): Promise<void> {
    await upsertFollowers(items);
  },
};

export function collectFollowers(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
  return collectFollowerProfiles(event);
}
