import type { Time12h } from './types.js';

const TIME_PATTERN = /^\s*(\d{1,2})(?::?(\d{2}))?\s*(am|pm)\s*$/i;

export function parseTime12h(input: string): Time12h {
  const match = TIME_PATTERN.exec(input);
  if (!match) {
    throw new Error(`Invalid 12-hour time "${input}". Expected format like "10:30 PM" or "1030pm".`);
  }

  const rawHour = Number(match[1]);
  const rawMinute = match[2] !== undefined ? Number(match[2]) : 0;
  const rawPeriod = match[3]?.toUpperCase();

  if (rawHour < 1 || rawHour > 12) {
    throw new Error(`Invalid hour ${rawHour} in "${input}". Hour must be between 1 and 12.`);
  }
  if (rawMinute < 0 || rawMinute > 59) {
    throw new Error(`Invalid minute ${rawMinute} in "${input}". Minute must be between 0 and 59.`);
  }
  if (rawPeriod !== 'AM' && rawPeriod !== 'PM') {
    throw new Error(`Invalid AM/PM period in "${input}".`);
  }

  return {
    hour: rawHour,
    minute: rawMinute,
    period: rawPeriod,
  };
}

export function formatTime12h(minutesFromMidnight: number): string {
  const normalized = ((Math.round(minutesFromMidnight) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(normalized / 60);
  const minute = normalized % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(hour12).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${hh}:${mm} ${period}`;
}

export function toMinutesFromMidnight(time: Time12h): number {
  const hour24 =
    time.period === 'AM'
      ? time.hour === 12
        ? 0
        : time.hour
      : time.hour === 12
        ? 12
        : time.hour + 12;
  return hour24 * 60 + time.minute;
}

export function toTimelineMinute(
  time: Time12h,
  anchor: 'evening' | 'morning',
  referenceMin: number,
): number {
  const base = toMinutesFromMidnight(time);
  if (anchor === 'evening') {
    // Evening bedtimes after midnight (e.g. 12:45 AM) belong to the next day relative to evening
    return base < 12 * 60 && referenceMin >= 12 * 60 ? base + 1440 : base;
  }
  // Morning times must be >= referenceMin (crossing midnight if needed)
  let candidate = base;
  while (candidate < referenceMin) {
    candidate += 1440;
  }
  return candidate;
}
