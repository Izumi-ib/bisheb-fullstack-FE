import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AuthLayout } from '../features/auth/AuthLayout'
import { useSignIn } from '../features/auth/useSignIn'
import { Button } from '../ui'

export const Route = createFileRoute('/signin')({
  component: SignInPage,
})

function SignInPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const signIn = useSignIn()
  const navigate = useNavigate()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    signIn.mutate(
      { email, password },
      { onSuccess: () => navigate({ to: '/' }) },
    )
  }

  return (
    <AuthLayout title={t('auth.signIn.title')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-small font-medium text-text-secondary">
            {t('auth.signIn.email')}
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-touch-target px-3 border border-border-control rounded-md text-body bg-bg-input"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-small font-medium text-text-secondary">
            {t('auth.signIn.password')}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-touch-target px-3 border border-border-control rounded-md text-body bg-bg-input"
          />
        </div>
        {signIn.isError && (
          <p role="alert" className="text-small text-priority-high m-0">
            {signIn.error.message}
          </p>
        )}
        <Button type="submit" isDisabled={signIn.isPending} className="w-full justify-center">
          {signIn.isPending ? t('auth.signIn.submitting') : t('auth.signIn.submit')}
        </Button>
      </form>
      <p className="text-small text-text-muted m-0 text-center">
        {t('auth.signIn.noAccount')}{' '}
        <Link to="/signup" className="text-accent-default hover:text-accent-hover">
          {t('auth.signIn.signUpLink')}
        </Link>
      </p>
    </AuthLayout>
  )
}
