import { useQuery } from '@tanstack/react-query'
import { getMetricsTimeseries } from '../../shared/api/adminApi'

export function useMetricsTimeseries() {
  return useQuery({
    queryKey: ['admin', 'metrics', 'timeseries'],
    queryFn: getMetricsTimeseries,
    refetchInterval: 30_000,
  })
}
