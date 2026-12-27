import { type FormEvent, useEffect, useState } from 'react';
import type { LayoutMode, SleepDiaryEntry, SleepDiaryInput } from '../shared/types.js';
import { deleteEntry, fetchEntries, saveEntry } from './api.js';
import { BackupBar } from './components/BackupBar.js';
import { DiaryForm } from './components/DiaryForm.js';
import { StatsPanel } from './components/StatsPanel.js';

const LAYOUT_STORAGE_KEY = 'sleep-diary:layout-mode';

function yesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function defaultInput(sleepNightDate: string): SleepDiaryInput {
  return {
    sleepNightDate,
    gotIntoBed: '10:30 PM',
    triedToSleep: '11:00 PM',
    sleepLatencyMin: 20,
    awakeningsCount: 1,
    awakeningsDurationMin: 15,
    finalAwakening: '06:30 AM',
    afterFinalAwakeningMin: 10,
    gotOutOfBed: '07:00 AM',
    sleepQuality: 3,
  };
}

function entryToInput(entry: SleepDiaryEntry): SleepDiaryInput {
  return {
    sleepNightDate: entry.sleepNightDate,
    gotIntoBed: entry.gotIntoBed,
    triedToSleep: entry.triedToSleep,
    sleepLatencyMin: entry.sleepLatencyMin,
    awakeningsCount: entry.awakeningsCount,
    awakeningsDurationMin: entry.awakeningsDurationMin,
    finalAwakening: entry.finalAwakening,
    afterFinalAwakeningMin: entry.afterFinalAwakeningMin,
    gotOutOfBed: entry.gotOutOfBed,
    sleepQuality: entry.sleepQuality,
  };
}

function loadLayoutMode(): LayoutMode {
  try {
    const stored = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    return stored === 'grouped' ? 'grouped' : 'single';
  } catch {
    return 'single';
  }
}

export function App() {
  const [entries, setEntries] = useState<SleepDiaryEntry[]>([]);
  const [sleepNightDate, setSleepNightDate] = useState<string>(yesterdayDateString);
  const [formValue, setFormValue] = useState<SleepDiaryInput>(() =>
    defaultInput(yesterdayDateString()),
  );
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(loadLayoutMode);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, layoutMode);
    } catch {
      // ignore storage errors
    }
  }, [layoutMode]);

  useEffect(() => {
    let active = true;
    fetchEntries()
      .then((list) => {
        if (!active) return;
        setEntries(list);
        const match = list.find((e) => e.sleepNightDate === sleepNightDate);
        if (match) {
          setFormValue(entryToInput(match));
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(err instanceof Error ? err.message : 'Failed to load entries');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDateChange = (nextDate: string) => {
    setSleepNightDate(nextDate);
    setStatusMessage(null);
    setErrorMessage(null);
    const match = entries.find((e) => e.sleepNightDate === nextDate);
    setFormValue(match ? entryToInput(match) : defaultInput(nextDate));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const saved = await saveEntry({ ...formValue, sleepNightDate });
      setEntries((prev) =>
        [saved, ...prev.filter((item) => item.sleepNightDate !== saved.sleepNightDate)].sort(
          (a, b) => b.sleepNightDate.localeCompare(a.sleepNightDate),
        ),
      );
      setStatusMessage(`Saved ${saved.sleepNightDate}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (date: string) => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await deleteEntry(date);
      setEntries((prev) => prev.filter((item) => item.sleepNightDate !== date));
      if (date === sleepNightDate) {
        setFormValue(defaultInput(date));
      }
      setStatusMessage(`Deleted ${date}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete entry');
    }
  };

  return (
    <div
      style={{
        maxWidth: '980px',
        margin: '0 auto',
        padding: '20px 16px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        color: '#0f172a',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '12px',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '1.4rem' }}>Consensus Sleep Diary</h1>
        <BackupBar />
      </header>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
        }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 500 }}>
          Sleep night (evening):
          <input
            type="date"
            value={sleepNightDate}
            onChange={(e) => handleDateChange(e.target.value)}
            style={{ padding: '6px 8px', border: '1px solid #cbd5e1', borderRadius: '4px' }}
          />
        </label>

        <div role="group" aria-label="Form layout" style={{ display: 'flex', gap: '4px' }}>
          {(['single', 'grouped'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setLayoutMode(mode)}
              aria-pressed={layoutMode === mode}
              style={{
                padding: '6px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '4px',
                background: layoutMode === mode ? '#1e293b' : '#ffffff',
                color: layoutMode === mode ? '#ffffff' : '#0f172a',
                cursor: 'pointer',
              }}
            >
              {mode === 'single' ? 'Single page' : 'Grouped'}
            </button>
          ))}
        </div>
      </div>

      {statusMessage && (
        <p role="status" style={{ color: '#15803d', margin: '0 0 12px', fontSize: '0.9rem' }}>
          {statusMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" style={{ color: '#dc2626', margin: '0 0 12px', fontSize: '0.9rem' }}>
          {errorMessage}
        </p>
      )}

      <main
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 300px',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        <DiaryForm
          value={formValue}
          onChange={setFormValue}
          onSubmit={handleSubmit}
          layoutMode={layoutMode}
          saving={saving}
        />

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <StatsPanel input={formValue} />

          <section style={{ padding: '14px', border: '1px solid #cbd5e1', borderRadius: '6px' }}>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.05rem' }}>
              Saved Nights ({entries.length})
            </h2>
            {entries.length === 0 ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.88rem' }}>No entries yet.</p>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {entries.map((entry) => (
                  <li
                    key={entry.sleepNightDate}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '0.88rem',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleDateChange(entry.sleepNightDate)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: entry.sleepNightDate === sleepNightDate ? '#0f172a' : '#2563eb',
                        fontWeight: entry.sleepNightDate === sleepNightDate ? 700 : 400,
                        textAlign: 'left',
                      }}
                    >
                      {entry.sleepNightDate} ({entry.stats.sleepEfficiencyPct.toFixed(1)}%)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.sleepNightDate)}
                      aria-label={`Delete ${entry.sleepNightDate}`}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#dc2626',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                      }}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </main>
    </div>
  );
}
