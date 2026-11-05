import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signIn, type CurrentUser, type SignInRequest } from '../../shared/api/authApi'
import { CURRENT_USER_QUERY_KEY } from './useCurrentUser'

export function useSignIn() {
  const queryClient = useQueryClient()

  return useMutation<CurrentUser, Error, SignInRequest>({
    mutationFn: signIn,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user)
    },
  })
}
