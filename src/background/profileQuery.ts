import { isGetProfilesMessage, type FacebookProfile, type GetProfilesResponse } from '../shared/profiles';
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

export function registerProfileQuery(): void {
  chrome.runtime.onMessage.addListener((message: unknown, _sender, sendResponse) => {
    if (!isGetProfilesMessage(message)) {
      return false;
    }

    void loadProfiles(message.collection)
      .then((profiles) => sendResponse({ success: true, profiles } satisfies GetProfilesResponse))
      .catch((error: unknown) => {
        console.warn('[Facebook Manager] Unable to load profiles.', error);
        sendResponse({ success: false } satisfies GetProfilesResponse);
      });
    return true;
  });
}
