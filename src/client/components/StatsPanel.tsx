import type { SleepDiaryInput } from '../../shared/types.js';
import { computeSleepStats } from '../../shared/stats.js';

interface StatsPanelProps {
  input: SleepDiaryInput;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function StatsPanel({ input }: StatsPanelProps) {
  let stats;
  try {
    stats = computeSleepStats(input);
  } catch {
    return (
      <section style={{ padding: '14px', border: '1px solid #e2e8f0', borderRadius: '6px' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem' }}>Live Sleep Stats</h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          Fix invalid time inputs to preview derived stats.
        </p>
      </section>
    );
  }

  const rows: Array<[string, string]> = [
    ['Total sleep time', formatDuration(stats.totalSleepTimeMin)],
    ['Time to fall asleep', `${stats.timeToFallAsleepMin} min`],
    ['Time awake in middle of night', `${stats.timeAwakeMiddleOfNightMin} min`],
    ['Sleep efficiency', `${stats.sleepEfficiencyPct.toFixed(1)}%`],
    ['Total time in bed', formatDuration(stats.totalTimeInBedMin)],
    ['Sleep time', stats.sleepTimeFormatted],
    ['Rise time', stats.riseTimeFormatted],
  ];

  return (
    <section
      style={{
        padding: '14px',
        border: '1px solid #cbd5e1',
        borderRadius: '6px',
        background: '#f8fafc',
      }}
    >
      <h2 style={{ margin: '0 0 10px', fontSize: '1.05rem' }}>Live Sleep Stats</h2>
      <dl
        style={{
          margin: 0,
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          rowGap: '6px',
          columnGap: '16px',
          fontSize: '0.92rem',
        }}
      >
        {rows.map(([label, val]) => (
          <div key={label} style={{ display: 'contents' }}>
            <dt style={{ color: '#475569' }}>{label}</dt>
            <dd style={{ margin: 0, fontWeight: 600, textAlign: 'right' }}>{val}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
