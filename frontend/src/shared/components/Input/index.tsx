import { forwardRef, type InputHTMLAttributes } from 'react'
import { inputStyles } from './styles'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, style, ...rest }, ref) => (
    <div style={inputStyles.wrapper}>
      {label ? <label style={inputStyles.label}>{label}</label> : null}
      <input
        ref={ref}
        style={{
          ...inputStyles.input,
          ...(error ? inputStyles.inputError : {}),
          ...style,
        }}
        {...rest}
      />
      {error ? <span style={inputStyles.errorText}>{error}</span> : null}
    </div>
  ),
)

Input.displayName = 'Input'
