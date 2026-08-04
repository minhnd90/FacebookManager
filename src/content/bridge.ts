import { injectPageObserver } from './inject';
import { startNetworkBridge } from './network';

console.log('[Facebook Manager] content script started');
startNetworkBridge();
injectPageObserver();
