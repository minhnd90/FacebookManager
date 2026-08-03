import { vi } from '../i18n/vi';
import { renderAccountInfo } from '../shared/ui';
import './style.css';

const accountInfoDiv = document.getElementById('account-info') as HTMLDivElement | null;
const openPanelBtn = document.getElementById('open-panel-btn') as HTMLButtonElement | null;
const pageHeading = document.getElementById('page-heading') as HTMLHeadingElement | null;

document.title = vi.appTitle;
if (pageHeading) {
  pageHeading.textContent = vi.pageHeading;
}

async function openSidePanel() {
  try {
    const currentWindow = await chrome.windows.getCurrent();

    if (chrome.sidePanel?.setOptions) {
      await chrome.sidePanel.setOptions({
        enabled: true,
        path: chrome.runtime.getURL('src/sidepanel/index.html'),
      });
    }

    if (chrome.sidePanel?.open && typeof currentWindow.id === 'number') {
      await chrome.sidePanel.open({ windowId: currentWindow.id });
    }
  } catch (error) {
    console.error(vi.popupOpenPanelError, error);
  }
}

if (openPanelBtn) {
  openPanelBtn.textContent = vi.openSidePanelButton;
  openPanelBtn.addEventListener('click', openSidePanel);
}

if (accountInfoDiv) {
  renderAccountInfo(accountInfoDiv, vi).catch((err) => {
    console.warn(vi.popupRenderUidError, err);
  });
}
