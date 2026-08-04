export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

export function parseJson(value: string): unknown | null {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export function parseJsonRecord(value: string): Record<string, unknown> | null {
  const parsed = parseJson(value);
  return isRecord(parsed) ? parsed : null;
}

export function isFacebookProfile(value: unknown): value is import('./profiles').FacebookProfile {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return typeof candidate.uid === 'string'
    && typeof candidate.name === 'string'
    && typeof candidate.profileUrl === 'string'
    && (typeof candidate.avatar === 'string' || candidate.avatar === undefined);
}
