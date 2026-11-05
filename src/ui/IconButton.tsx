import { Button as AriaButton } from 'react-aria-components'
import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import { cn } from '../shared/utils/cn'

export interface IconButtonProps extends AriaButtonProps {
  'aria-label': string
}

export function IconButton({ className, ...props }: IconButtonProps) {
  return (
    <AriaButton
      {...props}
      className={cn(
        'inline-flex items-center justify-center h-touch-target w-touch-target rounded-md bg-bg-surface border border-border-control hover:bg-bg-ghost-hover focus-visible:outline-2 focus-visible:outline-accent-default focus-visible:outline-offset-2',
        typeof className === 'string' ? className : undefined,
      )}
    />
  )
}
