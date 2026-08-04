import { isGetProfilesMessage, type FacebookProfile, type GetProfilesResponse, type ProfileSort } from '../shared/profiles';
import { listFriends } from '../storage/friendsRepository';
import { listFollowers } from '../storage/followersRepository';
import { listFollowing } from '../storage/followingRepository';

async function loadProfiles(collection: 'friends' | 'followers' | 'following'): Promise<FacebookProfile[]> {
  switch (collection) {
    case 'friends': return listFriends();
    case 'followers': return listFollowers();
    case 'following': return listFollowing();
  }
}

function filterProfiles(profiles: readonly FacebookProfile[], search?: string): FacebookProfile[] {
  if (!search) {
    return [...profiles];
  }

  const query = search.trim().toLowerCase();
  return profiles.filter((profile) => profile.name.toLowerCase().includes(query) || profile.uid.includes(query));
}

function sortProfiles(profiles: FacebookProfile[], sort?: ProfileSort): FacebookProfile[] {
  const sorted = [...profiles];
  switch (sort) {
    case 'uid-asc':
      sorted.sort((a, b) => a.uid.localeCompare(b.uid));
      break;
    case 'uid-desc':
      sorted.sort((a, b) => b.uid.localeCompare(a.uid));
      break;
    case 'name-desc':
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    default:
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }
  return sorted;
}

function paginateProfiles(profiles: readonly FacebookProfile[], page: number, pageSize: number): FacebookProfile[] {
  const start = page * pageSize;
  return profiles.slice(start, start + pageSize);
}

export function registerProfileQuery(): void {
  chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
    if (!isGetProfilesMessage(message)) {
      return false;
    }

    const page = message.page ?? 0;
    const pageSize = message.pageSize ?? 50;

    void loadProfiles(message.collection)
      .then((profiles) => {
        const filtered = sortProfiles(filterProfiles(profiles, message.search), message.sort);
        const paged = paginateProfiles(filtered, page, pageSize);
        sendResponse({ success: true, profiles: paged, total: filtered.length, page, pageSize } satisfies GetProfilesResponse);
      })
      .catch((error: unknown) => {
        console.warn('[Facebook Manager] Unable to load profiles.', error);
        sendResponse({ success: false } satisfies GetProfilesResponse);
      });
    return true;
  });
}
