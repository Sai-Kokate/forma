import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'w-full h-14 px-6 bg-brand-500 active:bg-brand-600 text-white font-semibold rounded-2xl',
  secondary:
    'h-12 px-5 bg-surface-700 active:bg-surface-600 text-text-secondary font-medium border border-surface-500 rounded-2xl inline-flex items-center justify-center',
  ghost:
    'h-10 px-4 bg-transparent text-text-muted rounded-xl active:bg-surface-700',
  danger:
    'h-12 px-5 bg-red-500/10 active:bg-red-500/20 text-red-400 font-medium border border-red-500/30 rounded-2xl',
  icon:
    'h-9 w-9 bg-surface-700 active:bg-surface-500 text-text-secondary rounded-xl flex items-center justify-center',
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'text-sm transition-colors duration-100 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none',
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
)
Button.displayName = 'Button'

export { Button, type ButtonVariant }
