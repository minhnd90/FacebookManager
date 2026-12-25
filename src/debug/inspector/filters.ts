import type { InspectorEvent } from './InspectorTypes';

export interface InspectorFilters {
  readonly query?: string;
  readonly operationName?: string;
  readonly docId?: string;
  readonly collectorId?: string;
  readonly collection?: 'friends' | 'followers' | 'following' | 'all';
  readonly onlyErrors?: boolean;
  readonly onlyRequests?: boolean;
  readonly from?: string;
  readonly to?: string;
}

export function filterInspectorEvents(events: readonly InspectorEvent[], filters: InspectorFilters): InspectorEvent[] {
  const requestMeta = buildRequestMeta(events);
  return events.filter((event) => matchesFilters(event, filters, requestMeta));
}

interface RequestMeta {
  readonly operationName?: string;
  readonly docId?: string;
  readonly collection?: InspectorFilters['collection'];
}

function buildRequestMeta(events: readonly InspectorEvent[]): Map<string, RequestMeta> {
  const requestMeta = new Map<string, RequestMeta>();

  for (const event of events) {
    const meta = requestMeta.get(event.requestId) ?? {};

    if (event.type === 'OPERATION_REGISTERED') {
      requestMeta.set(event.requestId, {
        ...meta,
        operationName: event.payload.operationName ?? meta.operationName,
        docId: event.payload.operationId ?? meta.docId,
      });
      continue;
    }

    if ('collectorId' in event.payload && typeof event.payload.collectorId === 'string') {
      const collection = collectorIdToCollection(event.payload.collectorId);
      if (collection) {
        requestMeta.set(event.requestId, {
          ...meta,
          collection,
        });
      }
    }
  }

  return requestMeta;
}

function collectorIdToCollection(collectorId: string): InspectorFilters['collection'] | undefined {
  switch (collectorId) {
    case 'friends-collector': return 'friends';
    case 'followers-collector': return 'followers';
    case 'following-collector': return 'following';
    default: return undefined;
  }
}

function decodeRequestBody(event: InspectorEvent): string {
  if (event.type === 'GRAPHQL_INTERCEPTED') {
    return event.payload.entry.requestBody ?? '';
  }
  return '';
}

function matchesFilters(event: InspectorEvent, filters: InspectorFilters, requestMeta: Map<string, RequestMeta>): boolean {
  if (filters.onlyErrors && event.type !== 'ERROR') {
    return false;
  }

  if (filters.collectorId && !collectorMatches(event, filters.collectorId)) {
    return false;
  }

  const meta = requestMeta.get(event.requestId);
  if (filters.operationName && (!meta?.operationName || !meta.operationName.toLowerCase().includes(filters.operationName.toLowerCase()))) {
    return false;
  }

  if (filters.docId && (!meta?.docId || !meta.docId.toLowerCase().includes(filters.docId.toLowerCase()))) {
    return false;
  }

  if (filters.collection && filters.collection !== 'all' && meta?.collection !== filters.collection) {
    return false;
  }

  if (filters.query) {
    const query = filters.query.toLowerCase();
    const searchable = [
      event.type,
      event.requestId,
      decodeRequestBody(event),
      JSON.stringify(event.payload),
    ].join(' ').toLowerCase();
    if (!searchable.includes(query)) {
      return false;
    }
  }

  if (filters.from && Date.parse(event.timestamp) < Date.parse(filters.from)) {
    return false;
  }

  if (filters.to && Date.parse(event.timestamp) > Date.parse(filters.to)) {
    return false;
  }

  return true;
}

function collectorMatches(event: InspectorEvent, collectorId: string): boolean {
  if ('collectorId' in event.payload && typeof event.payload.collectorId === 'string') {
    return event.payload.collectorId === collectorId;
  }
  return false;
}
