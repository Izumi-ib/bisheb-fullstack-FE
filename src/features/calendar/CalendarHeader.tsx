import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button, IconButton, SegmentedControl } from '../../ui'

export type CalendarView = 'day' | 'week' | 'month'

export interface CalendarHeaderProps {
  heading: string
  activeView: CalendarView
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

const PREV_LABEL_KEY: Record<CalendarView, string> = {
  day: 'calendar.previousDay',
  week: 'calendar.previousWeek',
  month: 'calendar.previousMonth',
}
const NEXT_LABEL_KEY: Record<CalendarView, string> = {
  day: 'calendar.nextDay',
  week: 'calendar.nextWeek',
  month: 'calendar.nextMonth',
}

export function CalendarHeader({ heading, activeView, onPrev, onNext, onToday }: CalendarHeaderProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="text-h1 tracking-h1 font-semibold m-0">{heading}</h1>
        <div className="flex gap-1">
          <IconButton aria-label={t(PREV_LABEL_KEY[activeView])} onPress={onPrev}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </IconButton>
          <IconButton aria-label={t(NEXT_LABEL_KEY[activeView])} onPress={onNext}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </IconButton>
          <Button variant="secondary" onPress={onToday}>
            {t('calendar.today')}
          </Button>
        </div>
      </div>
      <div className="flex items-center gap-2.5 flex-wrap">
        <SegmentedControl
          label={t('calendar.viewLabel')}
          options={[
            { value: 'day', label: t('calendar.day') },
            { value: 'week', label: t('calendar.week') },
            { value: 'month', label: t('calendar.month') },
          ]}
          value={activeView}
          onChange={(value) => {
            if (value === 'day') navigate({ to: '/today' })
            if (value === 'week') navigate({ to: '/' })
            if (value === 'month') navigate({ to: '/month' })
          }}
        />
        <Button>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          {t('calendar.newTask')}
        </Button>
      </div>
    </header>
  )
}
