import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { MetricsFunnelView } from '../features/admin/MetricsFunnelView'
import { MetricsSummaryCards } from '../features/admin/MetricsSummaryCards'
import { MetricsTimeseriesChart } from '../features/admin/MetricsTimeseriesChart'
import { useMetricsFunnel } from '../features/admin/useMetricsFunnel'
import { useMetricsSummary } from '../features/admin/useMetricsSummary'
import { useMetricsTimeseries } from '../features/admin/useMetricsTimeseries'
import { useCurrentUser } from '../features/auth/useCurrentUser'

export const Route = createFileRoute('/admin')({
  component: AdminPage,
})

function AdminPage() {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const navigate = useNavigate()
  const summaryQuery = useMetricsSummary()
  const funnelQuery = useMetricsFunnel()
  const timeseriesQuery = useMetricsTimeseries()

  // __root.tsx already guarantees a signed-in user by the time this route
  // renders — this only handles the admin-only restriction on top of that.
  useEffect(() => {
    if (user && !user.isAdmin) {
      navigate({ to: '/' })
    }
  }, [user, navigate])

  if (!user || !user.isAdmin) {
    return <div className="min-h-screen" />
  }

  const isLoading = summaryQuery.isLoading || funnelQuery.isLoading || timeseriesQuery.isLoading
  const isError = summaryQuery.isError || funnelQuery.isError || timeseriesQuery.isError

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="text-h1 tracking-h1 font-semibold m-0">{t('admin.title')}</h1>
        <p className="text-small text-text-muted mt-1">{t('admin.subtitle')}</p>
      </header>
      {isError && (
        <p role="alert" className="text-small text-priority-high m-0">
          {t('admin.loadError')}
        </p>
      )}
      {isLoading && !isError && <p className="text-small text-text-muted m-0">{t('admin.loading')}</p>}
      {summaryQuery.data && <MetricsSummaryCards summary={summaryQuery.data} />}
      <div className="flex flex-wrap gap-5 items-start">
        {funnelQuery.data && <MetricsFunnelView funnel={funnelQuery.data} />}
        {timeseriesQuery.data && <MetricsTimeseriesChart points={timeseriesQuery.data} />}
      </div>
    </div>
  )
}
