export const getStartOfWeek = (date: Date): Date => {
  const startDate = structuredClone(date);
  const daysToSubtract = (date.getUTCDay() + 6) % 7;
  startDate.setUTCDate(date.getUTCDate() - daysToSubtract);
  return startDate;
};

export const getEndOfWeek = (date: Date): Date => {
  const endDate = getStartOfWeek(date);
  endDate.setUTCDate(endDate.getUTCDate() + 6);
  return endDate;
};

export const generateWeekDays = (startDate: Date): Date[] => {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate);
    date.setUTCDate(date.getUTCDate() + i);
    dates.push(date);
  }
  return dates;
};

export const getStartOfMonth = (date : Date) => {
    const startDay = structuredClone(date)
    startDay.setUTCDate(1)
    startDay.setUTCHours(0,0,0,0)
    return startDay
}

export const getEndOfMonth = (date : Date) => {
  const end = structuredClone(date)
  end.setUTCMonth(end.getUTCMonth() + 1, 0)
  end.setUTCHours(23,59,59,999)
  return end
}

export const generateMonthDays = (date: Date): Date[] => {
  const start = getStartOfMonth(date);
  const daysInMonth = getEndOfMonth(date).getUTCDate();
  return Array.from({ length: daysInMonth }, (_, index) => {
    const day = new Date(start);
    day.setUTCDate(index + 1);
    return day;
  });
};
