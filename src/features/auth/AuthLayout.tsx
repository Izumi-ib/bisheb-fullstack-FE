import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export interface AuthLayoutProps {
  title: string
  children: ReactNode
}

export function AuthLayout({ title, children }: AuthLayoutProps) {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-bg-app flex items-center justify-center p-6">
      <div className="w-full max-w-[360px] flex flex-col gap-6">
        <div className="flex items-center gap-2.5 justify-center">
          <span className="h-logo-mark w-logo-mark rounded-sm bg-accent-default text-text-on-accent flex items-center justify-center">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
          </span>
          <span className="text-logo tracking-logo font-semibold text-text-primary">{t('app.name')}</span>
        </div>
        <div className="bg-bg-surface border border-border-default rounded-xl p-6 flex flex-col gap-5">
          <h1 className="text-h2 font-semibold m-0">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}
