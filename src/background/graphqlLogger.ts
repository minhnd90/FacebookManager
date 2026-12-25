import { isGraphQLLogMessage } from '../shared/graphql';
import { isFacebookPageUrl, MAX_QUEUE_DEPTH, MAX_TAB_RATE, RATE_WINDOW_MS } from '../shared/storagePolicy';
import { isClearAllDataMessage, isGraphQLStatusMessage, GraphQLStatusResponse } from '../shared/messages';
import { clearAllStorageData } from '../storage/clearAllData';
import { processGraphQLEvent } from './processedGraphQL';
import { processGraphQLLog } from './graphqlProcessingPipeline';
import { InspectorController } from '../debug/inspector/InspectorController';
import {
  INSPECTOR_BOOTSTRAP_RESPONSE,
  isInspectorBootstrapMessage,
  isInspectorClearMessage,
} from '../debug/inspector/InspectorEvents';

const tabRequestHistory = new Map<number, number[]>();
let graphQLQueue: Promise<void> = Promise.resolve();
let queueDepth = 0;
let observerDisabled = false;

function pruneOldRequests(requestTimes: number[], now: number): number[] {
  return requestTimes.filter((timestamp) => now - timestamp <= RATE_WINDOW_MS);
}

function isTabRateLimited(tabId: number, now: number): boolean {
  const previous = tabRequestHistory.get(tabId) ?? [];
  const recent = pruneOldRequests(previous, now);
  if (recent.length >= MAX_TAB_RATE) {
    tabRequestHistory.set(tabId, recent);
    return true;
  }

  tabRequestHistory.set(tabId, [...recent, now]);
  return false;
}

function generateRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `request-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function enqueueGraphQLLog(entry: Parameters<typeof processGraphQLEvent>[0]): Promise<void> {
  const requestId = generateRequestId();
  queueDepth += 1;
  const pending = graphQLQueue.then(async () => {
    try {
      const event = await processGraphQLEvent(entry, requestId);
      await processGraphQLLog(event, requestId);
    } finally {
      queueDepth -= 1;
    }
  });
  graphQLQueue = pending.catch(() => undefined);
  return pending;
}

export function registerGraphQLLogger(): void {
  chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
    if (isClearAllDataMessage(message)) {
      void clearAllStorageData()
        .then(() => sendResponse({ success: true }))
        .catch((error: unknown) => {
          console.warn('[Facebook Manager] Unable to clear stored data.', error);
          sendResponse({ success: false });
        });
      return true;
    }

    if (isGraphQLStatusMessage(message)) {
      const response: GraphQLStatusResponse = {
        canAccept: !observerDisabled && queueDepth < MAX_QUEUE_DEPTH,
        disabled: observerDisabled,
        queueDepth,
      };
      sendResponse(response);
      return true;
    }

    if (isInspectorBootstrapMessage(message)) {
      try {
        sendResponse({
          type: INSPECTOR_BOOTSTRAP_RESPONSE,
          payload: {
            events: InspectorController.instance.snapshot(),
          },
        });
      } catch (error) {
        console.warn('[Facebook Manager] Unable to build inspector bootstrap response.', error);
        sendResponse({
          type: INSPECTOR_BOOTSTRAP_RESPONSE,
          payload: {
            events: [],
          },
        });
      }
      return true;
    }

    if (isInspectorClearMessage(message)) {
      InspectorController.instance.clear();
      sendResponse({ success: true });
      return true;
    }

    if (!isGraphQLLogMessage(message)) {
      return false;
    }

    const tab = sender.tab;
    if (!tab || typeof tab.id !== 'number' || !tab.url || !isFacebookPageUrl(tab.url)) {
      return false;
    }

    if (isTabRateLimited(tab.id, Date.now())) {
      return false;
    }

    if (queueDepth >= MAX_QUEUE_DEPTH) {
      return false;
    }

    void enqueueGraphQLLog(message.payload)
      .then(() => sendResponse({ success: true }))
      .catch((error: unknown) => {
        console.warn('[Facebook Manager] Unable to save GraphQL log.', error);
        sendResponse({ success: false });
      });

    return true;
  });
}
