export const CLEAR_ALL_DATA_MESSAGE = 'facebook-manager/clear-all-data';
export const DISABLE_OBSERVER_MESSAGE = 'facebook-manager/disable-observer';
export const GRAPHQL_STATUS_MESSAGE = 'facebook-manager/graphql-status';

export interface ClearAllDataMessage {
  readonly type: typeof CLEAR_ALL_DATA_MESSAGE;
}

export interface DisableObserverMessage {
  readonly type: typeof DISABLE_OBSERVER_MESSAGE;
}

export interface GraphQLStatusMessage {
  readonly type: typeof GRAPHQL_STATUS_MESSAGE;
}

export interface GraphQLStatusResponse {
  readonly canAccept: boolean;
  readonly disabled: boolean;
  readonly queueDepth: number;
}

export function isClearAllDataMessage(value: unknown): value is ClearAllDataMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (value as Record<string, unknown>).type === CLEAR_ALL_DATA_MESSAGE;
}

export function isDisableObserverMessage(value: unknown): value is DisableObserverMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (value as Record<string, unknown>).type === DISABLE_OBSERVER_MESSAGE;
}

export function isGraphQLStatusMessage(value: unknown): value is GraphQLStatusMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (value as Record<string, unknown>).type === GRAPHQL_STATUS_MESSAGE;
}
