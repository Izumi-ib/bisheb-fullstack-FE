import React from 'react'
import { useButton } from 'react-aria'
import { useButtonState } from 'react-stately'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  isDisabled?: boolean
  onPress?: () => void
  children: React.ReactNode
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isDisabled = false,
      onPress,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const state = useButtonState({ isDisabled, onPress, ...props })
    const { buttonProps } = useButton({ isDisabled, onPress, ...props }, state, ref)

    const variantClasses = {
      primary: 'bg-primary-600 hover:bg-primary-700 text-white',
      secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
      outline: 'border border-primary-600 text-primary-600 hover:bg-primary-50',
    }

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    }

    const baseClasses =
      'font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed'

    return (
      <button
        ref={ref}
        {...buttonProps}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className || ''}`}
      >
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
