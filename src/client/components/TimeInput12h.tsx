import { useEffect, useRef, useState } from 'react';
import { formatTime12h, parseTime12h, toMinutesFromMidnight } from '../../shared/time.js';

interface TimeInput12hProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function splitTime(value: string): { text: string; period: 'AM' | 'PM' } {
  const match = value.trim().match(/^(.+?)\s*(AM|PM)$/i);
  if (match) {
    return {
      text: (match[1] ?? '').trim(),
      period: (match[2] ?? 'PM').toUpperCase() === 'AM' ? 'AM' : 'PM',
    };
  }
  return { text: value.trim(), period: 'PM' };
}

export function TimeInput12h({ id, label, value, onChange }: TimeInput12hProps) {
  const parsedInitial = splitTime(value);
  const [text, setText] = useState(parsedInitial.text);
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsedInitial.period);
  const [error, setError] = useState<string | null>(null);
  const isFocusedRef = useRef(false);

  useEffect(() => {
    if (isFocusedRef.current) return;
    const next = splitTime(value);
    setText(next.text);
    setPeriod(next.period);
    setError(null);
  }, [value]);

  const validateAndEmit = (nextText: string, nextPeriod: 'AM' | 'PM', formatText: boolean) => {
    const trimmed = nextText.trim();
    if (!trimmed) {
      setError('Enter time as HH:MM');
      return;
    }
    const candidate = /(?:am|pm)$/i.test(trimmed) ? trimmed : `${trimmed} ${nextPeriod}`;
    try {
      const t = parseTime12h(candidate);
      const formatted = formatTime12h(toMinutesFromMidnight(t));
      setError(null);
      setPeriod(t.period);
      if (formatText) {
        setText(`${t.hour}:${String(t.minute).padStart(2, '0')}`);
      }
      onChange(formatted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid time');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <label htmlFor={id} style={{ fontWeight: 500, fontSize: '0.9rem' }}>
        {label}
      </label>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          placeholder="10:30"
          value={text}
          onFocus={() => {
            isFocusedRef.current = true;
          }}
          onChange={(e) => {
            const v = e.target.value;
            setText(v);
            validateAndEmit(v, period, false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              validateAndEmit(text, period, true);
            }
          }}
          onBlur={() => {
            isFocusedRef.current = false;
            validateAndEmit(text, period, true);
          }}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          style={{
            width: '100px',
            padding: '6px 8px',
            fontFamily: 'inherit',
            border: `1px solid ${error ? '#dc2626' : '#cbd5e1'}`,
            borderRadius: '4px',
          }}
        />
        <div role="group" aria-label={`${label} AM/PM`} style={{ display: 'flex', gap: '2px' }}>
          {(['AM', 'PM'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPeriod(p);
                validateAndEmit(text, p, true);
              }}
              aria-pressed={period === p}
              style={{
                padding: '6px 10px',
                border: '1px solid #cbd5e1',
                borderRadius: '4px',
                background: period === p ? '#1e293b' : '#ffffff',
                color: period === p ? '#ffffff' : '#0f172a',
                cursor: 'pointer',
                fontWeight: period === p ? 600 : 400,
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <span id={`${id}-error`} role="alert" style={{ color: '#dc2626', fontSize: '0.8rem' }}>
          {error}
        </span>
      )}
    </div>
  );
}
