import { CLEAR_ALL_DATA_MESSAGE } from '../shared/messages';
import {
  GET_PROFILES_MESSAGE,
  type FacebookProfile,
  type GetProfilesResponse,
  type ProfileCollection
}
  from '../shared/profiles';
import { exportProfilesAsCsv, exportProfilesAsJson } from './exporters';
import { initializeInspectorPanel } from './inspector';
import './style.css';

const VIRTUAL_THRESHOLD = 1_000;
const ROW_HEIGHT = 47;
const OVERSCAN = 8;
const PROFILE_PAGE_SIZE = 500;

const inspectorPanel = document.querySelector<HTMLElement>('#inspector-panel');
let inspectorInitialized = false;

const list = document.querySelector<HTMLElement>('#list');
const status = document.querySelector<HTMLElement>('#status');
const search = document.querySelector<HTMLInputElement>('#search');
const tabs = [...document.querySelectorAll<HTMLButtonElement>('.tab')];

let collection: ProfileCollection = 'friends';
let profiles: FacebookProfile[] = [];
let filtered: FacebookProfile[] = [];
let loadRequestId = 0;

function text(value: string): Text { return document.createTextNode(value); }

function currentProfiles(): FacebookProfile[] {
  const query = search?.value.trim().toLowerCase() ?? '';
  return query
    ? profiles.filter((profile) => profile.name.toLowerCase().includes(query) || profile.uid.includes(query))
    : [...profiles];
}

function copyUrl(profileUrl: string): void {
  void navigator.clipboard.writeText(profileUrl).then(() => setStatus('Profile URL copied.')).catch(() => setStatus('Unable to copy profile URL.'));
}

function row(profile: FacebookProfile): HTMLElement {
  const element = document.createElement('article');
  element.className = 'group flex items-center gap-4 border border-slate-200 bg-slate-50 px-4 py-4 shadow-sm transition hover:border-slate-300 hover:bg-slate-100';
  if (profile.avatar) {
    const image = document.createElement('img');
    image.className = 'h-12 w-12 shrink-0 border border-slate-200 object-cover';
    image.src = profile.avatar;
    image.alt = '';
    element.append(image);
  }
  const identity = document.createElement('div');
  identity.className = 'min-w-0 flex-1';
  const name = document.createElement('div');
  name.className = 'truncate text-base font-semibold text-slate-900';
  name.append(text(profile.name));
  const uid = document.createElement('div');
  uid.className = 'mt-1 truncate text-sm text-slate-500';
  uid.append(text(profile.uid));
  identity.append(name, uid);
  const copy = document.createElement('button');
  copy.className = 'border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200';
  copy.type = 'button';
  copy.textContent = 'Copy URL';
  copy.addEventListener('click', () => copyUrl(profile.profileUrl));
  element.append(identity, copy);
  return element;
}

function renderVirtual(): void {
  if (!list) return;
  const start = Math.max(0, Math.floor(list.scrollTop / ROW_HEIGHT) - OVERSCAN);
  const end = Math.min(filtered.length, start + Math.ceil(list.clientHeight / ROW_HEIGHT) + OVERSCAN * 2);
  const spacer = document.createElement('div'); spacer.style.height = `${filtered.length * ROW_HEIGHT}px`; spacer.style.position = 'relative';
  const rows = document.createElement('div'); rows.style.position = 'absolute'; rows.style.left = '0'; rows.style.right = '0'; rows.style.transform = `translateY(${start * ROW_HEIGHT}px)`;
  filtered.slice(start, end).forEach((profile) => rows.append(row(profile)));
  spacer.append(rows); list.replaceChildren(spacer);
}

function render(): void {
  if (!list) return;
  filtered = currentProfiles();
  setStatus(`${filtered.length} ${collection}`);
  if (filtered.length === 0) { list.replaceChildren(Object.assign(document.createElement('p'), { className: 'empty', textContent: 'No profiles found.' })); return; }
  if (filtered.length > VIRTUAL_THRESHOLD) { renderVirtual(); return; }
  list.replaceChildren(...filtered.map(row));
}

function setStatus(value: string): void { if (status) status.textContent = value; }

