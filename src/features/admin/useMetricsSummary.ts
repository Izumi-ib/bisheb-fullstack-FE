import { useQuery } from '@tanstack/react-query'
import { getMetricsSummary } from '../../shared/api/adminApi'

export function useMetricsSummary() {
  return useQuery({
    queryKey: ['admin', 'metrics', 'summary'],
    queryFn: getMetricsSummary,
    refetchInterval: 30_000,
  })
}
