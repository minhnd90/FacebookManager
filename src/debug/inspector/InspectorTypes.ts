import type { GraphQLLogEntry } from '../../shared/graphql';

export type InspectorEventType =
  | 'GRAPHQL_INTERCEPTED'
  | 'REQUEST_DECODED'
  | 'OPERATION_REGISTERED'
  | 'COLLECTOR_MATCHED'
  | 'COLLECTOR_STARTED'
  | 'COLLECTOR_FINISHED'
  | 'REPOSITORY_UPDATED'
  | 'ERROR'
  | 'PIPELINE_FINISHED';

export interface InspectorEventBase {
  readonly id: string;
  readonly requestId: string;
  readonly timestamp: string;
  readonly type: InspectorEventType;
  readonly collection?: 'friends' | 'followers' | 'following';
}

export interface InspectorGraphQLInterceptedPayload {
  readonly entry: GraphQLLogEntry;
}

export interface InspectorRequestDecodedPayload {
  readonly decodedResponse: unknown | null;
}

export interface InspectorOperationRegisteredPayload {
  readonly operationId?: string;
  readonly operationName?: string;
  readonly variables?: unknown;
}

export interface InspectorCollectorMatchedPayload {
  readonly collectorId: string;
  readonly matched: boolean;
}

export interface InspectorCollectorStartedPayload {
  readonly collectorId: string;
}

export interface InspectorCollectorFinishedPayload {
  readonly collectorId: string;
  readonly matched: boolean;
  readonly success: boolean;
  readonly itemsCollected: number;
  readonly durationMs: number;
  readonly error?: string;
}

export interface InspectorRepositoryUpdatedPayload {
  readonly collectorId: string;
  readonly itemsCollected: number;
}

export interface InspectorErrorPayload {
  readonly stage: string;
  readonly message: string;
  readonly stack?: string;
  readonly collectorId?: string;
  readonly operationId?: string;
}

export interface InspectorPipelineFinishedPayload {
  readonly totalDurationMs: number;
  readonly success: boolean;
}

export interface InspectorEventPayloadMap {
  readonly GRAPHQL_INTERCEPTED: InspectorGraphQLInterceptedPayload;
  readonly REQUEST_DECODED: InspectorRequestDecodedPayload;
  readonly OPERATION_REGISTERED: InspectorOperationRegisteredPayload;
  readonly COLLECTOR_MATCHED: InspectorCollectorMatchedPayload;
  readonly COLLECTOR_STARTED: InspectorCollectorStartedPayload;
  readonly COLLECTOR_FINISHED: InspectorCollectorFinishedPayload;
  readonly REPOSITORY_UPDATED: InspectorRepositoryUpdatedPayload;
  readonly ERROR: InspectorErrorPayload;
  readonly PIPELINE_FINISHED: InspectorPipelineFinishedPayload;
}

export type InspectorEvent =
  | (InspectorEventBase & { readonly type: 'GRAPHQL_INTERCEPTED'; readonly payload: InspectorGraphQLInterceptedPayload })
  | (InspectorEventBase & { readonly type: 'REQUEST_DECODED'; readonly payload: InspectorRequestDecodedPayload })
  | (InspectorEventBase & { readonly type: 'OPERATION_REGISTERED'; readonly payload: InspectorOperationRegisteredPayload })
  | (InspectorEventBase & { readonly type: 'COLLECTOR_MATCHED'; readonly payload: InspectorCollectorMatchedPayload })
  | (InspectorEventBase & { readonly type: 'COLLECTOR_STARTED'; readonly payload: InspectorCollectorStartedPayload })
  | (InspectorEventBase & { readonly type: 'COLLECTOR_FINISHED'; readonly payload: InspectorCollectorFinishedPayload })
  | (InspectorEventBase & { readonly type: 'REPOSITORY_UPDATED'; readonly payload: InspectorRepositoryUpdatedPayload })
  | (InspectorEventBase & { readonly type: 'ERROR'; readonly payload: InspectorErrorPayload })
  | (InspectorEventBase & { readonly type: 'PIPELINE_FINISHED'; readonly payload: InspectorPipelineFinishedPayload });

export function isInspectorEventWithPayload<T extends InspectorEventType>(
  event: InspectorEvent,
  type: T,
): event is Extract<InspectorEvent, { type: T }> {
  return event.type === type;
}
