import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AuthLayout } from '../features/auth/AuthLayout'
import { useSignUp } from '../features/auth/useSignUp'
import { Button } from '../ui'

export const Route = createFileRoute('/signup')({
  component: SignUpPage,
})

function SignUpPage() {
  const { t } = useTranslation()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const signUp = useSignUp()
  const navigate = useNavigate()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    signUp.mutate(
      { email, password, fullName },
      { onSuccess: () => navigate({ to: '/' }) },
    )
  }

  return (
    <AuthLayout title={t('auth.signUp.title')}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fullName" className="text-small font-medium text-text-secondary">
            {t('auth.signUp.fullName')}
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="h-touch-target px-3 border border-border-control rounded-md text-body bg-bg-input"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-small font-medium text-text-secondary">
            {t('auth.signUp.email')}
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
            {t('auth.signUp.password')}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-touch-target px-3 border border-border-control rounded-md text-body bg-bg-input"
          />
          <span className="text-caption text-text-muted">{t('auth.signUp.passwordHint')}</span>
        </div>
        {signUp.isError && (
          <p role="alert" className="text-small text-priority-high m-0">
            {signUp.error.message}
          </p>
        )}
        <Button type="submit" isDisabled={signUp.isPending} className="w-full justify-center">
          {signUp.isPending ? t('auth.signUp.submitting') : t('auth.signUp.submit')}
        </Button>
      </form>
      <p className="text-small text-text-muted m-0 text-center">
        {t('auth.signUp.hasAccount')}{' '}
        <Link to="/signin" className="text-accent-default hover:text-accent-hover">
          {t('auth.signUp.signInLink')}
        </Link>
      </p>
    </AuthLayout>
  )
}
