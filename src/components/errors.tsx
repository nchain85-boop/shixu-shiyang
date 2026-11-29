import * as React from 'react'
import { tr } from '@/lib/i18n'
import { Page, NavBar } from '@/components/shell'
import { Button } from '@/components/ui/button'
import { Art } from '@/art'

/** Friendly dead-end replacement: always offers a way back (header back button + primary action). */
export function NotFound({ title, message, action, onAction }: { title?: string; message?: string; action?: string; onAction?: () => void }) {
  return (
    <Page tabBar={false}>
      <NavBar title={title ?? tr("内容不可用")} />
      <div className="flex flex-col items-center px-gutter pt-12 text-center">
        <Art name="open-book" size={64} />
        <p className="mt-4 text-callout text-ink-2">{message ?? tr("这个页面的内容已不存在或已更新。")}</p>
        <Button className="mt-5" onClick={onAction ?? (() => backOrHome())}>{action ?? tr("返回")}</Button>
      </div>
    </Page>
  )
}

/** Pop the current screen; at a tab root, fall back to the Seasons home. */
export function backOrHome() {
  // imported lazily to avoid a circular import with the store
  import('@/store/app').then(({ useApp }) => {
    const s = useApp.getState()
    if (s.stacks[s.tab].length > 1) s.pop()
    else s.popToRoot('jieqi')
  })
}

/** Catches render errors in one screen so the rest of the app keeps working. */
export class ScreenBoundary extends React.Component<{ children: React.ReactNode; name: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error) { console.error('[screen error]', this.props.name, error) }
  render() {
    if (!this.state.error) return this.props.children
    return <NotFound title={tr("出了点问题")} message={tr("这个页面暂时无法显示。你的记录和清单都还在。")} />
  }
}

/** Last-resort boundary around the whole app: offers a reload and, if that fails, a reset of saved navigation. */
export class RootBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error) { console.error('[app error]', error) }
  resetNav = () => {
    try {
      const k = 'shixu-shiyang-v1'
      const raw = localStorage.getItem(k)
      if (raw) { const v = JSON.parse(raw); if (v?.state) { delete v.state.stacks; delete v.state.tab; localStorage.setItem(k, JSON.stringify(v)) } }
    } catch { /* storage unavailable */ }
    location.reload()
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="flex min-h-full flex-col items-center justify-center gap-4 bg-bg p-8 text-center">
        <p className="text-title-3 text-ink">{tr("出了点问题")}</p>
        <p className="max-w-xs text-callout text-ink-2">{tr("应用遇到错误。重新打开导航不会删除你的记录、收藏和清单。")}</p>
        <Button onClick={this.resetNav}>{tr("重新打开")}</Button>
      </div>
    )
  }
}
