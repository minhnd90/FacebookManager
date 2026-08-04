import type { GraphQLLogEntry } from '../shared/graphql';
import { nonEmptyString, parseJsonRecord } from '../shared/value';

export interface GraphQLOperation {
  readonly id: string;
  readonly operationName: string;
  readonly docId?: string;
  readonly variables: unknown;
  readonly firstSeen: number;
  readonly count: number;
}

interface OperationFields {
  readonly fbApiReqFriendlyName?: string;
  readonly friendlyName?: string;
  readonly operationName?: string;
  readonly docId?: string;
  readonly variables: unknown;
}

function parseVariables(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value ?? null;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

function extractFields(body: string | null): OperationFields {
  if (!body) {
    return { variables: null };
  }

  const json = parseJsonRecord(body);
  const fields: Record<string, unknown> = json ?? Object.fromEntries(new URLSearchParams(body));
  return {
    fbApiReqFriendlyName: nonEmptyString(fields.fb_api_req_friendly_name),
    friendlyName: nonEmptyString(fields.friendly_name),
    operationName: nonEmptyString(fields.operationName),
    docId: nonEmptyString(fields.doc_id),
    variables: parseVariables(fields.variables),
  };
}

function operationId(fields: OperationFields, operationName: string): string {
  return [fields.docId ?? '', operationName, fields.friendlyName ?? '', fields.fbApiReqFriendlyName ?? '']
    .map(encodeURIComponent)
    .join(':');
}

export function createGraphQLOperation(entry: GraphQLLogEntry): GraphQLOperation | null {
  const fields = extractFields(entry.requestBody);
  const operationName = fields.operationName ?? fields.friendlyName ?? fields.fbApiReqFriendlyName;
  if (!operationName && !fields.docId) {
    return null;
  }

  const resolvedName = operationName ?? 'unknown';
  return {
    id: operationId(fields, resolvedName),
    operationName: resolvedName,
    ...(fields.docId ? { docId: fields.docId } : {}),
    variables: fields.variables,
    firstSeen: Date.parse(entry.capturedAt) || Date.now(),
    count: 1,
  };
}

export function mergeGraphQLOperation(
  existing: GraphQLOperation | undefined,
  incoming: GraphQLOperation,
): GraphQLOperation {
  if (!existing) {
    return incoming;
  }

  return {
    ...existing,
    variables: incoming.variables,
    count: existing.count + 1,
  };
}
