import { FACEBOOK_FRIENDS_STORAGE_KEY } from './friendsRepository';
import { FACEBOOK_FOLLOWERS_STORAGE_KEY } from './followersRepository';
import { FACEBOOK_FOLLOWING_STORAGE_KEY } from './followingRepository';
import { GRAPHQL_LOG_STORAGE_KEY } from '../shared/graphql';
import { GRAPHQL_OPERATION_STORAGE_KEY } from './operationRepository';
import { GRAPHQL_RESPONSE_META_STORAGE_KEY, GRAPHQL_RESPONSE_STORAGE_KEY } from './responseStore';

const STORAGE_KEYS = [
  GRAPHQL_LOG_STORAGE_KEY,
  GRAPHQL_OPERATION_STORAGE_KEY,
  GRAPHQL_RESPONSE_STORAGE_KEY,
  GRAPHQL_RESPONSE_META_STORAGE_KEY,
  FACEBOOK_FRIENDS_STORAGE_KEY,
  FACEBOOK_FOLLOWERS_STORAGE_KEY,
  FACEBOOK_FOLLOWING_STORAGE_KEY,
];

export async function clearAllStorageData(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_KEYS);
}
