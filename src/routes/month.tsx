import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { CalendarHeader } from '../features/calendar/CalendarHeader'
import { MonthGrid } from '../features/calendar/MonthGrid'
import { addMonths, formatMonthHeading, getMonthDays } from '../features/calendar/monthDates'

export const Route = createFileRoute('/month')({
  component: MonthPage,
})

function MonthPage() {
  const [monthOffset, setMonthOffset] = useState(0)
  const referenceDate = addMonths(new Date(), monthOffset)
  const days = getMonthDays(referenceDate)

  return (
    <div className="flex flex-col gap-5">
      <CalendarHeader
        heading={formatMonthHeading(referenceDate)}
        activeView="month"
        onPrev={() => setMonthOffset((offset) => offset - 1)}
        onNext={() => setMonthOffset((offset) => offset + 1)}
        onToday={() => setMonthOffset(0)}
      />
      <MonthGrid days={days} />
    </div>
  )
}
