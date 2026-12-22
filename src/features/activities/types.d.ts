export interface partialActivity {
  id : number;
  title?: string;
  date?: Date;
  minutes?: number;
}

export interface summary {
  title: string;
  sessions: number;
  minutes: number | null;
}


