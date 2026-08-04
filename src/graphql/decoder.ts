export const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;

export function isResponseWithinLimit(responseBody: string): boolean {
  return new TextEncoder().encode(responseBody).byteLength <= MAX_RESPONSE_BYTES;
}

function removeFacebookPrefix(responseBody: string): string {
  return responseBody.replace(/^\s*for\s*\(\s*;\s*;\s*\)\s*;?\s*/, '');
}

export async function decodeFacebookGraphQLResponse(responseBody: string | null): Promise<string | null> {
  if (responseBody === null || !isResponseWithinLimit(responseBody)) {
    return null;
  }

  try {
    const decoded = parseJson(removeFacebookPrefix(responseBody));
    if (decoded === null) {
      return null;
    }
    return JSON.stringify(decoded, null, 2);
  } catch {
    return null;
  }
}
import { parseJson } from '../shared/value';
