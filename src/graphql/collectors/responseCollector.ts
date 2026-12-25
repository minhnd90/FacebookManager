import type { Collector } from './collector';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { saveGraphQLResponse } from '../../storage/responseStore';

export const GraphQLResponseCollector: Collector<GraphQLLogEntry> = {
  id: 'graphql-response',
  priority: 80,
  match: () => true,
  async collect(event: ProcessedGraphQLEvent): Promise<GraphQLLogEntry[]> {
    return [{
      url: event.url,
      method: event.method,
      requestBody: event.requestBody,
      responseBody: event.responseBody,
      capturedAt: event.capturedAt,
    }];
  },
  async save(items: GraphQLLogEntry[]): Promise<void> {
    await Promise.all(items.map((entry) => saveGraphQLResponse(entry)));
  },
};
