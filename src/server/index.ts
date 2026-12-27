import path from 'node:path';
import { createDatabase } from './db.js';
import { SleepRepository } from './repository.js';
import { buildApp } from './app.js';

const dbPath = path.resolve(process.cwd(), 'data', 'sleep.db');
const db = createDatabase(dbPath);
const repo = new SleepRepository(db);
const app = buildApp(repo);

const port = Number(process.env.PORT ?? 3001);

app.listen({ host: '127.0.0.1', port }).then(
  (address) => {
    console.log(`Sleep Diary API listening on ${address}`);
  },
  (err) => {
    console.error(err);
    process.exit(1);
  },
);
