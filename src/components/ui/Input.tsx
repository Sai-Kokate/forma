import { forwardRef, type InputHTMLAttributes } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: 'standard' | 'search'
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'standard', ...props }, ref) => {
    const base =
      'w-full bg-surface-700 border border-surface-500 text-sm text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none transition-colors duration-150'

    if (variant === 'search') {
      return (
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            ref={ref}
            className={cn(base, 'h-11 rounded-2xl pl-9 pr-4', className)}
            {...props}
          />
        </div>
      )
    }

    return (
      <input
        ref={ref}
        className={cn(base, 'h-12 rounded-xl px-4', className)}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export { Input }
