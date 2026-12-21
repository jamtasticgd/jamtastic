import { useId, type ReactElement, type ReactNode, cloneElement } from 'react'
import type { FieldError } from 'react-hook-form'

interface Props {
  label: string
  error?: FieldError | { message?: string }
  hint?: ReactNode
  children: ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>
}

export function FormField({ label, error, hint, children }: Props) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      })}
      {hint && !error && <p className="text-xs text-ink/60">{hint}</p>}
      {error?.message && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
          {error.message}
        </p>
      )}
    </div>
  )
}
