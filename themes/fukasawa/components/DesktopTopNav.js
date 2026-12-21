'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import SmartLink from '@/components/SmartLink'
import { useGlobal } from '@/lib/global'
import { CUSTOMS_DATA_SKILL } from '@/lib/utils/customsDataSkill'
import useActiveToolPromotions from '@/hooks/useActiveToolPromotions'
import {
  trackCustomsDataSkillClick,
  trackSiteInteraction,
  trackToolOutboundClick
} from '@/lib/utils/customsDataSkillTracking'
import Logo from './Logo'
import SearchInput from './SearchInput'

const SidebarTools = dynamic(() => import('./SidebarTools'), {
  ssr: false,
  loading: () => (
    <div className='flex h-36 items-center justify-center text-xs text-stone-400'>
      工具台加载中…
    </div>
  )
})

const TOP_BANNER_DISMISS_KEY = 'fukasawa_top_promo_dismissed_at'
const TOP_BANNER_DISMISS_MS = 24 * 60 * 60 * 1000

const NAV_LINKS = [
  { label: '首页', href: '/' },
  { label: '海关数据', href: '/customs-data.html' },
  { label: '工具导航', href: '/tools.html' },
  { label: 'OraAgent', href: '/oragent.html' },
  { label: '轻诊断', href: '/diagnose', hideOnTablet: true },
  { label: '归档', href: '/archive' }
]

/**
 * 桌面端常驻顶部导航栏（含活动/试用软推通知条 + 外贸工具箱弹出面板 + 搜索）
 */
