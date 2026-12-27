<<<<<<< HEAD
# Sleep Diary (Local-First)
=======
# Sleep Diary App
>>>>>>> 4cd0f33821fa68703bc65104ef8ee7803b1dca2d

A `localhost`-only TypeScript application with 9 sleep-log prompts (based on the Consensus Sleep Diary) and 7 derived sleep statistics with local SQLite persistence (`data/sleep.db`).

## Features

- **12-hour AM/PM keyboard-first time inputs** (no analog clock pickers)
- **Layout toggle** between `single` (all 9 questions on one view) and `grouped` (*Evening*, *Night*, *Morning & Rating* sections)
- **Sleep-night dating** (`YYYY-MM-DD` representing the evening sleep began)
- **Sleep efficiency formula**: `totalSleepTimeMin / totalTimeInBedMin`
- **Local SQLite persistence** with WAL mode and one-click backups

## Prerequisites

- Node.js (LTS recommended)
- npm

## Development

Install dependencies:

```bash
npm install
```

Run both the Fastify backend (`http://127.0.0.1:3001`) and Vite dev server together:

```bash
npm run dev
```

## Verification & Build

Typecheck, test, and build for production:

```bash
npm run typecheck
npm test
npm run build
```

## Backing Up `data/sleep.db`

The SQLite database is stored locally at `data/sleep.db` (and gitignored along with `-wal` and `-shm` files).

### Option 1: In-App Export (Recommended)

Use the backup buttons in the UI, or download directly from the running server:

- **SQLite snapshot:** `GET http://127.0.0.1:3001/api/export/sqlite` (`sleep-diary-backup.db`)
- **JSON export:** `GET http://127.0.0.1:3001/api/export/json` (`sleep-diary-backup.json`)
- **CSV export:** `GET http://127.0.0.1:3001/api/export/csv` (`sleep-diary-backup.csv`)

### Option 2: Manual File Copy

Stop the server first so WAL changes are flushed, then copy `data/sleep.db` to a safe location:

```powershell
# PowerShell
Copy-Item data\sleep.db "data\sleep-backup-$(Get-Date -Format 'yyyy-MM-dd').db"
```

```bash
# macOS / Linux
cp data/sleep.db "data/sleep-backup-$(date +%F).db"
```
