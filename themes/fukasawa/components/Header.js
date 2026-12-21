import Collapse from '@/components/Collapse'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { useGlobal } from '@/lib/global'
import useActiveToolPromotions from '@/hooks/useActiveToolPromotions'
import {
  trackCustomsDataSkillClick,
  trackToolOutboundClick
} from '@/lib/utils/customsDataSkillTracking'
import Logo from './Logo'
import { MenuList } from './MenuList'
import SearchInput from './SearchInput'

const SidebarTools = dynamic(() => import('./SidebarTools'), {
  ssr: false,
  loading: () => null
})

/**
 * 移动端顶部导航（含自动切换的活动/试用软推条 + 折叠菜单与工具台）
 */
const Header = props => {
  const { isDarkMode, toggleDarkMode } = useGlobal()
  const [isOpen, changeShow] = useState(false)
  const [showToolsInMenu, setShowToolsInMenu] = useState(false)
  const promoData = useActiveToolPromotions()
  const [isSearchActive, setSearchActive] = useState(false)
  const [bannerIndex, setBannerIndex] = useState(0)
  const collapseRef = useRef(null)
  const searchInputRef = useRef(null)

  const bannerItems = promoData?.bannerItems || []
  const bannerCount = bannerItems.length
  const safeBannerIndex = bannerCount > 0 ? bannerIndex % bannerCount : 0
  const activeBannerItem = bannerCount > 0 ? bannerItems[safeBannerIndex] : null

  // 手机端多条活动同样单条轮播，避免挤压首屏高度
  useEffect(() => {
    if (bannerCount <= 1) return
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const timer = window.setInterval(() => {
      setBannerIndex(prev => (prev + 1) % bannerCount)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [bannerCount])

  const toggleMenuOpen = () => {
    const nextOpen = !isOpen
    changeShow(nextOpen)
    if (!nextOpen) {
      setSearchActive(false)
    }
  }

  const openSearch = () => {
    setSearchActive(true)
    changeShow(true)
    window.setTimeout(() => searchInputRef.current?.focus?.(), 120)
  }

  return (
    <div id='top-nav' className='sticky top-0 z-50 block md:hidden'>
      {/* 1. 顶部单条活动 / 免费查询公告（多条活动每 5 秒轮播，可点右侧切换） */}
      {activeBannerItem && (
        <div className='border-b border-stone-200/80 bg-[#eeece6] px-3.5 py-1.5 text-stone-800 dark:border-stone-800 dark:bg-[#1a1815] dark:text-stone-200'>
          <div className='flex items-center justify-between gap-2'>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                promoData.hasLiveCampaign
                  ? 'border-[#ecc9c2] bg-[#f9ece9] text-[#a63a2b] dark:border-[#7a3b33] dark:bg-[#b44032]/20 dark:text-[#f29f93]'
                  : 'border-transparent bg-[#1c5a4a]/10 text-[#1c5a4a] dark:bg-[#1c5a4a]/30 dark:text-[#6bc4a6]'
              }`}
            >
              {promoData.hasLiveCampaign ? '限时活动' : '免费查询'}
            </span>
            <a
              key={activeBannerItem.id}
              href={activeBannerItem.href}
              target={activeBannerItem.isExternal ? '_blank' : undefined}
              rel={activeBannerItem.isExternal ? 'sponsored noopener noreferrer' : undefined}
              onClick={() => {
                if (activeBannerItem.id === 'oraskl') {
                  trackCustomsDataSkillClick(`mobile_${activeBannerItem.trackSource}`)
                } else {
                  trackToolOutboundClick({
                    source: `mobile_${activeBannerItem.trackSource}`,
                    target: activeBannerItem.href,
                    tool: activeBannerItem.tool,
                    sourceGroup: 'activity'
                  })
                }
              }}
              className='inline-flex min-h-[36px] min-w-0 flex-1 items-center justify-between gap-1.5 text-xs font-semibold text-stone-800 no-underline dark:text-stone-100'
            >
              <span className='truncate'>{activeBannerItem.bannerShortText}</span>
              <span className='shrink-0 text-[#1c5a4a] dark:text-[#6bc4a6]'>
                查看 →
              </span>
            </a>
            {bannerCount > 1 && (
              <button
                type='button'
                onClick={() => setBannerIndex(prev => (prev + 1) % bannerCount)}
                aria-label={`切换下一条活动（当前第 ${safeBannerIndex + 1} 条，共 ${bannerCount} 条）`}
                className='inline-flex min-h-[36px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-stone-300/70 bg-white/80 px-2 font-mono text-xs tabular-nums text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300'
              >
                {safeBannerIndex + 1}/{bannerCount}
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. 移动端导航主体 */}
      <div
        id='sticky-nav'
        className='relative w-full border-b border-stone-200/80 bg-[#f7f5f1]/95 backdrop-blur-md dark:border-stone-800 dark:bg-[#131210]/95'
      >
        <div className='flex w-full items-center justify-between px-3.5 py-2.5'>
          <div className='flex-none'>
            <Logo {...props} compact />
          </div>
          <div className='flex items-center justify-end gap-0.5 dark:text-stone-200'>
            <button
              type='button'
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? '切换日间模式' : '切换夜间模式'}
              className='flex h-11 w-11 items-center justify-center rounded-lg text-stone-700 transition-colors hover:bg-stone-200/60 dark:text-stone-200 dark:hover:bg-stone-800'
            >
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'} text-base`} />
            </button>
            <button
              type='button'
              onClick={openSearch}
              aria-label='打开搜索'
              className={`flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-stone-200/60 dark:hover:bg-stone-800 ${
                isSearchActive && isOpen
                  ? 'bg-[#e8f0ec] text-[#1c5a4a] dark:bg-[#1c5a4a]/30 dark:text-[#6bc4a6]'
                  : 'text-stone-700 dark:text-stone-200'
              }`}
            >
              <i className='fas fa-search text-base' />
            </button>
            <button
              type='button'
              aria-label={isOpen ? '关闭菜单' : '打开菜单'}
              onClick={toggleMenuOpen}
              className='flex h-11 w-11 items-center justify-center rounded-lg text-lg text-stone-800 transition-colors hover:bg-stone-200/60 dark:text-stone-100 dark:hover:bg-stone-800'
            >
              {isOpen ? <i className='fas fa-times' /> : <i className='fas fa-bars' />}
            </button>
          </div>
        </div>

        {/* 3. 折叠菜单 */}
        <Collapse type='vertical' isOpen={isOpen} collapseRef={collapseRef}>
          <div className='max-h-[76vh] overflow-y-auto border-b border-stone-200 bg-white px-4 pb-5 pt-3 shadow-xl dark:border-stone-800 dark:bg-[#1c1a17]'>
            <div className='mb-4 rounded-xl border border-stone-200 bg-stone-50 p-2 dark:border-stone-800 dark:bg-stone-900'>
              <SearchInput {...props} cRef={searchInputRef} />
            </div>

            <div className='mb-3 flex items-center justify-between px-1'>
              <span className='text-xs font-bold uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400'>
                站内导航
              </span>
              <button
                type='button'
                onClick={() => setShowToolsInMenu(prev => !prev)}
                className='inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-stone-200 px-3 py-1.5 text-xs font-semibold text-[#1c5a4a] dark:border-stone-700 dark:text-[#6bc4a6]'
              >
                <i className='fas fa-calculator text-xs' />
                {showToolsInMenu ? '收起计算器' : '外贸计算器'}
              </button>
            </div>

            {showToolsInMenu && (
              <div className='mb-4 rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-800 dark:bg-stone-900'>
                <SidebarTools />
              </div>
            )}

            <MenuList
              {...props}
              onHeightChange={param =>
                collapseRef.current?.updateCollapseHeight(param)
              }
            />
          </div>
        </Collapse>
      </div>
    </div>
  )
}

export default Header
