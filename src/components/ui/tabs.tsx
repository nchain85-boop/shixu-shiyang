import * as React from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import { cn } from '@/lib/utils'

export const Tabs = TabsPrimitive.Root
export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List ref={ref} className={cn('inline-flex h-10 items-center rounded-full bg-fill p-1', className)} {...props} />
))
TabsList.displayName = 'TabsList'
export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    // Used as a segmented filter without TabsContent panels: drop the dangling aria-controls.
    aria-controls={undefined}
    className={cn(
      'press inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-full px-3 text-footnote font-medium text-ink-2 transition-all duration-300 data-[state=active]:bg-card data-[state=active]:font-bold data-[state=active]:text-primary data-[state=active]:shadow-[0_2px_8px_rgb(var(--c-shadow)/.12)]',
      className,
    )}
    {...props}
  />
))
TabsTrigger.displayName = 'TabsTrigger'
export const TabsContent = TabsPrimitive.Content
