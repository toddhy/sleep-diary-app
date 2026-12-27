export type SleepQualityRating = 1 | 2 | 3 | 4 | 5;

export type LayoutMode = 'single' | 'grouped';

export interface Time12h {
  hour: number;
  minute: number;
  period: 'AM' | 'PM';
}

export interface SleepDiaryInput {
  sleepNightDate: string;          // YYYY-MM-DD (evening of sleep)
  gotIntoBed: string;              // "10:30 PM"
  triedToSleep: string;            // "11:00 PM"
  sleepLatencyMin: number;         // Q3: minutes to fall asleep
  awakeningsCount: number;         // Q4: count (excluding final awakening)
  awakeningsDurationMin: number;   // Q5: total minutes awake in night
  finalAwakening: string;          // "06:30 AM"
  afterFinalAwakeningMin: number;  // Q7: minutes trying to sleep after final awakening
  gotOutOfBed: string;             // "07:00 AM"
  sleepQuality: SleepQualityRating;// Q9: 1..5
}

export interface SleepDiaryStats {
  totalSleepTimeMin: number;
  timeToFallAsleepMin: number;
  timeAwakeMiddleOfNightMin: number;
  sleepEfficiencyPct: number;      // (totalSleepTimeMin / totalTimeInBedMin) * 100
  totalTimeInBedMin: number;
  sleepTimeFormatted: string;      // e.g. "11:20 PM"
  riseTimeFormatted: string;       // e.g. "07:00 AM"
}

export interface SleepDiaryEntry extends SleepDiaryInput {
  stats: SleepDiaryStats;
  updatedAt: string;
}
