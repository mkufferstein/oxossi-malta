export function getDaysInMonth (currentMonth: Date) {
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDate = new Date(firstDay)
  startDate.setDate(startDate.getDate() - firstDay.getDay() + 1)
  const endDate = new Date(lastDay)
  endDate.setDate(endDate.getDate() + (7 - lastDay.getDay()))
  return { startDate, endDate, year, month }
}