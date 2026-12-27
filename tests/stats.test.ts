import { describe, expect, it } from 'vitest';
import { computeSleepStats } from '../src/shared/stats.js';
import type { SleepDiaryInput } from '../src/shared/types.js';

describe('computeSleepStats', () => {
  it('computes all 7 stats for a midnight-crossing night', () => {
    const input: SleepDiaryInput = {
      sleepNightDate: '2026-12-25',
      gotIntoBed: '10:30 PM',
      triedToSleep: '11:00 PM',
      sleepLatencyMin: 20,
      awakeningsCount: 2,
      awakeningsDurationMin: 30,
      finalAwakening: '06:30 AM',
      afterFinalAwakeningMin: 15,
      gotOutOfBed: '07:00 AM',
      sleepQuality: 4,
    };

    const stats = computeSleepStats(input);
    expect(stats.totalTimeInBedMin).toBe(510);
    expect(stats.timeToFallAsleepMin).toBe(20);
    expect(stats.timeAwakeMiddleOfNightMin).toBe(30);
    expect(stats.totalSleepTimeMin).toBe(400);
    expect(stats.sleepEfficiencyPct).toBe(78.4);
    expect(stats.sleepTimeFormatted).toBe('11:20 PM');
    expect(stats.riseTimeFormatted).toBe('07:00 AM');
  });

  it('handles early-AM bedtimes', () => {
    const input: SleepDiaryInput = {
      sleepNightDate: '2026-12-25',
      gotIntoBed: '12:45 AM',
      triedToSleep: '01:00 AM',
      sleepLatencyMin: 15,
      awakeningsCount: 0,
      awakeningsDurationMin: 0,
      finalAwakening: '08:00 AM',
      afterFinalAwakeningMin: 0,
      gotOutOfBed: '08:15 AM',
      sleepQuality: 5,
    };

    const stats = computeSleepStats(input);
    expect(stats.totalTimeInBedMin).toBe(450);
    expect(stats.totalSleepTimeMin).toBe(405);
    expect(stats.sleepEfficiencyPct).toBe(90);
    expect(stats.sleepTimeFormatted).toBe('01:15 AM');
    expect(stats.riseTimeFormatted).toBe('08:15 AM');
  });
});
