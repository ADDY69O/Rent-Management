import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { buttonStyles } from './styles'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled,
  style,
  children,
  ...rest
}: ButtonProps) {
  const sizeStyle =
    size === 'sm'
      ? buttonStyles.sizeSm
      : size === 'lg'
        ? buttonStyles.sizeLg
        : buttonStyles.sizeMd

  return (
    <button
      disabled={disabled}
      style={{
        ...buttonStyles.base,
        ...sizeStyle,
        ...buttonStyles[variant],
        ...(fullWidth ? buttonStyles.fullWidth : {}),
        ...(disabled ? buttonStyles.disabled : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </button>
  )
}
