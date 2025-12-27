'use client'

import React, { useId } from 'react'
import { cn } from '@/lib/utils/helpers'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const generatedId = useId()
    const inputId = id || generatedId

    return (
      <div className="w-full min-w-0 max-w-full overflow-hidden">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2 break-words min-w-0 max-w-full"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 rounded-sm bg-stealth-gunmetal border border-stealth-olive/30',
            'text-gray-100 placeholder-gray-500 font-sans text-sm',
            'focus:outline-none focus:border-stealth-olive focus:ring-0',
            'transition-all duration-300',
            'hover:border-stealth-olive/50',
            'min-w-0 max-w-full overflow-hidden',
            error && 'border-red-600 focus:border-red-500',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-2 text-xs text-red-500 font-sans uppercase tracking-wider">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
