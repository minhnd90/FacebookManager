import type { Collector } from './collector';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';
import { upsertFollowing } from '../../storage/followingRepository';

const collectFollowingProfiles = createProfileCollector('following');

export const FollowingCollector: Collector<FacebookProfile> = {
  id: 'following-collector',
  priority: 50,
  match(operation) {
    return operation !== null && typeof operation.operationName === 'string' && operation.operationName.toLowerCase().includes('following');
  },
  async collect(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
    return collectFollowingProfiles(event);
  },
  async save(items: FacebookProfile[]): Promise<void> {
    await upsertFollowing(items);
  },
};

export function collectFollowing(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
  return collectFollowingProfiles(event);
}
