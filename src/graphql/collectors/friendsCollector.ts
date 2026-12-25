import type { Collector } from './collector';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { createProfileCollector } from './profileParser';
import type { FacebookProfile } from '../../storage/profileRepository';
import { upsertFriends } from '../../storage/friendsRepository';

const collectFriendProfiles = createProfileCollector('friend');

export const FriendsCollector: Collector<FacebookProfile> = {
  id: 'friends-collector',
  priority: 70,
  match(operation) {
    return operation !== null && typeof operation.operationName === 'string' && operation.operationName.toLowerCase().includes('friend');
  },
  async collect(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
    return collectFriendProfiles(event);
  },
  async save(items: FacebookProfile[]): Promise<void> {
    await upsertFriends(items);
  },
};

export function collectFriends(event: ProcessedGraphQLEvent): Promise<FacebookProfile[]> {
  return collectFriendProfiles(event);
}
