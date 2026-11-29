import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-12 w-full rounded-input border border-line bg-card px-4 text-callout text-ink placeholder:text-ink-3 outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'min-h-[96px] w-full resize-none rounded-input border border-line bg-card p-4 text-callout text-ink placeholder:text-ink-3 outline-none focus:border-violet focus:ring-4 focus:ring-violet/15',
        className,
      )}
      {...props}
    />
  ),
)
Textarea.displayName = 'Textarea'
