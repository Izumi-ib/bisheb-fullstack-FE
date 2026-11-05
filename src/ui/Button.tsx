import { Button as AriaButton } from 'react-aria-components'
import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import { cn } from '../shared/utils/cn'

export interface ButtonProps extends AriaButtonProps {
  variant?: 'primary' | 'secondary'
}

const base =
  'inline-flex items-center justify-center gap-2 h-touch-target px-[18px] rounded-md text-body font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2'

const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-accent-default text-text-on-accent hover:bg-accent-hover',
  secondary:
    'bg-bg-surface text-text-primary border border-border-control hover:bg-bg-ghost-hover px-4',
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={cn(base, variants[variant], typeof className === 'string' ? className : undefined)}
    />
  )
}
