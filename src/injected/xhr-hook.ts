import { GRAPHQL_EVENT, isGraphQLUrl, limitBody, type GraphQLLogEntry } from '../shared/graphql';
import { isResponseWithinLimit } from '../graphql/decoder';

interface XhrMetadata {
  readonly method: string;
  readonly url: string;
}

const metadata = new WeakMap<XMLHttpRequest, XhrMetadata>();

function emit(entry: GraphQLLogEntry): void {
  window.dispatchEvent(new CustomEvent<GraphQLLogEntry>(GRAPHQL_EVENT, { detail: entry }));
}

function serializeRequestBody(body: Document | XMLHttpRequestBodyInit | null | undefined): string | null {
  return typeof body === 'string' ? limitBody(body) : null;
}

function responseBody(xhr: XMLHttpRequest): string | null {
  try {
    if (typeof xhr.responseText !== 'string' || !isResponseWithinLimit(xhr.responseText)) {
      return null;
    }

    return xhr.responseText;
  } catch {
    return null;
  }
}

export function installXhrHook(): void {
  const nativeOpen = XMLHttpRequest.prototype.open;
  const nativeSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function observedOpen(
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null,
  ): void {
    metadata.set(this, { method, url: url.toString() });
    nativeOpen.call(this, method, url, async ?? true, username, password);
  };

  XMLHttpRequest.prototype.send = function observedSend(body?: Document | XMLHttpRequestBodyInit | null): void {
    const request = metadata.get(this);
    if (request && isGraphQLUrl(request.url)) {
      const capturedRequestBody = serializeRequestBody(body);
      this.addEventListener('loadend', () => {
        try {
          emit({
            url: request.url,
            method: request.method,
            requestBody: capturedRequestBody,
            responseBody: responseBody(this),
            capturedAt: new Date().toISOString(),
          });
        } catch (error) {
          console.warn('[Facebook Manager] Unable to observe a GraphQL XHR response.', error);
        }
      }, { once: true });
    }

    nativeSend.call(this, body);
  };
}
