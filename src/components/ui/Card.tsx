import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type CardVariant = 'standard' | 'accent' | 'flat'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

const variants: Record<CardVariant, string> = {
  standard: 'bg-surface-800 border border-surface-600 rounded-3xl p-4',
  accent: 'bg-brand-500/10 border border-brand-500/30 rounded-3xl p-4',
  flat: 'bg-surface-700 rounded-2xl p-3',
}

function Card({ className, variant = 'standard', ...props }: CardProps) {
  return <div className={cn(variants[variant], className)} {...props} />
}

export { Card, type CardVariant }
