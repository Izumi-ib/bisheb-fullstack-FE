import { useQuery } from '@tanstack/react-query'
import { getMetricsFunnel } from '../../shared/api/adminApi'

export function useMetricsFunnel() {
  return useQuery({
    queryKey: ['admin', 'metrics', 'funnel'],
    queryFn: getMetricsFunnel,
    refetchInterval: 30_000,
  })
}
