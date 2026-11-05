import { useTranslation } from 'react-i18next'
import type { MetricsSummary } from '../../shared/api/adminApi'
import { cn } from '../../shared/utils/cn'

const CARD_KEYS = [
  'SignUp',
  'SignUpFailed',
  'LoginSucceeded',
  'LoginFailed',
  'TaskCreated',
  'TaskCompleted',
  'TaskScheduled',
  'ProjectCreated',
  'EventCreated',
] as const

const WARNING_KEYS = new Set(['SignUpFailed', 'LoginFailed'])

export interface MetricsSummaryCardsProps {
  summary: MetricsSummary
}

export function MetricsSummaryCards({ summary }: MetricsSummaryCardsProps) {
  const { t } = useTranslation()

  return (
    <div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">
      {CARD_KEYS.map((key) => (
        <div
          key={key}
          className="bg-bg-surface border border-border-default rounded-xl p-4 flex flex-col gap-1"
        >
          <span
            className={cn(
              'font-mono text-h1 tracking-h1 font-semibold',
              WARNING_KEYS.has(key) && (summary[key] ?? 0) > 0 ? 'text-priority-high' : 'text-text-primary',
            )}
          >
            {summary[key] ?? 0}
          </span>
          <span className="text-caption text-text-muted">{t(`admin.metrics.${key}`)}</span>
        </div>
      ))}
    </div>
  )
}
