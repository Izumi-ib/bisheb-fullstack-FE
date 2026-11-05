import { localIsoDate } from '../../shared/utils/dates'

export interface WeekDay {
  label: string
  dayNumber: number
  column: number // 2.. — position in the calendar grid's day columns, 1-based after the time gutter
  isoDate: string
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

function toWeekDay(date: Date, column: number, todayIso: string): WeekDay {
  const weekdayIndex = (date.getDay() + 6) % 7 // JS getDay is 0=Sun..6=Sat; we want 0=Mon..6=Sun
  const isoDate = localIsoDate(date)
  return { label: WEEKDAY_LABELS[weekdayIndex], dayNumber: date.getDate(), column, isoDate, isToday: isoDate === todayIso }
}

// The week (Mon–Sun) containing referenceDate, in the viewer's local time.
// "Today" is always the real current date — referenceDate only picks which
// week to show (it moves when the user navigates; today doesn't).
export function getCurrentWeekDays(referenceDate: Date = new Date()): WeekDay[] {
  const start = startOfWeek(referenceDate)
  const todayIso = localIsoDate(new Date())
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)
    return toWeekDay(date, index + 2, todayIso)
  })
}

export function addWeeks(date: Date, weeks: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + weeks * 7)
  return result
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function formatWeekRange(days: WeekDay[]): string {
  const first = days[0]
  const last = days[days.length - 1]
  const firstDate = new Date(`${first.isoDate}T00:00:00`)
  const lastDate = new Date(`${last.isoDate}T00:00:00`)
  const startLabel = firstDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const endLabel = lastDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${startLabel} - ${endLabel}, ${lastDate.getFullYear()}`
}

// Header heading for any days[] the grid is given — a single date for the day
// view, a range for the week view.
export function formatDateHeading(days: WeekDay[]): string {
  if (days.length === 1) {
    const date = new Date(`${days[0].isoDate}T00:00:00`)
    return date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  }
  return formatWeekRange(days)
}