const DesktopTopNav = props => {
  const { isDarkMode, toggleDarkMode } = useGlobal()
  const promoData = useActiveToolPromotions()
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [bannerIndex, setBannerIndex] = useState(0)
  const [bannerPaused, setBannerPaused] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const toolsRef = useRef(null)
  const searchBoxRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    try {
      const dismissedAt = Number(
        window.localStorage.getItem(TOP_BANNER_DISMISS_KEY)
      )
      if (dismissedAt && Date.now() - dismissedAt < TOP_BANNER_DISMISS_MS) {
        setBannerDismissed(true)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  // 点击外部关闭工具箱或搜索弹层；支持 Cmd/Ctrl+K 快速打开搜索
  useEffect(() => {
    const onClickOutside = e => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) {
        setToolsOpen(false)
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
    }
    const onKeyDown = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(prev => {
          const next = !prev
          if (next) {
            setTimeout(() => searchInputRef.current?.focus?.(), 60)
          }
          return next
        })
      }
      if (e.key === 'Escape') {
        setToolsOpen(false)
        setSearchOpen(false)
      }
    }

    document.addEventListener('mousedown', onClickOutside)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const dismissBanner = () => {
    setBannerDismissed(true)
    trackSiteInteraction({
      source: 'top_promo_dismiss',
      sourceGroup: 'activity',
      action: 'dismiss_activity_ad'
    })
    try {
      window.localStorage.setItem(TOP_BANNER_DISMISS_KEY, String(Date.now()))
    } catch {
      // ignore storage errors
    }
  }

  const toggleSearch = () => {
    setToolsOpen(false)
    setSearchOpen(prev => {
      const next = !prev
      if (next) {
        setTimeout(() => searchInputRef.current?.focus?.(), 60)
      }
      return next
    })
  }

  const bannerItems = promoData?.bannerItems || []
  const bannerCount = bannerItems.length
  const safeBannerIndex = bannerCount > 0 ? bannerIndex % bannerCount : 0
  const activeBannerItem = bannerCount > 0 ? bannerItems[safeBannerIndex] : null

  // 多条活动时，每 5 秒单条轮播；悬停/聚焦或系统开启减少动效时暂停
  useEffect(() => {
    if (bannerDismissed || bannerPaused || bannerCount <= 1) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const timer = window.setInterval(() => {
      setBannerIndex(prev => (prev + 1) % bannerCount)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [bannerDismissed, bannerPaused, bannerCount])

  const nextBannerItem = () => {
    if (bannerCount <= 1) return
    setBannerIndex(prev => (prev + 1) % bannerCount)
  }

  return (
    <header className='sticky top-0 z-[60] hidden w-full md:block'>
      {/* 1. 顶部单条活动/免费查询公告（多条活动自动轮播，高度恒定一行） */}
      {!bannerDismissed && activeBannerItem && (
        <div
          onMouseEnter={() => setBannerPaused(true)}
          onMouseLeave={() => setBannerPaused(false)}
          onFocus={() => setBannerPaused(true)}
          onBlur={() => setBannerPaused(false)}
          className='border-b border-stone-200/80 bg-[#f2efe9] text-xs text-stone-700 dark:border-stone-800 dark:bg-[#1a1815] dark:text-stone-300'
        >
          <div className='mx-auto flex min-h-[36px] max-w-6xl items-center justify-between gap-4 px-6 py-1'>
            <div className='flex min-w-0 items-center gap-3 overflow-hidden'>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  promoData.hasLiveCampaign
                    ? 'border-[#ecc9c2] bg-[#f9ece9] text-[#a63a2b] dark:border-[#7a3b33] dark:bg-[#b44032]/20 dark:text-[#f29f93]'
                    : 'border-transparent bg-[#e8f0ec] text-[#1c5a4a] dark:bg-[#1c5a4a]/30 dark:text-[#6bc4a6]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    promoData.hasLiveCampaign
                      ? 'bg-[#a63a2b] dark:bg-[#f29f93]'
                      : 'bg-[#1c5a4a] dark:bg-[#6bc4a6]'
                  }`}
                />
                {promoData.hasLiveCampaign ? '限时活动' : '免费查询'}
              </span>

              <a
                key={activeBannerItem.id}
                href={activeBannerItem.href}
                target={activeBannerItem.isExternal ? '_blank' : undefined}
                rel={activeBannerItem.isExternal ? 'sponsored noopener noreferrer' : undefined}
                onClick={() => {
                  if (activeBannerItem.id === 'oraskl') {
                    trackCustomsDataSkillClick(activeBannerItem.trackSource)
                  } else {
                    trackToolOutboundClick({
                      source: activeBannerItem.trackSource,
                      target: activeBannerItem.href,
                      tool: activeBannerItem.tool,
                      sourceGroup: 'activity'
                    })
                  }
                }}
                className='inline-flex min-w-0 items-center gap-1.5 truncate font-medium text-stone-700 no-underline transition-colors hover:text-[#1c5a4a] dark:text-stone-300 dark:hover:text-[#6bc4a6]'
              >
                <span className='truncate'>{activeBannerItem.bannerText}</span>
                <span className='shrink-0 font-semibold text-[#1c5a4a] dark:text-[#6bc4a6]'>
                  {activeBannerItem.cta} →
                </span>
              </a>
            </div>

            <div className='flex shrink-0 items-center gap-1'>
              {bannerCount > 1 && (
                <button
                  type='button'
                  onClick={nextBannerItem}
                  aria-label={`切换下一条活动（当前第 ${safeBannerIndex + 1} 条，共 ${bannerCount} 条）`}
                  className='inline-flex h-7 items-center gap-1 rounded-md px-2 font-mono text-xs tabular-nums text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100'
                >
                  <span>
                    {safeBannerIndex + 1}/{bannerCount}
                  </span>
                  <i className='fas fa-chevron-right text-xs' />
                </button>
              )}

              <button
                type='button'
                onClick={dismissBanner}
                aria-label='关闭顶部推荐条'
                className='inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200'
              >
                <i className='fas fa-times text-xs' />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 主导航栏 */}
      <div className='border-b border-stone-200/80 bg-[#f7f5f1]/90 backdrop-blur-md dark:border-stone-800/80 dark:bg-[#131210]/90'>
        <div className='mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 lg:gap-4 lg:px-6'>
          <div className='shrink-0'>
            <Logo {...props} />
          </div>

          <nav aria-label='主导航' className='flex flex-nowrap items-center gap-0.5 lg:gap-1'>
            {NAV_LINKS.map(item => {
              const isHtml = item.href.endsWith('.html')
              const Comp = isHtml ? 'a' : Link
              return (
                <Comp
                  key={item.href}
                  href={item.href}
                  className={`${
                    item.hideOnTablet ? 'hidden lg:inline-flex' : 'inline-flex'
                  } items-center whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] font-medium text-stone-600 no-underline transition-colors hover:bg-stone-200/60 hover:text-stone-950 dark:text-stone-300 dark:hover:bg-stone-800/70 dark:hover:text-stone-50 lg:px-3 lg:py-2 lg:text-[13.5px]`}
                >
                  {item.label}
                </Comp>
              )
            })}
          </nav>

          <div className='flex shrink-0 items-center gap-1.5 lg:gap-2'>
            {/* 搜索按钮 + 弹出搜索框 */}
            <div ref={searchBoxRef} className='relative'>
              <button
                type='button'
                onClick={toggleSearch}
                aria-label='站内搜索'
                className='inline-flex h-9 items-center gap-2 rounded-lg border border-stone-200/90 bg-white/80 px-2.5 text-xs font-medium text-stone-500 transition hover:border-stone-300 hover:text-stone-900 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-400 dark:hover:border-stone-700 dark:hover:text-stone-100'
              >
                <i className='fas fa-search text-[11px]' />
                <span className='hidden xl:inline'>搜索</span>
                <kbd className='hidden rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-xs text-stone-500 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 xl:inline'>
                  ⌘K
                </kbd>
              </button>

              {searchOpen && (
                <div className='absolute right-0 top-11 z-50 w-80 rounded-xl border border-stone-200 bg-white p-3 shadow-xl dark:border-stone-800 dark:bg-stone-900'>
                  <SearchInput {...props} cRef={searchInputRef} />
                </div>
              )}
            </div>

            {/* 外贸计算器弹出抽屉（与「工具导航」区分语义） */}
            <div ref={toolsRef} className='relative'>
              <button
                type='button'
                onClick={() => {
                  setSearchOpen(false)
                  setToolsOpen(prev => !prev)
                }}
                aria-label='打开外贸计算器'
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition ${
                  toolsOpen
                    ? 'border-[#1c5a4a] bg-[#e8f0ec] text-[#1c5a4a] dark:border-[#3fa383] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'
                    : 'border-stone-200/90 bg-white/80 text-stone-700 hover:border-stone-300 hover:text-stone-950 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <i className='fas fa-calculator text-xs' />
                <span className='hidden xl:inline'>外贸计算器</span>
              </button>

              {toolsOpen && (
                <div className='absolute right-0 top-11 z-50 w-80 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xl dark:border-stone-800 dark:bg-stone-900'>
                  <div className='mb-2 flex items-center justify-between px-1'>
                    <span className='text-xs font-bold uppercase tracking-[0.12em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                      外贸效率计算器
                    </span>
                    <button
                      type='button'
                      onClick={() => setToolsOpen(false)}
                      aria-label='关闭计算器'
                      className='inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:hover:bg-stone-800 dark:hover:text-stone-200'
                    >
                      <i className='fas fa-times text-xs' />
                    </button>
                  </div>
                  <SidebarTools />
                </div>
              )}
            </div>

            {/* 深浅模式切换 */}
            <button
              type='button'
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? '切换到日间模式' : '切换到夜间模式'}
              className='inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200/90 bg-white/80 text-stone-500 transition hover:border-stone-300 hover:text-stone-900 dark:border-stone-800 dark:bg-stone-900/70 dark:text-stone-400 dark:hover:border-stone-700 dark:hover:text-stone-100'
            >
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-xs`} />
            </button>

            {/* 主 CTA */}
            <SmartLink
              href={CUSTOMS_DATA_SKILL.href}
              onClick={() => trackCustomsDataSkillClick('desktop_top_nav_cta')}
              className='inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1c5a4a] px-2.5 text-xs font-semibold text-white no-underline shadow-sm transition hover:bg-[#14453a] lg:px-3.5'
            >
              <i className='fas fa-database text-[11px]' />
              <span className='hidden lg:inline'>免费查海关数据</span>
              <span className='lg:hidden'>查数据</span>
            </SmartLink>
          </div>
        </div>
      </div>
    </header>
  )
}

export default DesktopTopNav
