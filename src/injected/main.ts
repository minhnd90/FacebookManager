import { installFetchHook } from './fetch-hook';
import { installXhrHook } from './xhr-hook';

try {
  installFetchHook();
  installXhrHook();
  console.log('[Facebook Manager] injected page observer installed');
} catch (error) {
  console.warn('[Facebook Manager] Network observer could not be installed.', error);
}
