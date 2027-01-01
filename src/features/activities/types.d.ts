export interface Summary {
  title: string;
  sessions: number;
  totalMinutes: number;
}
export interface DailyActivityTotals {
  activity_date: Date;
  total_sessions: number;
  total_minutes: number;
}

export interface Breakdown {
  date: string;
  minutes: number;
  sessions: number;
}
export interface ActivityReport {
  startDate: string;
  endDate: string;
  totalSessions: number;
  totalMinutes: number;
  activeDays: number;
  mostProductiveDay: Breakdown | null;
  dailyBreakdown: Breakdown[];
}
