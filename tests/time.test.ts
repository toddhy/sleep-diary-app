import { describe, expect, it } from 'vitest';
import { formatTime12h, parseTime12h, toTimelineMinute } from '../src/shared/time.js';

describe('parseTime12h', () => {
  it('parses standard 12h formats', () => {
    expect(parseTime12h('10:30 PM')).toEqual({ hour: 10, minute: 30, period: 'PM' });
    expect(parseTime12h('1030pm')).toEqual({ hour: 10, minute: 30, period: 'PM' });
    expect(parseTime12h('7:05 am')).toEqual({ hour: 7, minute: 5, period: 'AM' });
  });

  it('throws on invalid inputs', () => {
    expect(() => parseTime12h('13:00 PM')).toThrow();
    expect(() => parseTime12h('10:60 AM')).toThrow();
    expect(() => parseTime12h('22:30')).toThrow();
  });
});

describe('formatTime12h', () => {
  it('formats minutes from midnight including overflow past midnight', () => {
    expect(formatTime12h(1350)).toBe('10:30 PM');
    expect(formatTime12h(1440)).toBe('12:00 AM');
    expect(formatTime12h(1860)).toBe('07:00 AM');
  });
});

describe('toTimelineMinute', () => {
  it('handles midnight crossings cleanly', () => {
    const evening = toTimelineMinute(parseTime12h('10:30 PM'), 'evening', 12 * 60);
    expect(evening).toBe(1350);

    const earlyAm = toTimelineMinute(parseTime12h('12:45 AM'), 'evening', 12 * 60);
    expect(earlyAm).toBe(1485);

    const morning = toTimelineMinute(parseTime12h('07:00 AM'), 'morning', evening);
    expect(morning).toBe(1860);
  });
});
