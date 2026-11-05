const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

export type MetricsSummary = Record<string, number>

export interface MetricsFunnel {
  signedUp: number
  createdFirstTask: number
  scheduledFirstTimeBlock: number
}

export interface MetricsTimeseriesPoint {
  hourUtc: string
  count: number
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { credentials: 'include' })

  if (!response.ok) {
    throw new Error(`Failed to load ${path} (${response.status})`)
  }

  return response.json() as Promise<T>
}

export function getMetricsSummary(): Promise<MetricsSummary> {
  return getJson('/api/admin/metrics/summary')
}

export function getMetricsFunnel(): Promise<MetricsFunnel> {
  return getJson('/api/admin/metrics/funnel')
}

export function getMetricsTimeseries(): Promise<MetricsTimeseriesPoint[]> {
  return getJson('/api/admin/metrics/timeseries')
}
