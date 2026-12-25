import type { InspectorEvent } from './InspectorTypes';

export interface InspectorTimelineStep {
  readonly label: string;
  readonly timestamp: string;
  readonly active: boolean;
}

const timelineLabels: Record<InspectorEvent['type'], string> = {
  GRAPHQL_INTERCEPTED: 'Hook',
  REQUEST_DECODED: 'Decoder',
  OPERATION_REGISTERED: 'Operation Registry',
  COLLECTOR_MATCHED: 'Collector Match',
  COLLECTOR_STARTED: 'Collector Start',
  COLLECTOR_FINISHED: 'Collector Finish',
  REPOSITORY_UPDATED: 'Repository',
  ERROR: 'Error',
  PIPELINE_FINISHED: 'Completed',
};

export function buildTimeline(events: readonly InspectorEvent[]): InspectorTimelineStep[] {
  return events.map((event) => ({
    label: timelineLabels[event.type] ?? event.type,
    timestamp: event.timestamp,
    active: event.type !== 'ERROR',
  }));
}
