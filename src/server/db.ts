import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export function createDatabase(dbPath: string): Database.Database {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS sleep_entries (
      sleep_night_date TEXT PRIMARY KEY,
      got_into_bed TEXT NOT NULL,
      tried_to_sleep TEXT NOT NULL,
      sleep_latency_min INTEGER NOT NULL,
      awakenings_count INTEGER NOT NULL,
      awakenings_duration_min INTEGER NOT NULL,
      final_awakening TEXT NOT NULL,
      after_final_awakening_min INTEGER NOT NULL,
      got_out_of_bed TEXT NOT NULL,
      sleep_quality INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  return db;
}
