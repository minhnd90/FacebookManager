import {
  GRAPHQL_EVENT,
  GRAPHQL_LOG_MESSAGE,
  isGraphQLLogEntry,
  type GraphQLLogEntry,
} from '../shared/graphql';

function forward(entry: GraphQLLogEntry): void {
  chrome.runtime.sendMessage({ type: GRAPHQL_LOG_MESSAGE, payload: entry }).catch((error: unknown) => {
    console.warn('[Facebook Manager] Unable to forward GraphQL log.', error);
  });
}

export function startNetworkBridge(): void {
  window.addEventListener(GRAPHQL_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (isGraphQLLogEntry(detail)) {
      forward(detail);
    }
  });
}
