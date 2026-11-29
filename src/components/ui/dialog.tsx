import { t } from '@/lib/i18n'
import * as React from 'react'
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/utils'
import { deviceEl } from './sheet'

/** Centered iOS-style alert: short reason + scope + cancel / confirm. */
export function ConfirmDialog({
  open, onOpenChange, title, description, children, cancelText, confirmText, onConfirm, destructive, busy, extraAction,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  cancelText?: string
  confirmText: string
  onConfirm: () => void
  destructive?: boolean
  busy?: boolean
  extraAction?: { label: string; onClick: () => void }
}) {
  return (
    <AlertDialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialogPrimitive.Portal container={deviceEl()}>
        <AlertDialogPrimitive.Overlay className="absolute inset-0 z-[96] bg-night-deep/45 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialogPrimitive.Content className="absolute left-1/2 top-1/2 z-[97] w-[300px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[22px] bg-card shadow-float outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 data-[state=open]:fade-in-0">
          <div className="px-5 pb-4 pt-5 text-center">
            <AlertDialogPrimitive.Title className="text-headline text-ink">{title}</AlertDialogPrimitive.Title>
            {description && <AlertDialogPrimitive.Description className="mt-1.5 text-footnote text-ink-2">{description}</AlertDialogPrimitive.Description>}
            {children}
          </div>
          {extraAction && (
            <button onClick={extraAction.onClick} className="press-soft h-12 w-full border-t border-line text-callout font-bold text-primary">
              {extraAction.label}
            </button>
          )}
          <div className="grid grid-cols-2 border-t border-line">
            <AlertDialogPrimitive.Cancel className="press-soft h-12 text-callout font-medium text-ink-2">{cancelText ?? t('取消')}</AlertDialogPrimitive.Cancel>
            <button
              disabled={busy}
              onClick={onConfirm}
              className={cn('press-soft h-12 border-l border-line text-callout font-bold disabled:opacity-50', destructive ? 'text-bad' : 'text-primary')}
            >
              {busy ? t('处理中…') : confirmText}
            </button>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  )
}
