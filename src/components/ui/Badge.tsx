import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'tag' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variants: Record<BadgeVariant, string> = {
  tag: 'bg-brand-500/15 text-brand-300',
  success: 'bg-green-500/12 text-green-400',
  warning: 'bg-yellow-400/12 text-yellow-400',
  danger: 'bg-red-400/12 text-red-400',
  info: 'bg-blue-400/12 text-blue-400',
  neutral: 'bg-surface-600 text-text-muted',
}

function Badge({ className, variant = 'tag', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}

export { Badge, type BadgeVariant }
