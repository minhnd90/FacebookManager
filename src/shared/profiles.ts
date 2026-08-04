export type ProfileCollection = 'friends' | 'followers' | 'following';

export interface FacebookProfile {
  readonly uid: string;
  readonly name: string;
  readonly profileUrl: string;
  readonly avatar?: string;
}

export const GET_PROFILES_MESSAGE = 'facebook-manager/get-profiles';

export interface GetProfilesMessage {
  readonly type: typeof GET_PROFILES_MESSAGE;
  readonly collection: ProfileCollection;
}

export interface GetProfilesResponse {
  readonly success: boolean;
  readonly profiles?: FacebookProfile[];
}

export function isGetProfilesMessage(value: unknown): value is GetProfilesMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return candidate.type === GET_PROFILES_MESSAGE
    && (candidate.collection === 'friends' || candidate.collection === 'followers' || candidate.collection === 'following');
}
