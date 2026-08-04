import { isGraphQLLogMessage } from '../shared/graphql';
import { processGraphQLLog } from './graphqlProcessingPipeline';

export function registerGraphQLLogger(): void {
  chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
    if (!isGraphQLLogMessage(message)) {
      return false;
    }

    void processGraphQLLog(message.payload)
      .then(() => sendResponse({ success: true }))
      .catch((error: unknown) => {
        console.warn('[Facebook Manager] Unable to save GraphQL log.', error);
        sendResponse({ success: false });
      });

    return true;
  });
}
