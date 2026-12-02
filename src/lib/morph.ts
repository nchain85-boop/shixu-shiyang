import { flushSync } from 'react-dom'
import { useApp } from '@/store/app'

/**
 * Open a screen with the tapped photo growing into the destination's hero photo (View Transitions API).
 * The tapped image gets the shared name only for the old snapshot; the destination hero carries it briefly
 * after mounting (see `useMorphTarget`). Falls back to a plain navigation where unsupported or with reduce motion.
 */
export function morphTo(from: Element | null | undefined, go: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
  const el = from as HTMLElement | null
  if (!doc.startViewTransition || !el || useApp.getState().settings.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return }
  el.style.viewTransitionName = 'dish-hero'
  try {
    doc.startViewTransition(async () => {
      el.style.viewTransitionName = ''
      flushSync(go)
      // The destination screen may still be loading its code: wait briefly for its hero to appear
      for (let i = 0; i < 20 && !document.querySelector('[data-morph-target]'); i++) await new Promise((r) => setTimeout(r, 20))
    })
  } catch { el.style.viewTransitionName = ''; go() }
}
