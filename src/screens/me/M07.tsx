import { tr, trf, tSoft } from '@/lib/i18n'
import { Page, NavBar } from '@/components/shell'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { useApp } from '@/store/app'
import { PHOTOS } from '@/data/photos'
import { RECIPE } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { useNowTerm } from '@/lib/term'
import { Segmented } from '@/components/ui/segmented'

/** M07 显示与帮助 */
export default function M07() {
  const settings = useApp((s) => s.settings)
  const nowSeason = useNowTerm().term.season
  const set = useApp((s) => s.setSetting)
  const setLang = useApp((s) => s.setLang)
  const setSeasonTheme = useApp((s) => s.setSeasonTheme)
  return (
    <Page>
      <NavBar title={tr("显示与帮助")} />
      <div className="space-y-3 px-gutter">
        <h2 className="px-1 text-footnote font-bold text-ink-3">{tr("语言")}</h2>
        <div className="rounded-panel bg-card p-4 shadow-card">
          <Segmented value={settings.lang ?? 'zh'} onChange={(v) => setLang(v)} options={[{ value: 'zh', label: <span lang="zh-CN" data-native>中文</span> }, { value: 'en', label: <span lang="en">English</span> }]} />
          <p className="mt-2 text-caption text-ink-3">{tr("界面和内容的语言，切换后立即生效")}</p>
        </div>
        <h2 className="px-1 text-footnote font-bold text-ink-3">{tr("外观")}</h2>
        <div className="rounded-panel bg-card p-4 shadow-card">
          <Segmented value={settings.appearance ?? 'system'} onChange={(v) => useApp.getState().setAppearance(v)} options={[{ value: 'system', label: tr("跟随系统") }, { value: 'light', label: tr("浅色") }, { value: 'dark', label: tr("深色") }]} />
          <p className="mt-2 text-caption text-ink-3">{tr("深色模式下，每个季节保留自己的色调")}</p>
        </div>
        <h2 className="px-1 text-footnote font-bold text-ink-3">{tr("主题色")}</h2>
        <div className="rounded-panel bg-card p-4 shadow-card">
          {(() => {
            const auto = (settings.seasonTheme ?? 'auto') === 'auto'
            const manual = settings.seasonManual ?? 'winter'
            return (<>
              <label className="flex min-h-[52px] items-center gap-3">
                <span className="flex-1"><span className="block text-callout font-semibold text-ink">{tr("依据季节变换 UI 主色调")}</span>
                  <span className="text-caption text-ink-3">{auto ? tr("按当前节气所在的季节自动切换（立春、立夏、立秋、立冬为界）") : tr("已关闭，使用下面选定的季节")}</span></span>
                <Switch checked={auto} onCheckedChange={(v) => setSeasonTheme(v ? 'auto' : manual)} aria-label={tr("依据季节变换 UI 主色调")} />
              </label>
              <div role="radiogroup" aria-label={tr("选择季节")} aria-disabled={auto} className={'mt-3 grid grid-cols-4 gap-1.5 transition-opacity ' + (auto ? 'opacity-45' : '')}>
                {([['spring', '春', '#A8DAB5'], ['summer', '夏', '#F5C4D3'], ['autumn', '秋', '#EF9166'], ['winter', '冬', '#2453B3']] as const).map(([value, l, sw]) => {
                  const on = auto ? nowSeason === value : settings.seasonTheme === value
                  return (
                    <button key={value} role="radio" aria-checked={on} disabled={auto} onClick={() => setSeasonTheme(value)} className={'press flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-inner border-2 transition-colors ' + (on ? 'border-action-pressed bg-action-soft' : 'border-transparent')}>
                      <span aria-hidden className="h-6 w-6 rounded-full ring-2 ring-card shadow-card" style={{ background: sw }} />
                      <span className={'text-caption font-semibold ' + (on ? 'text-on-action [[data-theme=dark]_&]:text-[#FFF3C4]' : 'text-ink-2')}>{tr(l)}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-caption text-ink-3">{tr("季节色只用于背景和点缀；按钮、选中状态、收藏和星级的颜色在所有季节保持不变。")}</p>
            </>)
          })()}
        </div>
        <h2 className="px-1 text-footnote font-bold text-ink-3">{tr("显示")}</h2>
        <div className="rounded-panel bg-card px-4 shadow-card">
          <label className="flex min-h-[64px] items-center gap-3 border-b border-line py-2"><span className="flex-1"><span className="block text-callout font-bold text-ink">{tr("减少动态")}</span><span className="text-caption text-ink-3">{trf("关闭页面滑入、飘雪、热气和节气图标动画 · {0}", settings.reduceMotion ? tr("已开启") : tr("已关闭"))}</span></span><Switch checked={settings.reduceMotion} onCheckedChange={(v) => set('reduceMotion', v)} aria-label={tr("减少动态")} /></label>
          <label className="flex min-h-[64px] items-center gap-3 py-2"><span className="flex-1"><span className="block text-callout font-bold text-ink">{tr("降低透明度")}</span><span className="text-caption text-ink-3">{trf("底栏和浮动按钮改为实体白底，提升对比 · {0}", settings.reduceTransparency ? tr("已开启") : tr("已关闭"))}</span></span><Switch checked={settings.reduceTransparency} onCheckedChange={(v) => set('reduceTransparency', v)} aria-label={tr("降低透明度")} /></label>
        </div>
        <h2 className="px-1 pt-2 text-footnote font-bold text-ink-3">{tr("常见问题")}</h2>
        <div className="rounded-panel bg-card px-4 shadow-card">
          <Accordion type="single" collapsible>
            {[['节气时间怎么算的？', '交节时刻按太阳视黄经每 15° 一个节气计算（Meeus《天文算法》低精度公式），误差约 ±15 分钟，显示为北京时间。首页的当前节气总按真实时间计算，浏览其他节气不会改变它。'],
              ['购物车的「已备齐」是什么意思？', '「已备齐」只记录采购状态。两道菜共用的食材会合并成一行，勾选时会提示影响哪些菜。开做前，准备页仍会请你核对手边的实物。'],
              ['营养数据从哪里来？', '食材营养为《中国食物成分表（标准版·第 6 版）》每 100 g 可食部参考值；食谱营养按配方估算，不含调味料，仅供参考，非医学建议。缺项显示「暂无数据」，不写 0。'],
              ['统计怎么计算？', '只统计已保存的做过记录，每条按唯一 ID 计一次。平均时长只用有效耗时记录（暂停时段不计）；食材组覆盖率的分母是有分类的记录。'],
              ['计时到点会自动下一步吗？', '不会。计时结束会提示「请对照本步状态」，由你确认完成后再进入下一步。暂停跟做时计时同步暂停。']].map(([q, a]) => (
              <AccordionItem key={q} value={q}><AccordionTrigger>{tr(q)}</AccordionTrigger><AccordionContent>{tr(a)}</AccordionContent></AccordionItem>
            ))}
          </Accordion>
        </div>
        <h2 className="px-1 pt-2 text-footnote font-bold text-ink-3">{tr("资料来源与署名")}</h2>
        <div className="space-y-1.5 rounded-panel bg-card p-4 text-footnote text-ink-2 shadow-card">
          <p>{tr("食物插画：Microsoft Fluent Emoji（MIT 许可）及本应用自绘插画")}</p>
          <p>{tr("食物照片：Unsplash 摄影师，署名见下方")}</p>
          <p>{tr("物候：《逸周书·时训解》；食俗：各地方志与民俗资料")}</p>
          <p>{tr("营养：《中国食物成分表（标准版·第 6 版）》")}</p>
          <p>{tr("价格：杭州农贸市场 2026 年 11 月参考价（演示数据）")}</p>
          {Object.keys(PHOTOS).length > 0 && (
            <Accordion type="single" collapsible>
              <AccordionItem value="photos" className="border-0">
                <AccordionTrigger className="min-h-[44px] py-1 text-footnote">{trf("照片署名（{0} 张）", Object.keys(PHOTOS).length)}</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-1.5 text-caption">
                    {Object.entries(PHOTOS).map(([k, p]) => (
                      <li key={k}><b className="text-ink">{k.startsWith('hero:') ? trf("首页大图 · {0}", RECIPE[k.slice(5)]?.name) : k.startsWith('r:') ? RECIPE[k.slice(2)]?.name : INGREDIENTS[k.slice(2)]?.name}</b> · {tr("摄影")} {p.authorUrl ? <a href={p.authorUrl} target="_blank" rel="noreferrer" className="text-primary">{tSoft(p.author)}</a> : tSoft(p.author)} · {p.page ? <a href={p.page} target="_blank" rel="noreferrer" className="text-primary">{p.source}</a> : tSoft(p.source)} · {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer" className="text-primary">{p.license}</a> : tSoft(p.license)}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-caption text-ink-3">{tr("照片按各自许可使用，从来源网站直接加载。")}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          )}
          <p className="pt-1 text-caption text-ink-3">{tr("时序食养 1.0 · 演示日期 2026 年 11 月 28 日")}</p>
        </div>
      </div>
    </Page>
  )
}
