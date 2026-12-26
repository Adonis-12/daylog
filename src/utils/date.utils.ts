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
