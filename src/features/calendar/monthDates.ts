import { localIsoDate } from '../../shared/utils/dates'

export interface MonthDay {
  label: string
  dayNumber: number
  isoDate: string
  isCurrentMonth: boolean
  isToday: boolean
}

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function startOfWeek(date: Date): Date {
  const result = new Date(date)
  const dayIndex = result.getDay() // 0 (Sun) .. 6 (Sat)
  const diffToMonday = dayIndex === 0 ? -6 : 1 - dayIndex
  result.setDate(result.getDate() + diffToMonday)
  result.setHours(0, 0, 0, 0)
  return result
}

function toMonthDay(date: Date, month: number, todayIso: string): MonthDay {
  const weekdayIndex = (date.getDay() + 6) % 7 // JS getDay is 0=Sun..6=Sat; we want 0=Mon..6=Sun
  const isoDate = localIsoDate(date)
  return {
    label: WEEKDAY_LABELS[weekdayIndex],
    dayNumber: date.getDate(),
    isoDate,
    isCurrentMonth: date.getMonth() === month,
    isToday: isoDate === todayIso,
  }
}

// Full weeks (Mon–Sun) covering the month referenceDate falls in, including
// the leading/trailing days of adjacent months needed to fill each week.
export function getMonthDays(referenceDate: Date = new Date()): MonthDay[] {
  const month = referenceDate.getMonth()
  const year = referenceDate.getFullYear()
  const firstOfMonth = new Date(year, month, 1)
  const lastOfMonth = new Date(year, month + 1, 0)
  const start = startOfWeek(firstOfMonth)
  const end = startOfWeek(lastOfMonth)
  end.setDate(end.getDate() + 6)

  const todayIso = localIsoDate(new Date())
  const days: MonthDay[] = []
  const cursor = new Date(start)
  while (cursor.getTime() <= end.getTime()) {
    days.push(toMonthDay(cursor, month, todayIso))
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

// Only month/year matter to getMonthDays, so this always lands on the 1st —
// avoids the day-of-month overflowing into the wrong month (e.g. Jan 31 + 1).
export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

export function formatMonthHeading(referenceDate: Date): string {
  return referenceDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
