import { createGraphQLOperation } from '../graphql/operationRegistry';
import { tryDecodeFacebookGraphQLResponse } from '../graphql/decoder';
import type { GraphQLLogEntry } from '../shared/graphql';
import { createProcessedGraphQLEvent, type ProcessedGraphQLEvent } from '../shared/processedGraphQL';
import { redactGraphQLBody } from '../shared/storagePolicy';
import { InspectorController } from '../debug/inspector/InspectorController';

export async function processGraphQLEvent(entry: GraphQLLogEntry, requestId: string): Promise<ProcessedGraphQLEvent> {
  InspectorController.instance.emit('GRAPHQL_INTERCEPTED', {
    entry: {
      ...entry,
      requestBody: redactGraphQLBody(entry.requestBody),
    },
  }, requestId);

  const decodedResponse = tryDecodeFacebookGraphQLResponse(entry.responseBody);
  InspectorController.instance.emit('REQUEST_DECODED', { decodedResponse }, requestId);

  const operation = createGraphQLOperation(entry);
  InspectorController.instance.emit('OPERATION_REGISTERED', {
    operationId: operation?.id,
    operationName: operation?.operationName,
    variables: operation?.variables,
  }, requestId);

  return createProcessedGraphQLEvent(entry, operation, decodedResponse ?? undefined);
}
