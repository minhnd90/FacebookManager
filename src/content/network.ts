import {
  GRAPHQL_EVENT,
  GRAPHQL_LOG_MESSAGE,
  isGraphQLLogEntry,
  type GraphQLLogEntry,
} from '../shared/graphql';

const NETWORK_BRIDGE_MARKER = '__facebookManagerNetworkBridgeInstalled' as const;

function forward(entry: GraphQLLogEntry): void {
  chrome.runtime.sendMessage({ type: GRAPHQL_LOG_MESSAGE, payload: entry }).catch((error: unknown) => {
    console.warn('[Facebook Manager] Unable to forward GraphQL log.', error);
  });
}

export function startNetworkBridge(): void {
  if ((window as any)[NETWORK_BRIDGE_MARKER]) {
    return;
  }

  (window as any)[NETWORK_BRIDGE_MARKER] = true;
  window.addEventListener(GRAPHQL_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (isGraphQLLogEntry(detail)) {
      forward(detail);
    }
  });
}
