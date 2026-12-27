import type { SleepDiaryEntry, SleepDiaryInput } from '../shared/types.js';

export const BACKUP_URLS = {
  sqlite: '/api/export/sqlite',
  json: '/api/export/json',
  csv: '/api/export/csv',
} as const;

export async function fetchEntries(): Promise<SleepDiaryEntry[]> {
  const res = await fetch('/api/entries');
  if (!res.ok) {
    throw new Error(`Failed to fetch entries (${res.status})`);
  }
  return (await res.json()) as SleepDiaryEntry[];
}

export async function saveEntry(input: SleepDiaryInput): Promise<SleepDiaryEntry> {
  const res = await fetch(`/api/entries/${encodeURIComponent(input.sleepNightDate)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Failed to save entry (${res.status})${text ? `: ${text}` : ''}`);
  }
  return (await res.json()) as SleepDiaryEntry;
}

export async function deleteEntry(sleepNightDate: string): Promise<{ deleted: boolean }> {
  const res = await fetch(`/api/entries/${encodeURIComponent(sleepNightDate)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    throw new Error(`Failed to delete entry (${res.status})`);
  }
  return (await res.json()) as { deleted: boolean };
}
