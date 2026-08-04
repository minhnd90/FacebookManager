import type { ProcessedGraphQLItem } from '../../background/processedGraphQL';
import type { FacebookProfile } from '../../storage/profileRepository';
import { isRecord, nonEmptyString } from '../../shared/value';
import { isAllowedAvatarUrl, MAX_PROFILE_TRAVERSAL_DEPTH, MAX_PROFILE_TRAVERSAL_NODES, MAX_PROFILES_PER_RESPONSE } from '../../shared/storagePolicy';

function normalizeUrl(value: unknown, requireFacebookHost: boolean): string | null {
  const rawUrl = nonEmptyString(value);
  if (rawUrl === undefined) {
    return null;
  }

  try {
    const url = new URL(rawUrl, 'https://www.facebook.com');
    if (url.protocol !== 'https:') {
      return null;
    }

    if (requireFacebookHost) {
      const isFacebookHost = url.hostname === 'facebook.com' || url.hostname.endsWith('.facebook.com');
      return isFacebookHost ? url.href : null;
    }

    return isAllowedAvatarUrl(url.href) ? url.href : null;
  } catch {
    return null;
  }
}

function profileFromRecord(value: Record<string, unknown>): FacebookProfile | null {
  const uid = nonEmptyString(value.id);
  const name = nonEmptyString(value.name);
  const profileUrl = normalizeUrl(value.url ?? value.profile_url ?? value.profileUrl, true);
  if (uid === undefined || name === undefined || profileUrl === null) {
    return null;
  }

  const image = value.profile_picture ?? value.profilePicture ?? value.profile_pic ?? value.image;
  const avatar = isRecord(image)
    ? normalizeUrl(image.uri ?? image.url, false)
    : normalizeUrl(value.avatar, false);
  return { uid, name, profileUrl, ...(avatar ? { avatar } : {}) };
}

function collectProfiles(value: unknown, profiles: Map<string, FacebookProfile>): boolean {
  const stack: Array<{ node: unknown; depth: number }> = [{ node: value, depth: 0 }];
  let nodesVisited = 0;
  let reachedLimit = false;

  while (stack.length > 0) {
    if (nodesVisited++ > MAX_PROFILE_TRAVERSAL_NODES || profiles.size >= MAX_PROFILES_PER_RESPONSE) {
      reachedLimit = true;
      break;
    }

    const { node, depth } = stack.pop()!;
    if (depth > MAX_PROFILE_TRAVERSAL_DEPTH) {
      reachedLimit = true;
      continue;
    }

    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i -= 1) {
        stack.push({ node: node[i], depth: depth + 1 });
      }
      continue;
    }

    if (!isRecord(node)) {
      continue;
    }

    const profile = profileFromRecord(node);
    if (profile) {
      profiles.set(profile.uid, profile);
      if (profiles.size >= MAX_PROFILES_PER_RESPONSE) {
        reachedLimit = true;
        break;
      }
    }

    const values = Object.values(node);
    for (let i = values.length - 1; i >= 0; i -= 1) {
      stack.push({ node: values[i], depth: depth + 1 });
    }
  }

  return reachedLimit;
}

export function isProfileOperation(event: ProcessedGraphQLItem, keyword: string): boolean {
  const operationName = event.operation?.operationName;
  return typeof operationName === 'string' && operationName.toLowerCase().includes(keyword.toLowerCase());
}

export async function parseProfilesFromResponse(event: ProcessedGraphQLItem): Promise<FacebookProfile[]> {
  const response = event.decodedResponse;
  if (response === null || (!Array.isArray(response) && typeof response !== 'object')) {
    return [];
  }

  const profiles = new Map<string, FacebookProfile>();
  const reachedLimit = collectProfiles(response, profiles);
  if (reachedLimit) {
    console.warn('[Facebook Manager] Profile extraction reached traversal limits.', {
      operation: event.operation?.operationName,
      url: event.entry.url,
    });
  }

  return [...profiles.values()];
}

export function createProfileCollector(operationKeyword: string): (event: ProcessedGraphQLItem) => Promise<FacebookProfile[]> {
  return async (event: ProcessedGraphQLItem): Promise<FacebookProfile[]> => (
    isProfileOperation(event, operationKeyword) ? parseProfilesFromResponse(event) : []
  );
}
