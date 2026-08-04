import { GET_PROFILES_MESSAGE, type FacebookProfile, type GetProfilesResponse, type ProfileCollection } from '../shared/profiles';
import { exportProfilesAsCsv, exportProfilesAsJson } from './exporters';
import './style.css';

const VIRTUAL_THRESHOLD = 1_000;
const ROW_HEIGHT = 47;
const OVERSCAN = 8;

const list = document.querySelector<HTMLElement>('#list');
const status = document.querySelector<HTMLElement>('#status');
const search = document.querySelector<HTMLInputElement>('#search');
const sort = document.querySelector<HTMLSelectElement>('#sort');
const tabs = [...document.querySelectorAll<HTMLButtonElement>('.tab')];

let collection: ProfileCollection = 'friends';
let profiles: FacebookProfile[] = [];
let filtered: FacebookProfile[] = [];

function text(value: string): Text { return document.createTextNode(value); }

function currentProfiles(): FacebookProfile[] {
  const query = search?.value.trim().toLowerCase() ?? '';
  const result = query
    ? profiles.filter((profile) => profile.name.toLowerCase().includes(query) || profile.uid.includes(query))
    : [...profiles];
  const order = sort?.value ?? 'name-asc';
  result.sort((a, b) => {
    const [field, direction] = order.split('-');
    const comparison = (field === 'uid' ? a.uid.localeCompare(b.uid) : a.name.localeCompare(b.name));
    return direction === 'desc' ? -comparison : comparison;
  });
  return result;
}

function copyUrl(profileUrl: string): void {
  void navigator.clipboard.writeText(profileUrl).then(() => setStatus('Profile URL copied.')).catch(() => setStatus('Unable to copy profile URL.'));
}

function row(profile: FacebookProfile): HTMLElement {
  const element = document.createElement('article');
  element.className = 'row';
  if (profile.avatar) {
    const image = document.createElement('img'); image.className = 'avatar'; image.src = profile.avatar; image.alt = ''; element.append(image);
  }
  const identity = document.createElement('div'); identity.className = 'identity';
  const name = document.createElement('div'); name.className = 'name'; name.append(text(profile.name));
  const uid = document.createElement('div'); uid.className = 'uid'; uid.append(text(profile.uid));
  identity.append(name, uid);
  const copy = document.createElement('button'); copy.className = 'copy'; copy.textContent = 'Copy URL'; copy.addEventListener('click', () => copyUrl(profile.profileUrl));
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
  setStatus('Loading…');
  try {
    const response = await chrome.runtime.sendMessage({ type: GET_PROFILES_MESSAGE, collection }) as GetProfilesResponse;
    profiles = response.success && response.profiles ? response.profiles : [];
    render();
  } catch { profiles = []; setStatus('Unable to load profiles.'); render(); }
}

tabs.forEach((tab) => tab.addEventListener('click', () => {
  collection = tab.dataset.collection as ProfileCollection;
  tabs.forEach((item) => item.classList.toggle('active', item === tab));
  void loadProfiles();
}));
search?.addEventListener('input', () => { if (list) list.scrollTop = 0; render(); });
sort?.addEventListener('change', () => { if (list) list.scrollTop = 0; render(); });
list?.addEventListener('scroll', () => { if (filtered.length > VIRTUAL_THRESHOLD) renderVirtual(); });
document.querySelector<HTMLButtonElement>('#export-json')?.addEventListener('click', () => exportProfilesAsJson(collection, filtered));
document.querySelector<HTMLButtonElement>('#export-csv')?.addEventListener('click', () => exportProfilesAsCsv(collection, filtered));
void loadProfiles();
