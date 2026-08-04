import type { FacebookProfile, ProfileCollection } from '../shared/profiles';

function download(filename: string, content: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvValue(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export function exportProfilesAsJson(collection: ProfileCollection, profiles: readonly FacebookProfile[]): void {
  download(`${collection}.json`, JSON.stringify(profiles, null, 2), 'application/json');
}

export function exportProfilesAsCsv(collection: ProfileCollection, profiles: readonly FacebookProfile[]): void {
  const rows = [
    'uid,name,profileUrl,avatar',
    ...profiles.map((profile) => [
      profile.uid,
      profile.name,
      profile.profileUrl,
      profile.avatar ?? '',
    ].map(csvValue).join(',')),
  ];
  download(`${collection}.csv`, rows.join('\n'), 'text/csv');
}
