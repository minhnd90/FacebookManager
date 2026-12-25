import type { Collector } from './collector';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { createGraphQLOperation } from '../operationRegistry';
import { registerGraphQLOperation } from '../../storage/operationRepository';

export const GraphQLOperationCollector: Collector<GraphQLLogEntry> = {
  id: 'graphql-operation',
  priority: 90,
  match: () => true,
  async collect(event: ProcessedGraphQLEvent): Promise<GraphQLLogEntry[]> {
    const entry: GraphQLLogEntry = {
      url: event.url,
      method: event.method,
      requestBody: event.requestBody,
      responseBody: event.responseBody,
      capturedAt: event.capturedAt,
    };

    return createGraphQLOperation(entry) ? [entry] : [];
  },
  async save(items: GraphQLLogEntry[]): Promise<void> {
    await Promise.all(items.map((entry) => registerGraphQLOperation(entry)));
  },
};
