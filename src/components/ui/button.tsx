import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'press inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // PrimaryButton: warm yellow, dark text, same in every season
        default: 'bg-action text-on-action shadow-cta hover:bg-action-pressed active:bg-action-pressed',
        sun: 'bg-action text-on-action shadow-cta hover:bg-action-pressed active:bg-action-pressed',
        // SecondaryButton: pale yellow
        secondary: 'bg-action-soft text-on-action hover:bg-action/40 active:bg-action/40 [[data-theme=dark]_&]:text-[#FFF3C4]',
        outline: 'border border-line bg-card text-ink hover:bg-violet-mist',
        ghost: 'text-primary hover:bg-violet-mist',
        dark: 'bg-night text-white hover:bg-night-2',
        destructive: 'bg-bad text-white',
        link: 'text-primary underline-offset-4 hover:underline h-auto px-0',
      },
      size: {
        default: 'h-12 rounded-full px-6 text-callout',
        sm: 'h-9 rounded-full px-4 text-footnote',
        lg: 'h-14 rounded-full px-7 text-headline',
        icon: 'h-11 w-11 rounded-full',
        'icon-sm': 'h-9 w-9 rounded-full',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  /** Shows a spinner, keeps the button's size and blocks repeat taps. */
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    if (asChild) return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>{children}</Comp>
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }), 'relative', loading && 'pointer-events-none')} ref={ref} disabled={disabled} aria-busy={loading || undefined} {...props}>
        <span className={cn('contents', loading && '[&>*]:invisible')}>{loading ? <span className="inline-flex items-center gap-2">{children}</span> : children}</span>
        {loading && <span className="absolute inset-0 grid place-items-center"><span className="btn-spinner" aria-hidden /></span>}
      </Comp>
    )
  },
)
Button.displayName = 'Button'
export { Button, buttonVariants }
/** Named aliases used by the V2 design system. */
export const PrimaryButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>((p, ref) => <Button ref={ref} variant="default" {...p} />)
PrimaryButton.displayName = 'PrimaryButton'
export const SecondaryButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, 'variant'>>((p, ref) => <Button ref={ref} variant="secondary" {...p} />)
SecondaryButton.displayName = 'SecondaryButton'
