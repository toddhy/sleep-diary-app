import { describe, expect, it } from 'vitest';
import { createDatabase } from '../src/server/db.js';
import { SleepRepository } from '../src/server/repository.js';
import type { SleepDiaryInput } from '../src/shared/types.js';

const sampleInput: SleepDiaryInput = {
  sleepNightDate: '2026-12-25',
  gotIntoBed: '10:30 PM',
  triedToSleep: '11:00 PM',
  sleepLatencyMin: 20,
  awakeningsCount: 1,
  awakeningsDurationMin: 10,
  finalAwakening: '06:30 AM',
  afterFinalAwakeningMin: 10,
  gotOutOfBed: '07:00 AM',
  sleepQuality: 4,
};

describe('SleepRepository', () => {
  it('supports upsert, get, list, delete, and json/csv exports', () => {
    const db = createDatabase(':memory:');
    const repo = new SleepRepository(db);

    const saved = repo.upsertEntry(sampleInput);
    expect(saved.sleepNightDate).toBe('2026-12-25');
    expect(saved.stats.totalSleepTimeMin).toBe(420);

    const fetched = repo.getEntry('2026-12-25');
    expect(fetched?.stats.sleepEfficiencyPct).toBe(82.4);

    repo.upsertEntry({ ...sampleInput, sleepNightDate: '2026-12-26', sleepQuality: 5 });
    const list = repo.listEntries();
    expect(list.map((e) => e.sleepNightDate)).toEqual(['2026-12-26', '2026-12-25']);

    const json = JSON.parse(repo.exportJson()) as unknown[];
    expect(json).toHaveLength(2);

    const csv = repo.exportCsv();
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toContain('totalSleepTimeMin');
    expect(lines[0]).toContain('sleepEfficiencyPct');

    expect(repo.deleteEntry('2026-12-25')).toBe(true);
    expect(repo.getEntry('2026-12-25')).toBeNull();
    expect(repo.deleteEntry('2026-12-25')).toBe(false);
  });
});
