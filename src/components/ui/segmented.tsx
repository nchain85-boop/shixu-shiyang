import * as ToggleGroup from '@radix-ui/react-toggle-group'
import { cn } from '@/lib/utils'

/** iOS-style segmented control built on Radix ToggleGroup (single select, never empty). */
export function Segmented<T extends string>({
  value, onChange, options, className, size = 'md', dark,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: React.ReactNode }[]
  className?: string
  size?: 'sm' | 'md'
  dark?: boolean
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      onValueChange={(v) => v && onChange(v as T)}
      className={cn('flex rounded-full p-1', dark ? 'bg-white/10' : 'bg-fill', size === 'sm' ? 'h-9' : 'h-10', className)}
    >
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          className={cn(
            'press flex flex-1 items-center justify-center whitespace-nowrap rounded-full px-2.5 font-medium transition-all duration-300',
            size === 'sm' ? 'text-caption' : 'text-footnote',
            dark
              ? 'text-white/70 data-[state=on]:bg-action data-[state=on]:font-semibold data-[state=on]:text-on-action'
              : 'text-ink-2 data-[state=on]:bg-action data-[state=on]:font-semibold data-[state=on]:text-on-action data-[state=on]:shadow-[0_2px_8px_rgb(var(--c-action-pressed)/.35)]',
          )}
        >
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
