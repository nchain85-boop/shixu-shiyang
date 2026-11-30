import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'press inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold disabled:pointer-events-none disabled:opacity-40 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-on-primary shadow-cta hover:bg-primary-600',
        sun: 'bg-sun text-onlight shadow-sun hover:bg-sun-deep',
        secondary: 'bg-violet-soft text-violet-ink hover:bg-violet-mist',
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
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  },
)
Button.displayName = 'Button'
export { Button, buttonVariants }
