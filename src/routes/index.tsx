import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CalendarGrid } from '../features/calendar/CalendarGrid'
import { CalendarHeader } from '../features/calendar/CalendarHeader'
import { addWeeks, formatDateHeading, getCurrentWeekDays } from '../features/calendar/weekDates'
import { UnscheduledPanel } from '../features/tasks/UnscheduledPanel'

export const Route = createFileRoute('/')({
  component: WeekPage,
})

function WeekPage() {
  const [weekOffset, setWeekOffset] = useState(0)
  const days = getCurrentWeekDays(addWeeks(new Date(), weekOffset))

  return (
    <div className="flex flex-col gap-5">
      <CalendarHeader
        heading={formatDateHeading(days)}
        activeView="week"
        onPrev={() => setWeekOffset((offset) => offset - 1)}
        onNext={() => setWeekOffset((offset) => offset + 1)}
        onToday={() => setWeekOffset(0)}
      />
      <div className="flex flex-wrap gap-5 items-start">
        <CalendarGrid days={days} />
        <UnscheduledPanel />
      </div>
    </div>
  )
}
