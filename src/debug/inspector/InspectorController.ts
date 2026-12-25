import { INSPECTOR_EVENT_MESSAGE } from './InspectorEvents';
import { InspectorStore } from './InspectorStore';
import type { InspectorEvent, InspectorEventPayloadMap, InspectorEventType } from './InspectorTypes';

function generateInspectorId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `inspector-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export class InspectorController {
  private static instanceValue: InspectorController | null = null;
  public static get instance(): InspectorController {
    if (!this.instanceValue) {
      this.instanceValue = new InspectorController();
    }
    return this.instanceValue;
  }

  private readonly store = new InspectorStore({ maxEvents: 1000, maxBytes: 5_000_000 });

  private constructor() {}

  public emit<T extends InspectorEventType>(type: T, payload: InspectorEventPayloadMap[T], requestId: string): void {
    const event = {
      id: generateInspectorId(),
      requestId,
      timestamp: new Date().toISOString(),
      type,
      payload,
    } as InspectorEvent;

    this.store.push(event);
    this.sendToInspectorFrontend(event);
  }

  public snapshot(): InspectorEvent[] {
    return this.store.snapshot();
  }

  public clear(): void {
    this.store.clear();
  }

  private sendToInspectorFrontend(event: InspectorEvent): void {
    try {
      void chrome.runtime.sendMessage({ type: INSPECTOR_EVENT_MESSAGE, payload: event }).catch(() => undefined);
    } catch {
      // Ignore delivery failures when no inspector view is open.
    }
  }
}
