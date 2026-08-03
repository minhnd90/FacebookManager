import { vi } from '../i18n/vi';
import { getCurrentUID } from '../services/facebookService';

const UID_STORAGE_KEY = 'facebook_uid';

async function getCachedUID(): Promise<string | null> {
  return await new Promise((resolve) => {
    chrome.storage.local.get([UID_STORAGE_KEY], (result) => {
      const uid = result?.[UID_STORAGE_KEY];
      resolve(typeof uid === 'string' && uid.trim().length > 0 ? uid : null);
    });
  });
}

async function saveCachedUID(uid: string | null): Promise<void> {
  return await new Promise((resolve) => {
    if (uid) {
      chrome.storage.local.set({ [UID_STORAGE_KEY]: uid }, () => resolve());
      return;
    }

    chrome.storage.local.remove([UID_STORAGE_KEY], () => resolve());
  });
}

async function resolveUID(): Promise<string | null> {
  const cachedUID = await getCachedUID();
  if (cachedUID) {
    return cachedUID;
  }

  const uid = await getCurrentUID();
  if (uid) {
    await saveCachedUID(uid);
  }

  return uid;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  console.log(vi.backgroundReceivedMessage, message?.action);

  if (message?.action === 'GET_STATUS') {
    sendResponse({ success: true, data: { enabled: false, reason: vi.backgroundStatusReason } });
    return true;
  }

  if (message?.action === 'GET_UID') {
    (async () => {
      try {
        const uid = await resolveUID();
        sendResponse({ success: true, data: { uid } });
      } catch (error) {
        console.warn(vi.backgroundFailedResolveUid, error);
        sendResponse({ success: false, error: vi.uidResolveError });
      }
    })();
    return true;
  }

  sendResponse({ success: false, error: vi.backgroundStatusReason });
  return true;
});

chrome.runtime.onInstalled.addListener(() => {
  console.log(vi.extensionInstalled);
});
