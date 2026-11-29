import { tr, trf } from '@/lib/i18n'
import { Page, NavBar } from '@/components/shell'
import { Switch } from '@/components/ui/switch'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { useApp } from '@/store/app'
import { PHOTOS } from '@/data/photos'
import { RECIPE } from '@/data/recipes'
import { INGREDIENTS } from '@/data/ingredients'
import { Segmented } from '@/components/ui/segmented'

/** M07 显示与帮助 */
export default function M07() {
  const settings = useApp((s) => s.settings)
  const set = useApp((s) => s.setSetting)
  const setLang = useApp((s) => s.setLang)
  return (
    <Page>
      <NavBar title={tr("显示与帮助")} />
      <div className="space-y-3 px-gutter">
        <h2 className="px-1 text-footnote font-bold text-ink-3">{tr("语言")}</h2>
        <div className="rounded-panel bg-card p-4 shadow-card">
          <Segmented value={settings.lang ?? 'zh'} onChange={(v) => setLang(v)} options={[{ value: 'zh', label: <span lang="zh-CN" data-native>中文</span> }, { value: 'en', label: <span lang="en">English</span> }]} />
          <p className="mt-2 text-caption text-ink-3">{tr("界面和内容的语言，切换后立即生效")}</p>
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
                      <li key={k}><b className="text-ink">{k.startsWith('r:') ? RECIPE[k.slice(2)]?.name : INGREDIENTS[k.slice(2)]?.name}</b> · {tr("摄影")} {p.authorUrl ? <a href={p.authorUrl} target="_blank" rel="noreferrer" className="text-primary">{p.author}</a> : p.author} · <a href={p.page} target="_blank" rel="noreferrer" className="text-primary">{p.source}</a> · {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noreferrer" className="text-primary">{p.license}</a> : p.license}</li>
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
