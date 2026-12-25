import { GRAPHQL_EVENT, type GraphQLLogEntry } from '../shared/graphql';
import { isResponseWithinLimit } from '../graphql/decoder';
import { isGraphQLUrl, limitBody } from '../shared/storagePolicy';

const OBSERVER_INSTALL_KEY = Symbol.for('facebook-manager.fetch-observer');
const OBSERVER_DISABLED_KEY = Symbol.for('facebook-manager.network-observer-disabled');
const MAX_CAPTURE_ERRORS = 5;
const ERROR_WINDOW_MS = 10_000;

type FetchArguments = Parameters<typeof window.fetch>;

function resolveRequestUrl(raw: string): string {
  try {
    return new URL(raw, window.location.href).href;
  } catch {
    return raw;
  }
}

function requestUrl(input: RequestInfo | URL): string {
  const raw = input instanceof Request ? input.url : input.toString();
  return resolveRequestUrl(raw);
}

function requestMethod(input: RequestInfo | URL, init: RequestInit | undefined): string {
  return init?.method ?? (input instanceof Request ? input.method : 'GET');
}

function serializeBodyInit(body: BodyInit | null | undefined): string | null {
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

async function requestBody(input: RequestInfo | URL, init: RequestInit | undefined): Promise<string | null> {
  const serialized = serializeBodyInit(init?.body);
  if (serialized !== null) {
    return serialized;
  }

  if (input instanceof Request) {
    try {
      return limitBody(await input.clone().text());
    } catch {
      return null;
    }
  }

  return null;
}

function emit(entry: GraphQLLogEntry): void {
  window.dispatchEvent(new CustomEvent<GraphQLLogEntry>(GRAPHQL_EVENT, { detail: entry }));
}

function isObserverDisabled(): boolean {
  return Boolean((globalThis as any)[OBSERVER_DISABLED_KEY]);
}

export function installFetchHook(): void {
  if ((globalThis as any)[OBSERVER_INSTALL_KEY]) {
    return;
  }

  const nativeFetch = window.fetch;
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
      console.warn('[Facebook Manager] Network observation disabled after repeated errors.');
    }
  }

  window.fetch = async function observedFetch(...args: FetchArguments): Promise<Response> {
    const [input, init] = args;
    const url = requestUrl(input);
    const method = requestMethod(input, init);
    const observed = !isObserverDisabled() && isGraphQLUrl(url);
    const response = await nativeFetch.apply(this, args);

    if (observed) {
      void captureFetch(url, method, requestBody(input, init), response)
        .catch(() => markFailure());
    }

    return response;
  };

  (globalThis as any)[OBSERVER_INSTALL_KEY] = true;
}

async function captureFetch(
  url: string,
  method: string,
  body: Promise<string | null>,
  response: Response,
): Promise<void> {
  try {
    const text = response.type === 'opaque' ? null : await response.clone().text();
    const responseBody = text !== null && isResponseWithinLimit(text) ? text : null;
    emit({ url, method, requestBody: await body, responseBody, capturedAt: new Date().toISOString() });
  } catch (error) {
    console.warn('[Facebook Manager] Unable to observe a GraphQL fetch response.', error);
  }
}