async function loadProfiles(): Promise<void> {
  const requestId = ++loadRequestId;
  const targetCollection = collection;
  setStatus('Loading…');
  try {
    const loaded: FacebookProfile[] = [];
    let page = 0;
    let total = Infinity;

    while (loaded.length < total) {
      const response = await chrome.runtime.sendMessage({
        type: GET_PROFILES_MESSAGE,
        collection: targetCollection,
        page,
        pageSize: PROFILE_PAGE_SIZE,
      }) as GetProfilesResponse;

      if (requestId !== loadRequestId) {
        return;
      }

      if (!response?.success || !response.profiles) {
        break;
      }

      loaded.push(...response.profiles);
      total = typeof response.total === 'number' ? response.total : loaded.length;

      if (response.profiles.length < PROFILE_PAGE_SIZE) {
        break;
      }

      page += 1;
    }

    if (requestId !== loadRequestId) {
      return;
    }

    profiles = loaded;
    render();
  } catch {
    if (requestId !== loadRequestId) {
      return;
    }
    profiles = [];
    setStatus('Unable to load profiles.');
    render();
  }
}

function setInspectorOpen(open: boolean): void {
  if (!inspectorPanel) return;
  inspectorPanel.classList.toggle('hidden', !open);
  inspectorPanel.classList.toggle('flex', open);
  if (open && !inspectorInitialized) {
    inspectorInitialized = true;
    initializeInspectorPanel();
  }
}

tabs.forEach((tab) => tab.addEventListener('click', () => {
  const target = tab.dataset.collection as string;

  if (target === 'inspector') {
    const isOpen = inspectorPanel ? !inspectorPanel.classList.contains('hidden') : false;
    setInspectorOpen(!isOpen);
    tab.classList.toggle('active', !isOpen);
    return;
  }

  tabs.forEach((item) => item.classList.toggle('active', item === tab));
  setInspectorOpen(false);
  collection = target as ProfileCollection;
  void loadProfiles();
}));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || clearConfirmDialog?.open) {
    return;
  }

  if (inspectorPanel && !inspectorPanel.classList.contains('hidden')) {
    setInspectorOpen(false);
    tabs.forEach((item) => {
      if (item.dataset.collection === 'inspector') {
        item.classList.remove('active');
      }
    });
  }
});
// Reserved for future use: wired to the hidden search/export controls in #profiles-panel.
search?.addEventListener('input', () => { if (list) list.scrollTop = 0; render(); });
list?.addEventListener('scroll', () => { if (filtered.length > VIRTUAL_THRESHOLD) renderVirtual(); });
document.querySelector<HTMLButtonElement>('#export-json')?.addEventListener('click', () => exportProfilesAsJson(collection, filtered));
document.querySelector<HTMLButtonElement>('#export-csv')?.addEventListener('click', () => exportProfilesAsCsv(collection, filtered));
const clearConfirmDialog = document.querySelector<HTMLDialogElement>('#clear-confirm-dialog');

async function clearAllData(): Promise<void> {
  setStatus('Clearing stored data...');
  try {
    const response = await chrome.runtime.sendMessage({ type: CLEAR_ALL_DATA_MESSAGE });
    if (response && response.success) {
      loadRequestId += 1;
      profiles = [];
      render();
      setStatus('All stored data cleared.');
    } else {
      setStatus('Unable to clear stored data.');
    }
  } catch {
    setStatus('Unable to clear stored data.');
  }
}

document.querySelector<HTMLButtonElement>('#clear-data')?.addEventListener('click', () => {
  if (clearConfirmDialog) {
    clearConfirmDialog.showModal();
    return;
  }

  if (window.confirm('Clear all locally stored Facebook data? This cannot be undone.')) {
    void clearAllData();
  }
});

document.querySelector<HTMLButtonElement>('#clear-confirm-cancel')?.addEventListener('click', () => {
  clearConfirmDialog?.close();
});

document.querySelector<HTMLButtonElement>('#clear-confirm-accept')?.addEventListener('click', () => {
  clearConfirmDialog?.close();
  void clearAllData();
});
void loadProfiles();
