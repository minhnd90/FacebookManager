import type { LocaleTexts } from '../i18n/vi';
import { getUIDFromBackground } from '../services/facebookService';

export async function renderAccountInfo(target: HTMLElement, texts: LocaleTexts): Promise<void> {
  try {
    const uid = await getUIDFromBackground();
    target.classList.remove('hidden');
    target.innerHTML = uid
      ? `<div><strong>${texts.uidLabel}</strong> ${uid}</div>`
      : `<div>${texts.uidNotFoundMessage}</div>`;
  } catch (error) {
    console.warn(texts.uiRenderAccountInfoFailed, error);
    target.classList.remove('hidden');
    target.textContent = texts.uidNotFoundMessage;
  }
}

export function disableScanFeature(button: HTMLButtonElement, resultDiv: HTMLElement, texts: LocaleTexts): void {
  button.disabled = true;
  button.classList.add('opacity-50', 'cursor-not-allowed');
  button.textContent = texts.featureDisabledButtonLabel;

  resultDiv.classList.remove('hidden', 'text-red-600', 'bg-red-50');
  resultDiv.textContent = texts.featureDisabledMessage;
}
