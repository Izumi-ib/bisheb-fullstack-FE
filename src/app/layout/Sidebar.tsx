import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCurrentUser } from '../../features/auth/useCurrentUser'
import { useSignOut } from '../../features/auth/useSignOut'
import { ProjectsList } from '../../features/projects/ProjectsList'
import { cn } from '../../shared/utils/cn'

const navLinkClassName = 'rounded-sm px-2 py-2.5 text-body text-text-primary hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2'
const navLinkActiveClassName = 'bg-bg-nav-active font-semibold'

export function Sidebar() {
  const { t } = useTranslation()
  const { data: user } = useCurrentUser()
  const signOut = useSignOut()
  const navigate = useNavigate()

  return (
    <aside className="w-sidebar shrink-0 bg-bg-app border-r border-border-default p-4 flex flex-col gap-6">
      <div className="text-logo tracking-logo font-semibold text-text-primary flex items-center gap-2.5 px-2">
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
        {t('app.name')}
      </div>

      <nav aria-label={t('nav.main')} className="flex flex-col gap-0.5">
        <a href="/inbox" className={navLinkClassName}>
          {t('nav.inbox')}
        </a>
        {/* TanStack Router's Link auto-detects the active route and sets
            aria-current="page" itself — activeProps only needs the styling. */}
        <Link to="/today" className={navLinkClassName} activeProps={{ className: cn(navLinkClassName, navLinkActiveClassName) }}>
          {t('nav.today')}
        </Link>
        <Link to="/" className={navLinkClassName} activeProps={{ className: cn(navLinkClassName, navLinkActiveClassName) }}>
          {t('nav.week')}
        </Link>
        <Link to="/month" className={navLinkClassName} activeProps={{ className: cn(navLinkClassName, navLinkActiveClassName) }}>
          {t('nav.month')}
        </Link>
      </nav>

      <ProjectsList />

      <div className="mt-auto flex flex-col gap-1.5 border-t border-border-subtle pt-3">
        {user?.isAdmin && (
          <Link to="/admin" className={navLinkClassName} activeProps={{ className: cn(navLinkClassName, navLinkActiveClassName) }}>
            {t('nav.admin')}
          </Link>
        )}
        {user && (
          <div className="px-2 text-caption text-text-muted truncate" title={user.email}>
            {user.fullName || user.email}
          </div>
        )}
        <button
          type="button"
          onClick={() => signOut.mutate(undefined, { onSuccess: () => navigate({ to: '/signin' }) })}
          disabled={signOut.isPending}
          className="text-left rounded-sm px-2 py-2.5 text-body text-text-primary hover:bg-bg-nav-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2 disabled:opacity-60"
        >
          {signOut.isPending ? t('sidebar.signingOut') : t('sidebar.signOut')}
        </button>
      </div>
    </aside>
  )
}
