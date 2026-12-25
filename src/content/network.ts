import {
  GRAPHQL_EVENT,
  GRAPHQL_LOG_MESSAGE,
  isGraphQLLogEntry,
  type GraphQLLogEntry,
} from '../shared/graphql';

const NETWORK_BRIDGE_MARKER = '__facebookManagerNetworkBridgeInstalled' as const;

function isExtensionContextValid(): boolean {
  try {
    return typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id);
  } catch {
    return false;
  }
}

function handleGraphQLEvent(event: Event): void {
  if (!isExtensionContextValid()) {
    window.removeEventListener(GRAPHQL_EVENT, handleGraphQLEvent);
    return;
  }

  const detail = (event as CustomEvent<unknown>).detail;
  if (isGraphQLLogEntry(detail)) {
    forward(detail);
  }
}

function forward(entry: GraphQLLogEntry): void {
  try {
    chrome.runtime.sendMessage({ type: GRAPHQL_LOG_MESSAGE, payload: entry }).catch((error: unknown) => {
      if (!isExtensionContextValid()) {
        window.removeEventListener(GRAPHQL_EVENT, handleGraphQLEvent);
        return;
      }
      console.warn('[Facebook Manager] Unable to forward GraphQL log.', error);
    });
  } catch {
    window.removeEventListener(GRAPHQL_EVENT, handleGraphQLEvent);
  }
}

export function startNetworkBridge(): void {
  if ((window as any)[NETWORK_BRIDGE_MARKER]) {
    return;
  }

  (window as any)[NETWORK_BRIDGE_MARKER] = true;
  window.addEventListener(GRAPHQL_EVENT, handleGraphQLEvent);
}
