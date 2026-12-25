import { GRAPHQL_EVENT, type GraphQLLogEntry } from '../shared/graphql';
import { isResponseWithinLimit } from '../graphql/decoder';
import { isGraphQLUrl, limitBody } from '../shared/storagePolicy';

interface XhrMetadata {
  readonly method: string;
  readonly url: string;
}

const metadata = new WeakMap<XMLHttpRequest, XhrMetadata>();
const OBSERVER_INSTALL_KEY = Symbol.for('facebook-manager.xhr-observer');
const OBSERVER_DISABLED_KEY = Symbol.for('facebook-manager.network-observer-disabled');
const MAX_CAPTURE_ERRORS = 5;
const ERROR_WINDOW_MS = 10_000;

function emit(entry: GraphQLLogEntry): void {
  window.dispatchEvent(new CustomEvent<GraphQLLogEntry>(GRAPHQL_EVENT, { detail: entry }));
}

function isObserverDisabled(): boolean {
  return Boolean((globalThis as any)[OBSERVER_DISABLED_KEY]);
}

function resolveRequestUrl(raw: string): string {
  try {
    return new URL(raw, window.location.href).href;
  } catch {
    return raw;
  }
}

function serializeRequestBody(body: Document | XMLHttpRequestBodyInit | null | undefined): string | null {
  if (typeof body === 'string') {
    return limitBody(body);
  }

  if (body instanceof URLSearchParams) {
    return limitBody(body.toString());
  }

  if (body instanceof FormData) {
    const params = new URLSearchParams();
    body.forEach((value, key) => {
      if (typeof value === 'string') {
        params.append(key, value);
      }
    });
    return limitBody(params.toString());
  }

  return null;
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
  if ((globalThis as any)[OBSERVER_INSTALL_KEY]) {
    return;
  }

  const nativeOpen = XMLHttpRequest.prototype.open;
  const nativeSend = XMLHttpRequest.prototype.send;
  let failureCount = 0;
  let firstFailureAt = 0;

  function markFailure(): void {
    const now = Date.now();
    if (firstFailureAt === 0 || now - firstFailureAt > ERROR_WINDOW_MS) {
      firstFailureAt = now;
      failureCount = 1;
      return;
    }

    failureCount += 1;
    if (failureCount >= MAX_CAPTURE_ERRORS) {
      (globalThis as any)[OBSERVER_DISABLED_KEY] = true;
      console.warn('[Facebook Manager] XHR observation disabled after repeated errors.');
    }
  }

  XMLHttpRequest.prototype.open = function observedOpen(
    method: string,
    url: string | URL,
    async?: boolean,
    username?: string | null,
    password?: string | null,
  ): void {
    const requestUrl = resolveRequestUrl(url.toString());
    metadata.set(this, { method, url: requestUrl });
    nativeOpen.call(this, method, url, async ?? true, username, password);
  };

  XMLHttpRequest.prototype.send = function observedSend(body?: Document | XMLHttpRequestBodyInit | null): void {
    const request = metadata.get(this);
    if (request) {
      const observed = !isObserverDisabled() && isGraphQLUrl(request.url);
      if (observed) {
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
            markFailure();
            console.warn('[Facebook Manager] Unable to observe a GraphQL XHR response.', error);
          }
        }, { once: true });
      }
    }

    nativeSend.call(this, body);
  };

  (globalThis as any)[OBSERVER_INSTALL_KEY] = true;
}
