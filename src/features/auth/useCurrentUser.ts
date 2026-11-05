import { useQuery } from '@tanstack/react-query'
import { getMe } from '../../shared/api/authApi'

export const CURRENT_USER_QUERY_KEY = ['auth', 'me']

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getMe,
    retry: false, // a 401 (logged out) is an expected result, not a transient failure
    staleTime: 60_000,
  })
}
