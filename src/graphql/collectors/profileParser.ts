import { decodeFacebookGraphQLResponse } from '../decoder';
import { createGraphQLOperation } from '../operationRegistry';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { FacebookProfile } from '../../storage/profileRepository';
import { isRecord, nonEmptyString, parseJson } from '../../shared/value';

function normalizeUrl(value: unknown, requireFacebookHost: boolean): string | null {
  const rawUrl = nonEmptyString(value);
  if (rawUrl === undefined) {
    return null;
  }

  try {
    const url = new URL(rawUrl, 'https://www.facebook.com');
    const isFacebookHost = url.hostname === 'facebook.com' || url.hostname.endsWith('.facebook.com');
    return url.protocol === 'https:' && (!requireFacebookHost || isFacebookHost) ? url.href : null;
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

function collectProfiles(value: unknown, profiles: Map<string, FacebookProfile>): void {
  if (Array.isArray(value)) {
    value.forEach((item) => collectProfiles(item, profiles));
    return;
  }

  if (!isRecord(value)) {
    return;
  }

  const profile = profileFromRecord(value);
  if (profile) {
    profiles.set(profile.uid, profile);
  }
  Object.values(value).forEach((item) => collectProfiles(item, profiles));
}

export function isProfileOperation(entry: GraphQLLogEntry, keyword: string): boolean {
  const operation = createGraphQLOperation(entry);
  return operation?.operationName.toLowerCase().includes(keyword.toLowerCase()) ?? false;
}

export async function parseProfilesFromResponse(entry: GraphQLLogEntry): Promise<FacebookProfile[]> {
  const decodedResponse = await decodeFacebookGraphQLResponse(entry.responseBody);
  if (decodedResponse === null) {
    return [];
  }

  try {
    const response = parseJson(decodedResponse);
    if (response === null) {
      return [];
    }
    const profiles = new Map<string, FacebookProfile>();
    collectProfiles(response, profiles);
    return [...profiles.values()];
  } catch {
    return [];
  }
}

export function createProfileCollector(operationKeyword: string): (entry: GraphQLLogEntry) => Promise<FacebookProfile[]> {
  return async (entry: GraphQLLogEntry): Promise<FacebookProfile[]> => (
    isProfileOperation(entry, operationKeyword) ? parseProfilesFromResponse(entry) : []
  );
}
