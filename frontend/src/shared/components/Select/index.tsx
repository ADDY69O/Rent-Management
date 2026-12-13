import { forwardRef, type SelectHTMLAttributes } from 'react'
import { selectStyles } from './styles'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, style, ...rest }, ref) => (
    <div style={selectStyles.wrapper}>
      {label ? <label style={selectStyles.label}>{label}</label> : null}
      <select
        ref={ref}
        style={{ ...selectStyles.select, ...style }}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? <span style={selectStyles.errorText}>{error}</span> : null}
    </div>
  ),
)

Select.displayName = 'Select'
