import { installFetchHook } from '../injected/fetch-hook';
import { installXhrHook } from '../injected/xhr-hook';

try {
  installFetchHook();
  installXhrHook();
} catch (error) {
  console.warn('[Facebook Manager] Network observer could not be installed.', error);
}
