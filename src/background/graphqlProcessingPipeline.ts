import { collectFollowers } from '../graphql/collectors/followersCollector';
import { collectFollowing } from '../graphql/collectors/followingCollector';
import { collectFriends } from '../graphql/collectors/friendsCollector';
import { saveGraphQLLog } from '../storage/graphqlLogRepository';
import { registerGraphQLOperation } from '../storage/operationRepository';
import { saveGraphQLResponse } from '../storage/responseStore';
import type { ProcessedGraphQLItem } from './processedGraphQL';
import { upsertFollowers } from '../storage/followersRepository';
import { upsertFollowing } from '../storage/followingRepository';
import { upsertFriends } from '../storage/friendsRepository';

type GraphQLProcessor = (event: ProcessedGraphQLItem) => Promise<void>;

const processors: readonly GraphQLProcessor[] = [
  async (event) => saveGraphQLLog(event.entry),
  async (event) => registerGraphQLOperation(event.entry),
  async (event) => saveGraphQLResponse(event.entry),
  async (event) => upsertFriends(await collectFriends(event)),
  async (event) => upsertFollowers(await collectFollowers(event)),
  async (event) => upsertFollowing(await collectFollowing(event)),
];

export async function processGraphQLLog(event: ProcessedGraphQLItem): Promise<void> {
  await Promise.all(processors.map((processor) => processor(event)));
}
