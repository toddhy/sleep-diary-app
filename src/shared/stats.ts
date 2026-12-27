import type { SleepDiaryInput, SleepDiaryStats } from './types.js';
import { formatTime12h, parseTime12h, toMinutesFromMidnight, toTimelineMinute } from './time.js';

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function computeSleepStats(input: SleepDiaryInput): SleepDiaryStats {
  const intoBed = parseTime12h(input.gotIntoBed);
  const triedToSleep = parseTime12h(input.triedToSleep);
  const finalAwakening = parseTime12h(input.finalAwakening);
  const gotOutOfBed = parseTime12h(input.gotOutOfBed);

  const intoBedBase = toMinutesFromMidnight(intoBed);
  // Anchor evening: treat 00:00–11:59 as after midnight when comparing to PM bedtimes
  const intoBedTimelineMin = intoBedBase < 12 * 60 ? intoBedBase + 1440 : intoBedBase;
  const triedToSleepTimelineMin = toTimelineMinute(triedToSleep, 'morning', intoBedTimelineMin);
  const sleepTimeMin = triedToSleepTimelineMin + input.sleepLatencyMin;

  const finalAwakeningTimelineMin = toTimelineMinute(finalAwakening, 'morning', triedToSleepTimelineMin);
  const outOfBedTimelineMin = toTimelineMinute(gotOutOfBed, 'morning', finalAwakeningTimelineMin);

  const totalTimeInBedMin = Math.max(0, outOfBedTimelineMin - intoBedTimelineMin);
  const maxAfterFinalWindow = Math.max(0, outOfBedTimelineMin - finalAwakeningTimelineMin);
  const _boundedAfterFinalAwakeningMin = Math.min(
    Math.max(0, input.afterFinalAwakeningMin),
    maxAfterFinalWindow,
  );
  void _boundedAfterFinalAwakeningMin;

  const totalSleepTimeMin = Math.max(
    0,
    finalAwakeningTimelineMin - sleepTimeMin - input.awakeningsDurationMin,
  );

  const sleepEfficiencyPct =
    totalTimeInBedMin > 0 ? roundTo((totalSleepTimeMin / totalTimeInBedMin) * 100, 1) : 0;

  return {
    totalSleepTimeMin,
    timeToFallAsleepMin: input.sleepLatencyMin,
    timeAwakeMiddleOfNightMin: input.awakeningsDurationMin,
    sleepEfficiencyPct,
    totalTimeInBedMin,
    sleepTimeFormatted: formatTime12h(sleepTimeMin),
    riseTimeFormatted: formatTime12h(outOfBedTimelineMin),
  };
}
