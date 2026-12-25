import type { InspectorEvent } from './InspectorTypes';

export interface InspectorCollectorDuration {
  readonly count: number;
  readonly totalMs: number;
  readonly averageMs: number;
}

export interface InspectorMetricsSnapshot {
  readonly totalRequests: number;
  readonly requestsPerSecond: number;
  readonly averageProcessingTimeMs: number;
  readonly collectorDurations: Record<string, InspectorCollectorDuration>;
  readonly storageWrites: number;
  readonly errors: number;
  readonly skippedResponses: number;
  readonly ignoredOperations: number;
}

interface RequestSummary {
  operationMissing: boolean;
  matchedCollector: boolean;
  durationMs?: number;
}

export function computeInspectorMetrics(events: readonly InspectorEvent[]): InspectorMetricsSnapshot {
  const now = Date.now();
  const requestMap = new Map<string, RequestSummary>();
  let totalDuration = 0;
  let finishedCount = 0;
  const collectorDurations = new Map<string, { count: number; totalMs: number }>();
  let storageWrites = 0;
  let errors = 0;

  for (const event of events) {
    const summary = requestMap.get(event.requestId) ?? { operationMissing: false, matchedCollector: false };

    switch (event.type) {
      case 'GRAPHQL_INTERCEPTED':
        requestMap.set(event.requestId, summary);
        break;
      case 'OPERATION_REGISTERED':
        if (!event.payload.operationId) {
          summary.operationMissing = true;
        }
        requestMap.set(event.requestId, summary);
        break;
      case 'COLLECTOR_FINISHED':
        if (event.payload.matched) {
          summary.matchedCollector = true;
        }
        requestMap.set(event.requestId, summary);
        {
          const existing = collectorDurations.get(event.payload.collectorId) ?? { count: 0, totalMs: 0 };
          collectorDurations.set(event.payload.collectorId, { count: existing.count + 1, totalMs: existing.totalMs + event.payload.durationMs });
        }
        break;
      case 'REPOSITORY_UPDATED':
        storageWrites += 1;
        break;
      case 'ERROR':
        errors += 1;
        break;
      case 'PIPELINE_FINISHED':
        finishedCount += 1;
        totalDuration += event.payload.totalDurationMs;
        if (event.payload.totalDurationMs < 0) {
          requestMap.set(event.requestId, summary);
        }
        break;
    }
  }

  const skippedResponses = [...requestMap.values()].filter((summary) => summary.operationMissing && !summary.matchedCollector).length;
  const ignoredOperations = [...requestMap.values()].filter((summary) => summary.operationMissing).length;
  const collectorDurationsRecord: Record<string, InspectorCollectorDuration> = {};
  for (const [collectorId, duration] of collectorDurations.entries()) {
    collectorDurationsRecord[collectorId] = {
      count: duration.count,
      totalMs: duration.totalMs,
      averageMs: Math.round(duration.totalMs / duration.count) || 0,
    };
  }

  const timestamps = events.map((event) => Date.parse(event.timestamp)).filter((value) => !Number.isNaN(value));
  const secondsWindow = Math.max(1, (Math.max(...timestamps, now) - Math.min(...timestamps, now)) / 1000);

  return {
    totalRequests: requestMap.size,
    requestsPerSecond: Math.round((requestMap.size / secondsWindow) * 100) / 100,
    averageProcessingTimeMs: finishedCount ? Math.round(totalDuration / finishedCount) : 0,
    collectorDurations: collectorDurationsRecord,
    storageWrites,
    errors,
    skippedResponses,
    ignoredOperations,
  };
}
