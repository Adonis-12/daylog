export interface PartialActivity {
  id : number;
  title?: string;
  date?: Date;
  minutes?: number;
}

export interface Summary {
  title: string;
  sessions: number;
  minutes: number | null;
}
export interface WeeklyActivity {
    activity_date: Date;
    total_sessions: number;
    total_minutes: number;
}

export interface Breakdown{
  date : string
  minutes : string 
  sessions : string
}
export interface WeeklyReport{
  startDate : string
  endDate : string 
  totalSessions : number
  totalMinutes : number
  dailyBreakdown : breakdown[]
}


