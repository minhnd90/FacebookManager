import type { Collector } from './collector';
import type { GraphQLLogEntry } from '../../shared/graphql';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { saveGraphQLLog } from '../../storage/graphqlLogRepository';

export const GraphQLLogCollector: Collector<GraphQLLogEntry> = {
  id: 'graphql-log',
  priority: 100,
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
    await Promise.all(items.map((entry) => saveGraphQLLog(entry)));
  },
};
