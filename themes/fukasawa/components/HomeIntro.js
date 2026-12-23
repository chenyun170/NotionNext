import { useState } from 'react'
import SmartLink from '@/components/SmartLink'
import { CUSTOMS_DATA_SKILL } from '@/lib/utils/customsDataSkill'
import {
  trackCustomsDataSkillClick,
  trackSiteInteraction
} from '@/lib/utils/customsDataSkillTracking'

const fallbackTopics = [
  {
    name: '海关数据专题',
    description: '从产品、HS 编码、进口商和供应商关系开始判断市场机会。',
    href: '/customs-data.html',
    icon: 'fa-database'
  },
  {
    name: '美国进口商查询',
    description: '用美国进口数据筛选持续采购、近期活跃的真实买家。',
    href: '/us-importers.html',
    icon: 'fa-building-user'
  },
  {
    name: '供应商关系分析',
    description: '反查供应商服务过哪些客户，判断竞品和渠道关系。',
    href: '/supplier-analysis.html',
    icon: 'fa-project-diagram'
  },
  {
    name: '开发信与触达',
    description: '拿到目标客户后，怎么写开发信、社媒话术和跟进节奏。',
    href: '/foreign-trade-tools.html',
    icon: 'fa-envelope-open-text'
  }
]

const flagshipTopics = [
  {
    name: '海关数据专题',
    match: /海关|数据|进口|贸易/i,
    description:
      '围绕进口商、供应商、HS 编码和采购记录，判断真实买家与市场机会。',
    href: '/customs-data.html',
    preferStaticHref: true,
    icon: 'fa-database'
  },
  {
    name: '美国进口商查询',
    match: /美国|进口商|买家|采购商/i,
    description: '用美国进口记录筛选持续采购、近期活跃、产品匹配的潜在客户。',
    href: '/us-importers.html',
    preferStaticHref: true,
    icon: 'fa-building-user'
  },
  {
    name: '供应商关系分析',
    match: /供应商|竞品|关系|渠道/i,
    description: '反查供应商客户网络，把竞品供应链转成可验证的开发线索。',
    href: '/supplier-analysis.html',
    preferStaticHref: true,
    icon: 'fa-project-diagram'
  },
  {
    name: '开发信与触达',
    match: /开发信|触达|话术|跟进邮件|社媒|接洽/i,
    description: '拿到目标客户后，怎么写开发信、社媒话术和跟进节奏。',
    href: '/foreign-trade-tools.html',
    preferStaticHref: true,
    icon: 'fa-envelope-open-text'
  }
]

const QUICK_PRODUCTS = ['LED 灯', '精密轴承', '太阳能板', '包装机械']

