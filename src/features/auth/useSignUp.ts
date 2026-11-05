import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signUp, type CurrentUser, type SignUpRequest } from '../../shared/api/authApi'
import { CURRENT_USER_QUERY_KEY } from './useCurrentUser'

export function useSignUp() {
  const queryClient = useQueryClient()

  return useMutation<CurrentUser, Error, SignUpRequest>({
    mutationFn: signUp,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user)
    },
  })
}
