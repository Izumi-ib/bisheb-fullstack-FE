import { useTranslation } from 'react-i18next'
import type { MetricsFunnel } from '../../shared/api/adminApi'

export interface MetricsFunnelViewProps {
  funnel: MetricsFunnel
}

interface Step {
  key: string
  labelKey: string
  value: number
}

export function MetricsFunnelView({ funnel }: MetricsFunnelViewProps) {
  const { t } = useTranslation()

  const steps: Step[] = [
    { key: 'signedUp', labelKey: 'admin.funnel.signedUp', value: funnel.signedUp },
    { key: 'createdFirstTask', labelKey: 'admin.funnel.createdFirstTask', value: funnel.createdFirstTask },
    { key: 'scheduledFirstTimeBlock', labelKey: 'admin.funnel.scheduledFirstTimeBlock', value: funnel.scheduledFirstTimeBlock },
  ]
  const base = funnel.signedUp || 1

  return (
    <section className="bg-bg-surface border border-border-default rounded-xl p-4 flex flex-col gap-3">
      <h2 className="text-section-label uppercase tracking-section-label font-semibold text-text-muted m-0">
        {t('admin.funnel.heading')}
      </h2>
      <div className="flex flex-col gap-2.5">
        {steps.map((step) => {
          const percent = Math.round((step.value / base) * 100)
          return (
            <div key={step.key} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between text-small">
                <span className="text-text-secondary">{t(step.labelKey)}</span>
                <span className="font-mono text-text-muted">
                  {step.value} ({percent}%)
                </span>
              </div>
              <div className="h-2 rounded-xs bg-bg-nav-active overflow-hidden">
                <div className="h-full rounded-xs bg-accent-default" style={{ width: `${percent}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
