import { GRAPHQL_EVENT, isGraphQLUrl, limitBody, type GraphQLLogEntry } from '../shared/graphql';
import { isResponseWithinLimit } from '../graphql/decoder';

type FetchArguments = Parameters<typeof window.fetch>;

function requestUrl(input: RequestInfo | URL): string {
  return input instanceof Request ? input.url : input.toString();
}

function requestMethod(input: RequestInfo | URL, init: RequestInit | undefined): string {
  return init?.method ?? (input instanceof Request ? input.method : 'GET');
}

async function requestBody(input: RequestInfo | URL, init: RequestInit | undefined): Promise<string | null> {
  if (typeof init?.body === 'string') {
    return limitBody(init.body);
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

export function installFetchHook(): void {
  const nativeFetch = window.fetch;

  window.fetch = async function observedFetch(...args: FetchArguments): Promise<Response> {
    const [input, init] = args;
    const url = requestUrl(input);
    const observed = isGraphQLUrl(url);
    const response = await nativeFetch.apply(this, args);

    if (observed) {
      void captureFetch(url, requestMethod(input, init), requestBody(input, init), response);
    }

    return response;
  };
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
