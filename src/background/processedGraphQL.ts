import { createGraphQLOperation, type GraphQLOperation } from '../graphql/operationRegistry';
import { tryDecodeFacebookGraphQLResponse } from '../graphql/decoder';
import type { GraphQLLogEntry } from '../shared/graphql';

export interface ProcessedGraphQLItem {
  readonly entry: GraphQLLogEntry;
  readonly operation: GraphQLOperation | null;
  readonly decodedResponse: unknown | null;
}

export async function processGraphQLEvent(entry: GraphQLLogEntry): Promise<ProcessedGraphQLItem> {
  const operation = createGraphQLOperation(entry);
  const decodedResponse = tryDecodeFacebookGraphQLResponse(entry.responseBody);
  return {
    entry,
    operation,
    decodedResponse,
  };
}