const HomeIntro = ({ categoryOptions = [] }) => {
  const topics = buildTopics(categoryOptions)
  const homeDescription = buildHomeDescription()

  const [productInput, setProductInput] = useState('')
  const [oppLoading, setOppLoading] = useState(false)
  const [oppError, setOppError] = useState('')
  const [oppResult, setOppResult] = useState(null)
  const [oppProduct, setOppProduct] = useState('')
  const [showSignalMore, setShowSignalMore] = useState(false)

  async function runOpportunityCheck(rawProduct) {
    const product = (rawProduct || '').trim()
    if (!product) {
      setOppError('请输入产品词，比如 LED 灯、轴承')
      setOppResult(null)
      return
    }

    setOppLoading(true)
    setOppError('')
    setOppResult(null)
    setOppProduct(product)

    try {
      const res = await fetch('/api/opportunity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product })
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || '商机分析失败')
      }
      setOppResult({
        analysis: data.analysis || '',
        sections: Array.isArray(data.sections) ? data.sections : []
      })
    } catch (err) {
      setOppError(err.message || '商机分析失败，请稍后再试')
    } finally {
      setOppLoading(false)
    }
  }

  const handleOpportunitySubmit = e => {
    e.preventDefault()
    trackSiteInteraction({
      source: 'home_light_diagnosis_submit',
      sourceGroup: 'home',
      target: '/api/opportunity',
      action: 'start_opportunity_ai'
    })
    void runOpportunityCheck(productInput)
  }

  const skillPageHref = `/customs-data-skill.html?product=${encodeURIComponent(oppProduct)}`

  return (
    <section className='home-intro mb-6 w-full'>
      {/* Hero 双栏区：左情报定位+商机快查 / 右真实进口商信号预览卡 */}
      <div className='overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-[#1c1a17] sm:p-7 lg:p-8'>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)] lg:items-center lg:gap-7'>
          <div className='min-w-0'>
            <div className='mb-3 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#c3d6cd] bg-[#e8f0ec] px-3 py-1 text-xs font-semibold leading-snug text-[#1c5a4a] dark:border-[#2d6f5d] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
              <span className='h-1.5 w-1.5 shrink-0 rounded-full bg-[#1c5a4a] dark:bg-[#6bc4a6]' />
              <span className='min-w-0 break-words'>123170.xyz · 海关数据与外贸实战</span>
            </div>

            <h1 className='text-[28px] font-bold leading-[1.2] tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl lg:text-[2.6rem]'>
              <span className='block'>外贸获客情报局</span>
              <span className='mt-0.5 block text-[#1c5a4a] dark:text-[#6bc4a6]'>
                从找客户到收货款
              </span>
            </h1>

            <p className='mt-3 max-w-2xl text-[15px] leading-7 text-stone-600 dark:text-stone-300'>
              {homeDescription}
            </p>

            {/* 主行动按钮（手机端次入口收敛为文字链接，让买家数据卡更早出现） */}
            <div className='mt-4 flex flex-wrap items-center gap-3 sm:mt-5'>
              <a
                href={CUSTOMS_DATA_SKILL.href}
                onClick={() => {
                  trackCustomsDataSkillClick('home_intro_primary')
                  trackSiteInteraction({
                    source: 'home_primary_cta',
                    sourceGroup: 'home',
                    target: CUSTOMS_DATA_SKILL.href,
                    action: 'click_customs_data'
                  })
                }}
                className='inline-flex h-11 items-center gap-2 rounded-xl bg-[#1c5a4a] px-5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-[#14453a]'
              >
                <i className='fas fa-database text-xs' />
                <span>免费查海关数据</span>
              </a>

              <SmartLink
                href='/foreign-trade-tools.html'
                onClick={() =>
                  trackSiteInteraction({
                    source: 'home_secondary_cta',
                    sourceGroup: 'home',
                    target: '/foreign-trade-tools.html',
                    action: 'click_tool_workflow'
                  })
                }
                className='inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#1c5a4a] underline decoration-[#1c5a4a]/40 underline-offset-4 transition hover:text-[#14453a] dark:text-[#6bc4a6] sm:h-11 sm:rounded-xl sm:border sm:border-stone-300 sm:bg-white sm:px-4 sm:text-stone-800 sm:no-underline sm:hover:border-stone-400 sm:hover:bg-stone-50 dark:sm:border-stone-700 dark:sm:bg-stone-900 dark:sm:text-stone-200 dark:sm:hover:border-stone-600'
              >
                <i className='fas fa-route hidden text-xs text-[#1c5a4a] dark:text-[#6bc4a6] sm:inline' />
                <span>图灵搜 + 顶易云怎么配合</span>
              </SmartLink>
            </div>

            {/* 5 秒看商机 AI 快查栏 */}
            <div className='mt-5 rounded-xl border border-stone-200/90 bg-[#f7f6f2] p-3 dark:border-stone-800 dark:bg-[#151412] sm:mt-6 sm:p-3.5'>
              <form
                onSubmit={handleOpportunitySubmit}
                className='flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5'
              >
                <div className='relative min-w-0 flex-1'>
                  <i className='fas fa-bolt pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#1c5a4a] dark:text-[#6bc4a6]' />
                  <input
                    name='product'
                    type='text'
                    value={productInput}
                    onChange={e => setProductInput(e.target.value)}
                    placeholder='输入产品词或 HS 编码'
                    aria-label='输入产品词或 HS 编码'
                    className='h-11 w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-500 focus:border-[#1c5a4a] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-400 sm:h-10'
                  />
                </div>
                <button
                  type='submit'
                  disabled={oppLoading}
                  className='inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-[#181817] px-4 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white sm:h-10'
                >
                  {oppLoading ? 'AI 分析中…' : '5 秒看商机'}
                </button>
              </form>

              <div className='mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400'>
                <span>试试：</span>
                {QUICK_PRODUCTS.map(sample => (
                  <button
                    key={sample}
                    type='button'
                    onClick={() => {
                      setProductInput(sample)
                      void runOpportunityCheck(sample)
                    }}
                    className='min-h-[32px] rounded-md border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:border-[#1c5a4a] hover:text-[#1c5a4a] dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-[#6bc4a6] dark:hover:text-[#6bc4a6]'
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {oppLoading && (
                <div className='mt-3 flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400'>
                  <span className='inline-block h-3 w-3 animate-spin rounded-full border-2 border-[#1c5a4a] border-t-transparent' />
                  正在分析「{oppProduct}」的外贸进口与获客信号…
                </div>
              )}

              {oppError && (
                <div className='mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'>
                  {oppError}
                </div>
              )}

              {oppResult && (
                <div className='mt-3 rounded-xl border border-[#c3d6cd] bg-[#f4f8f6] p-3.5 dark:border-[#2d6f5d] dark:bg-[#1c5a4a]/20'>
                  <div className='mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#c3d6cd]/70 pb-2 dark:border-[#2d6f5d]/70'>
                    <div className='text-xs font-bold uppercase tracking-[0.12em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                      AI 商机速判 · {oppProduct}
                    </div>
                    <a
                      href={skillPageHref}
                      onClick={() =>
                        trackSiteInteraction({
                          source: 'home_opportunity_to_skill_page',
                          sourceGroup: 'home',
                          target: skillPageHref,
                          action: 'open_skill_page_with_product'
                        })
                      }
                      className='inline-flex min-w-0 max-w-full items-center gap-1 rounded-full bg-[#1c5a4a] px-2.5 py-1 text-xs font-semibold text-white no-underline transition hover:bg-[#14453a]'
                      title={`去 OraSkl 查「${oppProduct}」进口商`}
                    >
                      <span className='truncate'>去 OraSkl 查「{oppProduct}」进口商</span>
                      <span>→</span>
                    </a>
                  </div>

                  {oppResult.sections?.length > 0 ? (
                    <div className='grid gap-2'>
                      {oppResult.sections.map((sec, index) => (
                        <div
                          key={sec.label + index}
                          className='rounded-lg border border-stone-200/70 bg-white/90 px-3 py-2 text-[13px] leading-6 dark:border-stone-800 dark:bg-[#1c1a17]/90'
                        >
                          <span className='mr-2 inline-block rounded bg-[#e8f0ec] px-1.5 py-0.5 text-xs font-bold text-[#1c5a4a] dark:bg-[#1c5a4a]/30 dark:text-[#6bc4a6]'>
                            {sec.label}
                          </span>
                          <span className='text-stone-700 dark:text-stone-200'>
                            {sec.content}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className='whitespace-pre-wrap break-words text-[13px] leading-6 text-stone-700 dark:text-stone-200'>
                      {oppResult.analysis || ''}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：克制版唯一深色视觉锚点（纯平哑光深墨绿提单卡，精简为 3 个核心指标） */}
          <aside
            aria-label='真实提单信号案例'
            className='hero-signal-anchor min-w-0 w-full rounded-2xl border border-[#234d41] bg-[#16382f] p-5 text-[#f5f5f2] sm:p-6'
          >
            <div className='mb-4 flex items-center justify-between gap-2'>
              <span className='text-xs font-semibold uppercase tracking-[0.12em] text-[#b7d0c6]'>
                提单案例 · 活跃买家
              </span>
              <span className='shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white'>
                美国进口商
              </span>
            </div>

            <div className='min-w-0'>
              <div className='text-xs text-[#c4dad1]'>
                商业 / 工业 LED 照明
              </div>
              <div className='mt-0.5 break-words font-mono text-base font-bold leading-snug text-white'>
                COOPER LIGHTING SOLUTIONS LLC
              </div>
            </div>

            <div className='mt-5 grid grid-cols-3 gap-3 border-y border-white/15 py-4'>
              <div className='min-w-0'>
                <div className='text-xs text-[#b7d0c6]'>主力 HS</div>
                <div className='mt-1 font-mono text-sm font-bold tabular-nums text-white sm:text-base'>
                  9405.11
                </div>
              </div>
              <div className='min-w-0'>
                <div className='text-xs text-[#b7d0c6]'>近一年记录</div>
                <div className='mt-1 font-mono text-sm font-bold tabular-nums text-white sm:text-base'>
                  1,462 条
                </div>
              </div>
              <div className='min-w-0'>
                <div className='text-xs text-[#b7d0c6]'>中国占比*</div>
                <div className='mt-1 font-mono text-sm font-bold tabular-nums text-white sm:text-base'>
                  54.5%
                </div>
              </div>
            </div>

            <p className='mt-3 text-xs leading-relaxed text-[#c4dad1]'>
              * 近一年为 2025-11~2026-10；中国占比 54.49% 按 2026-01~10 的 1,202 条计。
            </p>

            <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
              <button
                type='button'
                onClick={() => setShowSignalMore(prev => !prev)}
                className='inline-flex min-h-[36px] items-center text-xs font-medium text-[#dcebe5] underline decoration-white/30 underline-offset-4 transition hover:text-white'
              >
                {showSignalMore ? '收起趋势图 ↑' : '展开 12 个月趋势 ↓'}
              </button>
              <a
                href='/cooper-lighting-solutions-customs-data.html'
                className='inline-flex min-h-[36px] items-center text-xs font-semibold text-white no-underline hover:underline'
              >
                查看完整拆解 →
              </a>
            </div>

            {showSignalMore && (
              <div className='mt-3 border-t border-white/15 pt-3'>
                <div className='mb-2 flex flex-col gap-0.5 text-xs text-[#c4dad1] sm:flex-row sm:items-center sm:justify-between'>
                  <span>2025-11 ~ 2026-10 月度提单</span>
                  <span className='font-mono tabular-nums'>供货 16 国 · 月均 ~122 条</span>
                </div>
                <div className='flex h-10 items-end gap-1' aria-hidden='true'>
                  {[43, 217, 168, 118, 87, 124, 122, 119, 137, 145, 46, 136].map((val, idx) => (
                    <div
                      key={idx}
                      title={`${val} 条`}
                      className={`flex-1 rounded-t-sm ${
                        val >= 160 ? 'bg-[#f4f4f1]' : 'bg-white/30'
                      }`}
                      style={{ height: `${Math.max(18, Math.round((val / 217) * 100))}%` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* 4 列核心专题 Bento 入口 */}
      <div className='mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4'>
        {topics.map(topic => {
          const TopicLink = topic.href?.endsWith('.html') ? 'a' : SmartLink
          return (
            <TopicLink
              key={topic.name}
              href={topic.href}
              className='group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1c5a4a]/45 hover:shadow-md dark:border-stone-800 dark:bg-[#1c1a17] dark:hover:border-[#3fa383]/50'
            >
              <div>
                <div className='mb-3 flex items-center justify-between'>
                  <span className='flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0ec] text-sm text-[#1c5a4a] transition-colors group-hover:bg-[#1c5a4a] group-hover:text-white dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
                    <i className={`fas ${topic.icon}`} />
                  </span>
                  {topic.count && (
                    <span className='rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-stone-600 dark:bg-stone-800 dark:text-stone-300'>
                      {topic.count} 篇
                    </span>
                  )}
                </div>
                <h2 className='text-[15px] font-bold text-stone-900 transition-colors group-hover:text-[#1c5a4a] dark:text-stone-100 dark:group-hover:text-[#6bc4a6]'>
                  {topic.name}
                </h2>
                <p className='mt-1.5 text-[13px] leading-6 text-stone-600 dark:text-stone-300'>
                  {topic.description}
                </p>
              </div>
              <div className='mt-3 text-xs font-semibold text-stone-600 transition-colors group-hover:text-[#1c5a4a] dark:text-stone-400 dark:group-hover:text-[#6bc4a6]'>
                进入专题 →
              </div>
            </TopicLink>
          )
        })}
      </div>
    </section>
  )
}

const buildTopics = categoryOptions => {
  const categories = categoryOptions?.filter(category => category?.name) || []
  const topics = flagshipTopics.map(topic => {
    const matchedCategory = categories.find(category =>
      topic.match.test(category.name)
    )
    return {
      name: topic.name,
      description: buildTopicDescription(
        matchedCategory?.name || topic.name,
        topic.description
      ),
      href:
        matchedCategory?.name && !topic.preferStaticHref
          ? `/category/${encodeURIComponent(matchedCategory.name)}`
          : topic.href,
      icon: topic.icon,
      count: matchedCategory?.count
    }
  })

  return topics?.length ? topics : fallbackTopics
}

const buildHomeDescription = () =>
  '用海关数据找真实进口商，再跟进开发、报价与收款。'

const buildTopicDescription = (name, fallbackDescription) => {
  if (/海关|数据|贸易/.test(name)) {
    return '围绕进口商、供应商、HS 编码和采购记录，判断真实买家与市场机会。'
  }
  if (/外贸获客|客户开发|主动获客|找客户/.test(name)) {
    return '从线索筛选、触达话术到跟进节奏，整理可执行的 B2B 获客方法。'
  }
  if (/物流|跨境|运输/.test(name)) {
    return '关注跨境链路、成本、时效和履约风险。'
  }
  if (/AI|工具|自动/.test(name)) {
    return '把 AI、搜索工具和数据工具用于调研、开发信、跟进和效率提升。'
  }
  return fallbackDescription || '按主题整理实战文章，帮助你更快找到可执行方案。'
}

export default HomeIntro
