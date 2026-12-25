import type { InspectorEvent } from './InspectorTypes';

export const INSPECTOR_EVENT_MESSAGE = 'facebook-manager/inspector-event';
export const INSPECTOR_BOOTSTRAP_MESSAGE = 'facebook-manager/inspector-bootstrap';
export const INSPECTOR_BOOTSTRAP_RESPONSE = 'facebook-manager/inspector-bootstrap-response';
export const INSPECTOR_CLEAR_MESSAGE = 'facebook-manager/inspector-clear';

export interface InspectorEventMessage {
  readonly type: typeof INSPECTOR_EVENT_MESSAGE;
  readonly payload: InspectorEvent;
}

export interface InspectorBootstrapMessage {
  readonly type: typeof INSPECTOR_BOOTSTRAP_MESSAGE;
}

export interface InspectorClearMessage {
  readonly type: typeof INSPECTOR_CLEAR_MESSAGE;
}

export interface InspectorBootstrapResponse {
  readonly type: typeof INSPECTOR_BOOTSTRAP_RESPONSE;
  readonly payload: InspectorBootstrapPayload;
}

export interface InspectorBootstrapPayload {
  readonly events: InspectorEvent[];
}

export function isInspectorEventMessage(value: unknown): value is InspectorEventMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return candidate.type === INSPECTOR_EVENT_MESSAGE && typeof candidate.payload === 'object' && candidate.payload !== null;
}

export function isInspectorBootstrapMessage(value: unknown): value is InspectorBootstrapMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (value as Record<string, unknown>).type === INSPECTOR_BOOTSTRAP_MESSAGE;
}

export function isInspectorClearMessage(value: unknown): value is InspectorClearMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (value as Record<string, unknown>).type === INSPECTOR_CLEAR_MESSAGE;
}

export function isInspectorBootstrapResponse(value: unknown): value is InspectorBootstrapResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return candidate.type === INSPECTOR_BOOTSTRAP_RESPONSE && typeof candidate.payload === 'object' && candidate.payload !== null;
}
