import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center gap-1 rounded-full font-bold whitespace-nowrap', {
  variants: {
    variant: {
      default: 'bg-primary text-on-primary',
      soft: 'bg-violet-soft text-violet-ink',
      sun: 'bg-sun text-onlight',
      ok: 'bg-ok-soft text-ok',
      bad: 'bg-bad-soft text-bad',
      outline: 'border border-line text-ink-2 bg-card',
      glass: 'glass-chip text-ink',
      night: 'bg-night text-sun',
    },
    size: { default: 'h-6 px-2.5 text-micro', lg: 'h-7 px-3 text-caption' },
  },
  defaultVariants: { variant: 'soft', size: 'default' },
})

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}
export function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />
}
