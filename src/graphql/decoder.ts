import { parseJson } from '../shared/value';

export const MAX_RESPONSE_BYTES = 1 * 1024 * 1024;

export function isResponseWithinLimit(responseBody: string): boolean {
  return new TextEncoder().encode(responseBody).byteLength <= MAX_RESPONSE_BYTES;
}

function removeFacebookPrefix(responseBody: string): string {
  return responseBody.replace(/^\s*for\s*\(\s*;\s*;\s*\)\s*;?\s*/, '');
}

export function tryDecodeFacebookGraphQLResponse(responseBody: string | null): unknown | null {
  if (responseBody === null || !isResponseWithinLimit(responseBody)) {
    return null;
  }

  try {
    return parseJson(removeFacebookPrefix(responseBody));
  } catch {
    return null;
  }
}
