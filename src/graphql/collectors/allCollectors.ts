import { GraphQLLogCollector } from './logCollector';
import { GraphQLOperationCollector } from './operationCollector';
import { GraphQLResponseCollector } from './responseCollector';
import { FriendsCollector } from './friendsCollector';
import { FollowersCollector } from './followersCollector';
import { FollowingCollector } from './followingCollector';
import type { Collector } from './collector';

export const collectors: readonly Collector<unknown>[] = [
  GraphQLLogCollector,
  GraphQLOperationCollector,
  GraphQLResponseCollector,
  FriendsCollector,
  FollowersCollector,
  FollowingCollector,
];
