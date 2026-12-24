export const getStartOfWeek = (date : Date) : Date => {
    const daysToSubtract = (date.getUTCDay() + 6) % 7
    date.setUTCDate(date.getUTCDate() - daysToSubtract)
    return date
}

export const getEndOfWeek = (date : Date) : Date => {
    const daysToAdd = (6 - date.getUTCDay()) % 7
    date.setUTCDate(date.getUTCDate() + daysToAdd)
    return date
}

export const generateWeekDays = (startDate : Date) : Date[] => {
    const dates: Date[] = []
    for(let i = 0;i<7;i++){
        const date = new Date(startDate)
        date.setUTCDate(date.getUTCDate() + i)
        dates.push(date)
    }
    return dates
}

