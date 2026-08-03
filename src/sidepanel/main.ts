import '../popup/style.css';
import { vi } from '../i18n/vi';
import { disableScanFeature, renderAccountInfo } from '../shared/ui';

const scanBtn = document.getElementById('scan-btn') as HTMLButtonElement | null;
const resultDiv = document.getElementById('result') as HTMLDivElement | null;
const accountInfoDiv = document.getElementById('account-info') as HTMLDivElement | null;
const pageHeading = document.getElementById('page-heading') as HTMLHeadingElement | null;

document.title = vi.sidePanelTitle;
if (pageHeading) {
  pageHeading.textContent = vi.pageHeading;
}

if (scanBtn) {
  scanBtn.textContent = vi.scanFriendsButton;
}

if (resultDiv) {
  resultDiv.textContent = vi.scanStatusLabel;
}

if (accountInfoDiv) {
  renderAccountInfo(accountInfoDiv, vi).catch((err) => {
    console.warn(vi.sidePanelRenderUidError, err);
  });
}

if (scanBtn && resultDiv) {
  scanBtn.addEventListener('click', () => disableScanFeature(scanBtn, resultDiv, vi));
}
