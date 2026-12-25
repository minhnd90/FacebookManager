import {
  INSPECTOR_BOOTSTRAP_MESSAGE,
  INSPECTOR_CLEAR_MESSAGE,
  isInspectorEventMessage,
  isInspectorBootstrapResponse,
} from '../debug/inspector/InspectorEvents';
import type { InspectorEvent } from '../debug/inspector/InspectorTypes';

const MAX_EVENTS = 1000;
const MAX_BODY_PREVIEW_CHARS = 1000;

let events: InspectorEvent[] = [];
let inspectorEnabled = true;

const streamElement = document.querySelector<HTMLElement>('#inspector-stream');
const statusElement = document.querySelector<HTMLElement>('#inspector-status');
const clearButton = document.querySelector<HTMLButtonElement>('#inspector-clear');

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return '--:--:--.---';
  }
  return `${date.toLocaleTimeString(undefined, { hour12: false })}.${String(date.getMilliseconds()).padStart(3, '0')}`;
}

function previewBody(body: string | null): string {
  if (body === null || body.length === 0) {
    return '(empty)';
  }
  return body.length <= MAX_BODY_PREVIEW_CHARS
    ? body
    : `${body.slice(0, MAX_BODY_PREVIEW_CHARS)}... [truncated, ${body.length} chars]`;
}

function appendLine(
  container: DocumentFragment | HTMLElement,
  timestamp: string,
  tag: string,
  tagClass: string,
  message: string,
  body?: string,
): void {
  const row = document.createElement('div');
  row.className = 'border-b border-slate-900';

  const header = document.createElement('div');
  const timeSpan = document.createElement('span');
  timeSpan.className = 'text-slate-500';
  timeSpan.textContent = `[${formatTime(timestamp)}] `;

  const tagSpan = document.createElement('span');
  tagSpan.className = `font-semibold ${tagClass}`;
  tagSpan.textContent = `${tag} `;

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;

  header.append(timeSpan, tagSpan, msgSpan);
  row.append(header);

  if (body !== undefined) {
    const bodyEl = document.createElement('div');
    bodyEl.className = 'text-slate-400';
    bodyEl.textContent = body;
    row.append(bodyEl);
  }

  container.append(row);
}

function appendEventLines(container: DocumentFragment | HTMLElement, event: InspectorEvent): void {
  switch (event.type) {
    case 'GRAPHQL_INTERCEPTED': {
      const { entry } = event.payload;
      appendLine(
        container,
        event.timestamp,
        'RES',
        'text-emerald-400',
        `${entry.method} ${entry.url}`,
        previewBody(entry.responseBody),
      );
      break;
    }
    case 'OPERATION_REGISTERED': {
      const name = event.payload.operationName ?? 'unknown';
      const id = event.payload.operationId ? ` (${event.payload.operationId})` : '';
      appendLine(container, event.timestamp, 'OP ', 'text-violet-400', `${name}${id}`);
      break;
    }
    case 'ERROR':
      appendLine(container, event.timestamp, 'ERR', 'text-red-400', `${event.payload.stage}: ${event.payload.message}`);
      break;
    case 'REQUEST_DECODED':
    case 'COLLECTOR_MATCHED':
    case 'COLLECTOR_STARTED':
    case 'COLLECTOR_FINISHED':
    case 'REPOSITORY_UPDATED':
    case 'PIPELINE_FINISHED':
      break;
    default: {
      const exhaustiveCheck: never = event;
      void exhaustiveCheck;
      break;
    }
  }
}

function renderStream(): void {
  if (!streamElement) return;
  if (!inspectorEnabled) {
    streamElement.replaceChildren();
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const event of events) {
    appendEventLines(fragment, event);
  }

  if (!fragment.hasChildNodes()) {
    const empty = document.createElement('div');
    empty.className = 'text-slate-500';
    empty.textContent = 'Waiting for Facebook GraphQL requests...';
    streamElement.replaceChildren(empty);
    return;
  }

  const nearBottom = streamElement.scrollHeight - streamElement.scrollTop - streamElement.clientHeight < 48;
  streamElement.replaceChildren(fragment);
  if (nearBottom) {
    streamElement.scrollTop = streamElement.scrollHeight;
  }
}

function updateStatus(message: string): void {
  if (!statusElement) return;
  statusElement.textContent = message;
  statusElement.classList.remove('hidden');
}

function clearStatus(): void {
  if (!statusElement) return;
  statusElement.classList.add('hidden');
  statusElement.textContent = '';
}

function addEvent(event: InspectorEvent): void {
  if (!inspectorEnabled) return;
  events.push(event);
  if (events.length > MAX_EVENTS) {
    events.splice(0, events.length - MAX_EVENTS);
  }
  renderStream();
}

function describeUnexpectedResponse(response: unknown): string {
  if (response === undefined) {
    return 'undefined';
  }
  try {
    return JSON.stringify(response);
  } catch {
    return String(response);
  }
}

async function loadBootstrap(): Promise<void> {
  try {
    const response = await chrome.runtime.sendMessage({ type: INSPECTOR_BOOTSTRAP_MESSAGE });
    if (!isInspectorBootstrapResponse(response)) {
      inspectorEnabled = false;
      console.warn('[Facebook Manager] Unexpected inspector bootstrap response:', response);
      updateStatus(`Inspector backend returned an unexpected response (received: ${describeUnexpectedResponse(response)}).`);
      renderStream();
      return;
    }

    events = response.payload.events.slice(-MAX_EVENTS);
    clearStatus();
    renderStream();
  } catch (error) {
    inspectorEnabled = false;
    console.warn('[Facebook Manager] Unable to connect to inspector backend.', error);
    updateStatus('Unable to connect to inspector backend.');
    renderStream();
  }
}

function onMessage(message: unknown): void {
  if (!isInspectorEventMessage(message)) {
    return;
  }
  addEvent(message.payload);
}

export function initializeInspectorPanel(): void {
  clearButton?.addEventListener('click', () => {
    events = [];
    renderStream();
    void chrome.runtime.sendMessage({ type: INSPECTOR_CLEAR_MESSAGE }).catch(() => undefined);
  });
  chrome.runtime.onMessage.addListener((message: unknown) => {
    onMessage(message);
    return false;
  });
  clearStatus();
  void loadBootstrap();
}
