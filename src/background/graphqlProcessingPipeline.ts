import { CollectorManager } from '../graphql/collectors/collectorManager';
import { collectors } from '../graphql/collectors/allCollectors';
import type { ProcessedGraphQLEvent } from '../shared/processedGraphQL';
import { InspectorController } from '../debug/inspector/InspectorController';

const collectorManager = new CollectorManager();
collectorManager.registerAll(collectors);

export async function processGraphQLLog(event: ProcessedGraphQLEvent, requestId: string): Promise<void> {
  const startTime = Date.now();
  let pipelineSuccess = true;

  try {
    await collectorManager.process(event, requestId);
  } catch (error) {
    pipelineSuccess = false;
    InspectorController.instance.emit('ERROR', {
      stage: 'pipeline',
      message: String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, requestId);
  } finally {
    InspectorController.instance.emit('PIPELINE_FINISHED', {
      totalDurationMs: Date.now() - startTime,
      success: pipelineSuccess,
    }, requestId);
  }
}
