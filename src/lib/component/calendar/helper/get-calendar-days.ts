export function getCalendarDays (daysInMonth) {
    const { startDate, endDate } = daysInMonth
    const days = []
    const current = new Date(startDate)
    while (current <= endDate) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    return days
  }