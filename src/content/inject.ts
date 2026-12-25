import pageObserverScript from '../injected/main.ts?script&module';

export function injectPageObserver(): void {
  try {
    const scriptPath = typeof pageObserverScript === 'string'
      ? pageObserverScript.replace(/^\/+/, '')
      : String(pageObserverScript);

    if (!chrome?.runtime?.getURL) {
      console.warn('[Facebook Manager] Unable to inject the page observer: runtime unavailable.');
      return;
    }

    const script = document.createElement('script');
    script.src = chrome.runtime.getURL(scriptPath);
    script.type = 'module';
    script.async = false;
    script.onload = () => {
      script.remove();
    };
    script.onerror = () => {
      console.warn('[Facebook Manager] Unable to load the page observer.', script.src);
      script.remove();
    };

    const container = document.head || document.documentElement || document.body;
    if (!container) {
      console.warn('[Facebook Manager] Unable to inject the page observer: no DOM container found.');
      return;
    }

    container.appendChild(script);
  } catch (error) {
    console.warn('[Facebook Manager] Unable to inject the page observer.', error);
  }
}
