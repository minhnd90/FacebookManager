import type { Collector } from './collector';
import type { ProcessedGraphQLEvent } from '../../shared/processedGraphQL';
import { InspectorController } from '../../debug/inspector/InspectorController';

export interface CollectorMetrics {
  readonly id: string;
  readonly priority: number;
  readonly matched: boolean;
  readonly success: boolean;
  readonly itemsCollected: number;
  readonly durationMs: number;
  readonly error?: string;
}

export class CollectorManager {
  private readonly collectors: Collector<unknown>[] = [];

  register<T>(collector: Collector<T>): this {
    this.collectors.push(collector as Collector<unknown>);
    return this;
  }

  registerAll(collectors: readonly Collector<unknown>[]): this {
    collectors.forEach((collector) => this.register(collector));
    return this;
  }

  async process(event: ProcessedGraphQLEvent, requestId: string): Promise<CollectorMetrics[]> {
    const ordered = [...this.collectors].sort((a, b) => b.priority - a.priority);
    const metrics: CollectorMetrics[] = [];

    for (const collector of ordered) {
      const start = Date.now();
      let matched = false;
      let success = true;
      let itemsCollected = 0;
      let error: string | undefined;

      InspectorController.instance.emit('COLLECTOR_STARTED', { collectorId: collector.id }, requestId);

      try {
        matched = collector.match(event.operation ?? null);
        InspectorController.instance.emit('COLLECTOR_MATCHED', { collectorId: collector.id, matched }, requestId);
      } catch (matchError) {
        success = false;
        error = `match failed: ${String(matchError)}`;
        InspectorController.instance.emit('ERROR', {
          stage: 'collector.match',
          message: error,
          collectorId: collector.id,
          operationId: event.operationId,
        }, requestId);
      }

      if (matched && success) {
        try {
          const items = await collector.collect(event);
          itemsCollected = items.length;
          if (itemsCollected > 0) {
            await collector.save(items);
            InspectorController.instance.emit('REPOSITORY_UPDATED', {
              collectorId: collector.id,
              itemsCollected,
            }, requestId);
          }
        } catch (collectorError) {
          success = false;
          error = `collect/save failed: ${String(collectorError)}`;
          InspectorController.instance.emit('ERROR', {
            stage: 'collector.collect',
            message: error,
            collectorId: collector.id,
            operationId: event.operationId,
            stack: collectorError instanceof Error ? collectorError.stack : undefined,
          }, requestId);
        }
      }

      metrics.push({
        id: collector.id,
        priority: collector.priority,
        matched,
        success,
        itemsCollected,
        durationMs: Date.now() - start,
        ...(error ? { error } : {}),
      });

      InspectorController.instance.emit('COLLECTOR_FINISHED', {
        collectorId: collector.id,
        matched,
        success,
        itemsCollected,
        durationMs: Date.now() - start,
        ...(error ? { error } : {}),
      }, requestId);
    }

    return metrics;
  }
}
