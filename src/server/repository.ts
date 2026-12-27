import type Database from 'better-sqlite3';
import type { SleepDiaryEntry, SleepDiaryInput, SleepQualityRating } from '../shared/types.js';
import { computeSleepStats } from '../shared/stats.js';

interface SleepEntryRow {
  sleep_night_date: string;
  got_into_bed: string;
  tried_to_sleep: string;
  sleep_latency_min: number;
  awakenings_count: number;
  awakenings_duration_min: number;
  final_awakening: string;
  after_final_awakening_min: number;
  got_out_of_bed: string;
  sleep_quality: number;
  updated_at: string;
}

function rowToEntry(row: SleepEntryRow): SleepDiaryEntry {
  const input: SleepDiaryInput = {
    sleepNightDate: row.sleep_night_date,
    gotIntoBed: row.got_into_bed,
    triedToSleep: row.tried_to_sleep,
    sleepLatencyMin: row.sleep_latency_min,
    awakeningsCount: row.awakenings_count,
    awakeningsDurationMin: row.awakenings_duration_min,
    finalAwakening: row.final_awakening,
    afterFinalAwakeningMin: row.after_final_awakening_min,
    gotOutOfBed: row.got_out_of_bed,
    sleepQuality: row.sleep_quality as SleepQualityRating,
  };
  return {
    ...input,
    stats: computeSleepStats(input),
    updatedAt: row.updated_at,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export class SleepRepository {
  constructor(private readonly db: Database.Database) {}

  upsertEntry(input: SleepDiaryInput): SleepDiaryEntry {
    const stats = computeSleepStats(input);
    const updatedAt = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO sleep_entries (
        sleep_night_date,
        got_into_bed,
        tried_to_sleep,
        sleep_latency_min,
        awakenings_count,
        awakenings_duration_min,
        final_awakening,
        after_final_awakening_min,
        got_out_of_bed,
        sleep_quality,
        updated_at
      ) VALUES (
        @sleepNightDate,
        @gotIntoBed,
        @triedToSleep,
        @sleepLatencyMin,
        @awakeningsCount,
        @awakeningsDurationMin,
        @finalAwakening,
        @afterFinalAwakeningMin,
        @gotOutOfBed,
        @sleepQuality,
        @updatedAt
      )
      ON CONFLICT(sleep_night_date) DO UPDATE SET
        got_into_bed = excluded.got_into_bed,
        tried_to_sleep = excluded.tried_to_sleep,
        sleep_latency_min = excluded.sleep_latency_min,
        awakenings_count = excluded.awakenings_count,
        awakenings_duration_min = excluded.awakenings_duration_min,
        final_awakening = excluded.final_awakening,
        after_final_awakening_min = excluded.after_final_awakening_min,
        got_out_of_bed = excluded.got_out_of_bed,
        sleep_quality = excluded.sleep_quality,
        updated_at = excluded.updated_at
    `);

    stmt.run({
      ...input,
      updatedAt,
    });

    return {
      ...input,
      stats,
      updatedAt,
    };
  }

  getEntry(sleepNightDate: string): SleepDiaryEntry | null {
    const row = this.db
      .prepare(`SELECT * FROM sleep_entries WHERE sleep_night_date = ?`)
      .get(sleepNightDate) as SleepEntryRow | undefined;
    return row ? rowToEntry(row) : null;
  }

  listEntries(limit?: number): SleepDiaryEntry[] {
    if (limit !== undefined) {
      const rows = this.db
        .prepare(`SELECT * FROM sleep_entries ORDER BY sleep_night_date DESC LIMIT ?`)
        .all(limit) as SleepEntryRow[];
      return rows.map(rowToEntry);
    }
    const rows = this.db
      .prepare(`SELECT * FROM sleep_entries ORDER BY sleep_night_date DESC`)
      .all() as SleepEntryRow[];
    return rows.map(rowToEntry);
  }

  deleteEntry(sleepNightDate: string): boolean {
    const result = this.db
      .prepare(`DELETE FROM sleep_entries WHERE sleep_night_date = ?`)
      .run(sleepNightDate);
    return result.changes > 0;
  }

  exportJson(): string {
    return JSON.stringify(this.listEntries(), null, 2);
  }

  exportCsv(): string {
    const headers = [
      'sleepNightDate',
      'gotIntoBed',
      'triedToSleep',
      'sleepLatencyMin',
      'awakeningsCount',
      'awakeningsDurationMin',
      'finalAwakening',
      'afterFinalAwakeningMin',
      'gotOutOfBed',
      'sleepQuality',
      'totalSleepTimeMin',
      'timeToFallAsleepMin',
      'timeAwakeMiddleOfNightMin',
      'sleepEfficiencyPct',
      'totalTimeInBedMin',
      'sleepTimeFormatted',
      'riseTimeFormatted',
      'updatedAt',
    ];

    const entries = this.listEntries();
    const lines = [headers.join(',')];

    for (const entry of entries) {
      lines.push(
        [
          entry.sleepNightDate,
          entry.gotIntoBed,
          entry.triedToSleep,
          entry.sleepLatencyMin,
          entry.awakeningsCount,
          entry.awakeningsDurationMin,
          entry.finalAwakening,
          entry.afterFinalAwakeningMin,
          entry.gotOutOfBed,
          entry.sleepQuality,
          entry.stats.totalSleepTimeMin,
          entry.stats.timeToFallAsleepMin,
          entry.stats.timeAwakeMiddleOfNightMin,
          entry.stats.sleepEfficiencyPct,
          entry.stats.totalTimeInBedMin,
          entry.stats.sleepTimeFormatted,
          entry.stats.riseTimeFormatted,
          entry.updatedAt,
        ]
          .map(escapeCsvCell)
          .join(','),
      );
    }

    return lines.join('\n');
  }

  async backupSqliteFile(destPath: string): Promise<void> {
    await this.db.backup(destPath);
  }
}
