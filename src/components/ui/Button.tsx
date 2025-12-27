import React from 'react'
import { cn } from '@/lib/utils/helpers'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  isLoading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'relative px-5 py-2.5 font-bold uppercase tracking-wider text-xs transition-all duration-300 ease-in-out',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'active:translate-y-[1px] rounded-sm border',
          variant === 'primary' 
            ? 'bg-stealth-olive text-white border-stealth-olive hover:bg-stealth-olive-light hover:border-stealth-olive-light hover:shadow-glow-olive'
            : 'bg-stealth-black text-stealth-olive border-stealth-olive/40 hover:bg-stealth-gunmetal hover:border-stealth-olive/60 hover:shadow-glow-olive',
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin h-4 w-4 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Завантаження...
          </span>
        ) : (
          children
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
