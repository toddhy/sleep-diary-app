import type { FormEvent } from 'react';
import type { LayoutMode, SleepDiaryInput, SleepQualityRating } from '../../shared/types.js';
import { TimeInput12h } from './TimeInput12h.js';

interface DiaryFormProps {
  value: SleepDiaryInput;
  onChange: (next: SleepDiaryInput) => void;
  onSubmit: (e: FormEvent) => void;
  layoutMode: LayoutMode;
  saving: boolean;
}

const QUALITY_LABELS: Record<SleepQualityRating, string> = {
  1: '1 Very poor',
  2: '2 Poor',
  3: '3 Fair',
  4: '4 Good',
  5: '5 Very good',
};

function NumberField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <label htmlFor={id} style={{ fontWeight: 500, fontSize: '0.9rem' }}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        step={1}
        value={value}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          onChange(Number.isNaN(parsed) || parsed < 0 ? 0 : parsed);
        }}
        style={{
          width: '100px',
          padding: '6px 8px',
          border: '1px solid #cbd5e1',
          borderRadius: '4px',
        }}
      />
    </div>
  );
}

export function DiaryForm({ value, onChange, onSubmit, layoutMode, saving }: DiaryFormProps) {
  const update = <K extends keyof SleepDiaryInput>(key: K, fieldValue: SleepDiaryInput[K]) => {
    onChange({ ...value, [key]: fieldValue });
  };

  const q1 = (
    <TimeInput12h
      id="gotIntoBed"
      label="1. What time did you get into bed?"
      value={value.gotIntoBed}
      onChange={(v) => update('gotIntoBed', v)}
    />
  );
  const q2 = (
    <TimeInput12h
      id="triedToSleep"
      label="2. What time did you try to go to sleep?"
      value={value.triedToSleep}
      onChange={(v) => update('triedToSleep', v)}
    />
  );
  const q3 = (
    <NumberField
      id="sleepLatencyMin"
      label="3. How long did it take you to fall asleep? (min)"
      value={value.sleepLatencyMin}
      onChange={(n) => update('sleepLatencyMin', n)}
    />
  );
  const q4 = (
    <NumberField
      id="awakeningsCount"
      label="4. How many times did you wake up (not counting final)?"
      value={value.awakeningsCount}
      onChange={(n) => update('awakeningsCount', n)}
    />
  );
  const q5 = (
    <NumberField
      id="awakeningsDurationMin"
      label="5. In total, how long did those awakenings last? (min)"
      value={value.awakeningsDurationMin}
      onChange={(n) => update('awakeningsDurationMin', n)}
    />
  );
  const q6 = (
    <TimeInput12h
      id="finalAwakening"
      label="6. What time was your final awakening?"
      value={value.finalAwakening}
      onChange={(v) => update('finalAwakening', v)}
    />
  );
  const q7 = (
    <NumberField
      id="afterFinalAwakeningMin"
      label="7. After your final awakening, how long did you try to sleep? (min)"
      value={value.afterFinalAwakeningMin}
      onChange={(n) => update('afterFinalAwakeningMin', n)}
    />
  );
  const q8 = (
    <TimeInput12h
      id="gotOutOfBed"
      label="8. What time did you get out of bed for the day?"
      value={value.gotOutOfBed}
      onChange={(v) => update('gotOutOfBed', v)}
    />
  );
  const q9 = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>
        9. How would you rate the quality of your sleep?
      </span>
      <div role="group" aria-label="Sleep quality rating" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {([1, 2, 3, 4, 5] as const).map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => update('sleepQuality', rating)}
            aria-pressed={value.sleepQuality === rating}
            style={{
              padding: '6px 10px',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              background: value.sleepQuality === rating ? '#1e293b' : '#ffffff',
              color: value.sleepQuality === rating ? '#ffffff' : '#0f172a',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            {QUALITY_LABELS[rating]}
          </button>
        ))}
      </div>
    </div>
  );

  const fieldsetStyle = {
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '12px',
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {layoutMode === 'single' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {q1}
          {q2}
          {q3}
          {q4}
          {q5}
          {q6}
          {q7}
          {q8}
          {q9}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <fieldset style={fieldsetStyle}>
            <legend style={{ fontWeight: 600, padding: '0 6px' }}>Evening</legend>
            {q1}
            {q2}
            {q3}
          </fieldset>
          <fieldset style={fieldsetStyle}>
            <legend style={{ fontWeight: 600, padding: '0 6px' }}>Night</legend>
            {q4}
            {q5}
          </fieldset>
          <fieldset style={fieldsetStyle}>
            <legend style={{ fontWeight: 600, padding: '0 6px' }}>Morning &amp; Rating</legend>
            {q6}
            {q7}
            {q8}
            {q9}
          </fieldset>
        </div>
      )}

      <div>
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '8px 18px',
            background: saving ? '#64748b' : '#0f172a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '4px',
            cursor: saving ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          {saving ? 'Saving…' : 'Save entry'}
        </button>
      </div>
    </form>
  );
}
