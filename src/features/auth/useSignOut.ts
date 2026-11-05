import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signOut } from '../../shared/api/authApi'

export function useSignOut() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Drop every cached query, not just "me" — the next session must never
      // see a flash of the previous user's tasks/events.
      queryClient.clear()
    },
  })
}
