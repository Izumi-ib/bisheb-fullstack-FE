import { useTranslation } from 'react-i18next'
import type { MetricsTimeseriesPoint } from '../../shared/api/adminApi'

export interface MetricsTimeseriesChartProps {
  points: MetricsTimeseriesPoint[]
}

function formatHour(hourUtc: string): string {
  return new Date(hourUtc).toLocaleTimeString(undefined, { hour: '2-digit' })
}

export function MetricsTimeseriesChart({ points }: MetricsTimeseriesChartProps) {
  const { t } = useTranslation()

  if (points.length === 0) {
    return (
      <section className="bg-bg-surface border border-border-default rounded-xl p-4 flex flex-col gap-3">
        <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
          {t('admin.timeseries.heading')}
        </h2>
        <p className="text-small text-text-subtle m-0">{t('admin.timeseries.empty')}</p>
      </section>
    )
  }

  const max = Math.max(...points.map((p) => p.count))

  return (
    <section className="bg-bg-surface border border-border-default rounded-xl p-4 flex flex-col gap-3">
      <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
        {t('admin.timeseries.heading')}
      </h2>
      <div className="flex items-end gap-1.5 h-[140px] overflow-x-auto">
        {points.map((point) => (
          <div key={point.hourUtc} className="flex flex-col items-center gap-1 min-w-[28px]">
            <span className="font-mono text-mono-meta text-text-muted">{point.count}</span>
            <div
              className="w-full rounded-xs bg-accent-default"
              style={{ height: `${Math.max(4, (point.count / max) * 90)}px` }}
            />
            <span className="font-mono text-mono-meta text-text-subtle whitespace-nowrap">{formatHour(point.hourUtc)}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
