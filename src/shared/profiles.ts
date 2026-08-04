export type ProfileCollection = 'friends' | 'followers' | 'following';
export type ProfileSort = 'name-asc' | 'name-desc' | 'uid-asc' | 'uid-desc';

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
  readonly search?: string;
  readonly sort?: ProfileSort;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface GetProfilesResponse {
  readonly success: boolean;
  readonly profiles?: FacebookProfile[];
  readonly total?: number;
  readonly page?: number;
  readonly pageSize?: number;
}

export function isGetProfilesMessage(value: unknown): value is GetProfilesMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const collection = candidate.collection;
  const sort = candidate.sort;
  const page = candidate.page;
  const pageSize = candidate.pageSize;

  const collectionValid = collection === 'friends' || collection === 'followers' || collection === 'following';
  const sortValid = sort === undefined || sort === 'name-asc' || sort === 'name-desc' || sort === 'uid-asc' || sort === 'uid-desc';
  const pageValid = page === undefined || (typeof page === 'number' && Number.isInteger(page) && page >= 0);
  const pageSizeValid = pageSize === undefined || (typeof pageSize === 'number' && Number.isInteger(pageSize) && pageSize > 0);

  return candidate.type === GET_PROFILES_MESSAGE && collectionValid && sortValid && pageValid && pageSizeValid;
}
