import { vi } from '../i18n/vi';

export interface FacebookUser {
  uid: string | null;
  name: string;
  profileUrl: string;
}

export interface PaginationOptions {
  cursor?: string;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
  hasNextPage: boolean;
}

export async function getUIDFromBackground(): Promise<string | null> {
  if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
    return null;
  }

  try {
    const response = await chrome.runtime.sendMessage({ action: 'GET_UID' });
    if (response?.success) {
      return response?.data?.uid ?? null;
    }
  } catch (err) {
    console.warn(vi.facebookServiceGetUIDError, err);
  }

  return null;
}

export async function getFBFriends(_uid: string, _options?: PaginationOptions): Promise<PaginatedResult<FacebookUser>> {
  return { data: [], nextCursor: null, hasNextPage: false };
}

export async function getFBFollowers(_uid: string, _options?: PaginationOptions): Promise<PaginatedResult<FacebookUser>> {
  return { data: [], nextCursor: null, hasNextPage: false };
}

export async function getFBFollowing(_uid: string, _options?: PaginationOptions): Promise<PaginatedResult<FacebookUser>> {
  return { data: [], nextCursor: null, hasNextPage: false };
}

export async function autoScanFBFriends(_uid: string, _maxLimit: number = 100): Promise<PaginatedResult<FacebookUser>> {
  return { data: [], nextCursor: null, hasNextPage: false };
}

export async function getCurrentUID(): Promise<string | null> {
  try {
    // Guard for environments where chrome.cookies is unavailable
    if (typeof chrome === 'undefined' || !chrome.cookies || !chrome.cookies.getAll) {
      return null;
    }

    return await new Promise((resolve) => {
      chrome.cookies.getAll({ domain: '.facebook.com' }, (cookies) => {
        if (!cookies || cookies.length === 0) return resolve(null);
        const cUser = cookies.find((c) => c.name === 'c_user');
        if (cUser && cUser.value) return resolve(cUser.value);
        return resolve(null);
      });
    });
  } catch (err) {
    console.warn('[facebookService] getCurrentUID error', err);
    return null;
  }
}
