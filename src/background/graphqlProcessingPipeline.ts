import { collectFollowers } from '../graphql/collectors/followersCollector';
import { collectFollowing } from '../graphql/collectors/followingCollector';
import { collectFriends } from '../graphql/collectors/friendsCollector';
import type { GraphQLLogEntry } from '../shared/graphql';
import { upsertFollowers } from '../storage/followersRepository';
import { upsertFollowing } from '../storage/followingRepository';
import { upsertFriends } from '../storage/friendsRepository';
import { saveGraphQLLog } from '../storage/graphqlLogRepository';
import { registerGraphQLOperation } from '../storage/operationRepository';
import { saveGraphQLResponse } from '../storage/responseStore';

type GraphQLProcessor = (entry: GraphQLLogEntry) => Promise<void>;

const processors: readonly GraphQLProcessor[] = [
  saveGraphQLLog,
  registerGraphQLOperation,
  saveGraphQLResponse,
  async (entry) => upsertFriends(await collectFriends(entry)),
  async (entry) => upsertFollowers(await collectFollowers(entry)),
  async (entry) => upsertFollowing(await collectFollowing(entry)),
];

export async function processGraphQLLog(entry: GraphQLLogEntry): Promise<void> {
  await Promise.all(processors.map((processor) => processor(entry)));
}
