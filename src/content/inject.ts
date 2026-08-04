import pageObserverScript from '../injected/main.ts?script&module';

export function injectPageObserver(): void {
  try {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL(pageObserverScript);
    script.type = 'module';
    script.async = false;
    script.onload = () => script.remove();
    script.onerror = () => {
      console.warn('[Facebook Manager] Unable to load the page observer.');
      script.remove();
    };
    document.documentElement.append(script);
  } catch (error) {
    console.warn('[Facebook Manager] Unable to inject the page observer.', error);
  }
}
