import type { ProcessedGraphQLEvent, ProcessedGraphQLOperation } from '../../shared/processedGraphQL';

export interface Collector<T> {
  readonly id: string;
  readonly priority: number;

  match(operation: ProcessedGraphQLOperation | null): boolean;

  collect(event: ProcessedGraphQLEvent): Promise<T[]>;

  save(items: T[]): Promise<void>;
}
