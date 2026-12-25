import type { InspectorEvent } from './InspectorTypes';

interface InspectorStoreOptions {
  readonly maxEvents: number;
  readonly maxBytes: number;
}

interface StoredInspectorEvent {
  readonly event: InspectorEvent;
  readonly size: number;
}

export class InspectorStore {
  private readonly maxEvents: number;
  private readonly maxBytes: number;
  private readonly queue: StoredInspectorEvent[] = [];
  private totalBytes = 0;

  constructor(options: InspectorStoreOptions) {
    this.maxEvents = options.maxEvents;
    this.maxBytes = options.maxBytes;
  }

  push(event: InspectorEvent): void {
    const serialized = JSON.stringify(event);
    const size = new TextEncoder().encode(serialized).length;
    while (this.queue.length >= this.maxEvents || this.totalBytes + size > this.maxBytes) {
      const removed = this.queue.shift();
      if (!removed) {
        break;
      }
      this.totalBytes -= removed.size;
    }

    if (size > this.maxBytes) {
      return;
    }

    this.queue.push({ event, size });
    this.totalBytes += size;
  }

  snapshot(): InspectorEvent[] {
    return this.queue.map((entry) => entry.event);
  }

  clear(): void {
    this.queue.length = 0;
    this.totalBytes = 0;
  }
}
