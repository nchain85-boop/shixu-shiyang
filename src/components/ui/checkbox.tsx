import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** 20px box inside a 44px hit area (IA: 复选框本体约 20，交互区 44). */
export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & { tone?: 'primary' | 'ok' }
>(({ className, tone = 'primary', ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn('group relative grid h-11 w-11 shrink-0 place-items-center rounded-full outline-none disabled:opacity-40', className)}
    {...props}
  >
    <span
      className={cn(
        'grid h-[22px] w-[22px] place-items-center rounded-[7px] border-2 border-muted bg-card transition-all duration-200',
        tone === 'ok'
          ? 'group-data-[state=checked]:border-ok group-data-[state=checked]:bg-ok'
          : 'group-data-[state=checked]:border-action-pressed group-data-[state=checked]:bg-action',
      )}
    >
      <CheckboxPrimitive.Indicator>
        <Check className={cn('h-3.5 w-3.5', tone === 'ok' ? 'text-white' : 'text-on-action')} strokeWidth={3.5} />
      </CheckboxPrimitive.Indicator>
    </span>
  </CheckboxPrimitive.Root>
))
Checkbox.displayName = 'Checkbox'
