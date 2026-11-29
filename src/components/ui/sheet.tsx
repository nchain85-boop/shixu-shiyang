import { t } from '@/lib/i18n'
import * as React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Portals render inside the device frame so sheets and dialogs stay on the "phone". */
export const deviceEl = () => document.getElementById('device') ?? undefined

export const Sheet = DialogPrimitive.Root
export const SheetTrigger = DialogPrimitive.Trigger
export const SheetClose = DialogPrimitive.Close

/** iOS bottom sheet: 28px top corners, grabber, title row with 44px close, scrollable body, fixed footer. */
export function SheetContent({
  title, description, children, footer, className, height = 'auto', onClose, headerExtra,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
  height?: 'auto' | 'large' | 'full'
  onClose?: () => void
  headerExtra?: React.ReactNode
}) {
  return (
    <DialogPrimitive.Portal container={deviceEl()}>
      <DialogPrimitive.Overlay className="absolute inset-0 z-[90] bg-[#140b30]/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        className={cn(
          'absolute inset-x-0 bottom-0 z-[95] flex flex-col rounded-t-sheet bg-bg shadow-[0_-10px_40px_rgba(20,10,60,.25)] outline-none data-[state=open]:animate-sheet-up data-[state=closed]:animate-sheet-down',
          height === 'large' ? 'h-[86%]' : height === 'full' ? 'h-[94%]' : 'max-h-[88%]',
          className,
        )}
      >
        <div className="mx-auto mt-2 h-[5px] w-9 shrink-0 rounded-full bg-[#CFC9DE]" />
        <div className="flex shrink-0 items-start gap-2 px-5 pb-2 pt-2">
          <div className="min-w-0 flex-1 pt-2">
            <DialogPrimitive.Title className="text-title-3 text-ink">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="mt-0.5 text-footnote text-ink-3">{description}</DialogPrimitive.Description>}
          </div>
          {headerExtra}
          <DialogPrimitive.Close
            onClick={onClose}
            className="press grid h-11 w-11 shrink-0 place-items-center rounded-full"
            aria-label={t('关闭')}
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#E9E5F2]"><X className="h-4 w-4 text-ink-2" strokeWidth={2.6} /></span>
          </DialogPrimitive.Close>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-4">{children}</div>
        {footer && <div className="shrink-0 border-t border-line bg-card/90 px-5 pb-[calc(var(--safe-bottom)+4px)] pt-3">{footer}</div>}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}
