'use client'

import { memo, useMemo, useCallback, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { createContext, useContext, useEffect, useRef } from 'react'
import BLOG from '@/blog.config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'

// 动态导入优化 - 添加 loading 状态
const AlgoliaSearchModal = dynamic(() => import('@/components/AlgoliaSearchModal'), {
  ssr: false,
  loading: () => <div className="search-loading" />
})

const ChatModal = dynamic(() => import('./components/ChatModal'), {
  ssr: false,
  loading: () => null
})

const FloatButton = dynamic(() => import('./components/FloatButton'), {
  ssr: false // 悬浮按钮不需要 SSR
})

const ArticleDetail = dynamic(() => import('./components/ArticleDetail'), {
  loading: () => (
    <div className='flex min-h-[60vh] items-center justify-center text-sm text-stone-400'>
      文章加载中...
    </div>
  )
})

const ArticleLock = dynamic(() => import('./components/ArticleLock'), {
  ssr: true
})

const LayoutArchive = dynamic(
  () => import('./components/SecondaryLayouts').then(m => m.LayoutArchive),
  { ssr: true }
)

const Layout404 = dynamic(
  () => import('./components/SecondaryLayouts').then(m => m.Layout404),
  { ssr: true }
)

const LayoutCategoryIndex = dynamic(
  () => import('./components/SecondaryLayouts').then(m => m.LayoutCategoryIndex),
  { ssr: true }
)

const LayoutTagIndex = dynamic(
  () => import('./components/SecondaryLayouts').then(m => m.LayoutTagIndex),
  { ssr: true }
)

import { AdSlot } from '@/components/GoogleAdsense'
import WWAds from '@/components/WWAds'
import Announcement from './components/Announcement'
import BlogListPage from './components/BlogListPage'
import BlogListScroll from './components/BlogListScroll'
import Header from './components/Header'
import DesktopTopNav from './components/DesktopTopNav'
import SiteFooter from './components/SiteFooter'
import HomeIntro from './components/HomeIntro'
import SearchResourceLinks from './components/SearchResourceLinks'
import SkillSearchPromo from './components/SkillSearchPromo'
import TopicIntro from './components/TopicIntro'
import LoadingCover from './components/LoadingCover'
import CONFIG from './config'
import { Style } from './style'

const ThemeGlobalFukasawa = createContext()
export const useFukasawaGlobal = () => useContext(ThemeGlobalFukasawa)

function parseConfigBoolean(value) {
  if (typeof value === 'boolean') {
    return value
  }

  if (typeof value === 'string') {
    return value === 'true'
  }

  return Boolean(value)
}

function getConfigValue(global, notionConfig, key, defaultValue) {
  return (
    notionConfig?.[key] ??
    global?.NOTION_CONFIG?.[key] ??
    global?.THEME_CONFIG?.[key] ??
    CONFIG?.[key] ??
    BLOG?.[key] ??
    defaultValue
  )
}

/**
 * 基础布局 - 优化版
 * 改进点：
 * 1. 移除不必要的 useState/useEffect
 * 2. 使用 useMemo 缓存计算结果
 * 3. 优化条件渲染
 * 4. 提取常量避免重复计算
 */
const LayoutBase = memo(({ children, headerSlot, floatSlot, ...props }) => {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const global = useGlobal()
  const { onLoading, fullWidth } = global
  const searchModal = useRef(null)
  const fontStyle = getConfigValue(global, props?.NOTION_CONFIG, 'FONT_STYLE', '')

  const containerClassName = useMemo(
    () =>
      `${fullWidth ? 'max-w-full' : 'max-w-6xl'} mx-auto w-full px-4 sm:px-6 lg:px-8`,
    [fullWidth]
  )

  const contextValue = useMemo(() => ({ searchModal }), [])

  return (
    <ThemeGlobalFukasawa.Provider value={contextValue}>
      <div
        id='theme-fukasawa'
        className={`${fontStyle} min-h-screen overflow-x-clip scroll-smooth antialiased dark:bg-[#131210]`}
      >
        {onLoading && <LoadingCover />}
        <Style />
        <Header {...props} />
        <DesktopTopNav {...props} />

        <main id='wrapper' className='relative w-full py-6 sm:py-8'>
          <div id='container-inner' className={containerClassName}>
            {headerSlot && <div className='mb-6'>{headerSlot}</div>}
            <div className='min-h-[60vh]'>{children}</div>

            <div className='mt-8 overflow-hidden rounded-xl'>
              <AdSlot type='native' />
            </div>
          </div>
        </main>

        <SiteFooter />

        <FloatButton
          floatSlot={floatSlot}
          onOpenChat={() => setIsChatOpen(true)}
          {...props}
        />
        <AlgoliaSearchModal cRef={searchModal} {...props} />
        <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      </div>
    </ThemeGlobalFukasawa.Provider>
  )
})

LayoutBase.displayName = 'LayoutBase'

/**
 * 文章列表布局 - 优化版
 * 改进点：提取常量，避免重复读取配置
 */
const LayoutPostList = memo((props) => {
  const POST_LIST_STYLE = useMemo(
    () => getConfigValue(null, props?.NOTION_CONFIG, 'POST_LIST_STYLE', 'page'),
    [props?.NOTION_CONFIG]
  )
  const showHomeIntro = !props?.category && !props?.tag && !props?.keyword && !props?.page
  const showTopicIntro = props?.category || props?.tag || props?.keyword
  const topicKeyword = props?.keyword || props?.category || props?.tag
  
  const ListComponent = POST_LIST_STYLE === 'page' ? BlogListPage : BlogListScroll
  
  return (
    <div className='w-full'>
      {showHomeIntro && <HomeIntro {...props} />}
      {showHomeIntro && <Announcement post={props?.notice} className='mb-6' />}
      {showTopicIntro && <TopicIntro {...props} />}
      {topicKeyword && (
        <SkillSearchPromo
          keyword={topicKeyword}
          forceShow={Boolean(
            props?.category && /海关数据/.test(String(props.category))
          )}
        />
      )}
      {props?.keyword && <SearchResourceLinks keyword={props.keyword} />}
      {!showHomeIntro && (
        <div className='mb-4 w-full p-2'>
          <WWAds className='w-full' orientation='horizontal' />
        </div>
      )}
      <ListComponent {...props} showInlineAd={showHomeIntro} />
    </div>
  )
})

LayoutPostList.displayName = 'LayoutPostList'

const LayoutIndex = (props) => <LayoutPostList {...props} />

/**
 * 文章详情布局 - 优化版
 * 改进点：
 * 1. 使用 useCallback 缓存回调函数
 * 2. 优化 404 跳转逻辑
 * 3. 添加清理函数防止内存泄漏
 */
const LayoutSlug = memo((props) => {
  const { post, lock, validPassword } = props
  const router = useRouter()
  const waitingTimeFor404 = Number(BLOG.POST_WAITING_TIME_FOR_404 || 3)
  
  const handle404Redirect = useCallback(() => {
    if (!post && isBrowser) {
      const waitTime = waitingTimeFor404 * 1000
      
      const timer = setTimeout(() => {
        // 二次检查，避免在等待期间文章已加载
        if (!document.querySelector('#notion-article')) {
          router.push('/404')
        }
      }, waitTime)
      
      return () => clearTimeout(timer)
    }
  }, [post, router, waitingTimeFor404])
  
  useEffect(() => {
    return handle404Redirect()
  }, [handle404Redirect])
  
  // 提前返回，避免不必要的渲染
  if (lock) {
    return <ArticleLock validPassword={validPassword} />
  }
  
  if (!post) {
    return (
      <div className='flex items-center justify-center min-h-[60vh]'>
        <div className='animate-pulse text-stone-400'>加载中...</div>
      </div>
    )
  }
  
  return <ArticleDetail {...props} />
})

LayoutSlug.displayName = 'LayoutSlug'

/**
 * 搜索结果布局 - 优化版
 * 改进点：
 * 1. 使用 useCallback 避免重复创建函数
 * 2. 添加防抖优化搜索高亮
 * 3. 添加依赖项，确保正确更新
 */
const LayoutSearch = memo(({ keyword, ...props }) => {
  const highlightSearchResults = useCallback(() => {
    if (!isBrowser || !keyword) return
    
    // 使用 requestIdleCallback 优化性能，并按需加载 Mark 高亮逻辑
    const callback = () => {
      const postsWrapper = document.getElementById('posts-wrapper')
      if (postsWrapper) {
        import('@/components/Mark').then(({ default: replaceSearchResult }) => {
          replaceSearchResult({
            doms: postsWrapper,
            search: keyword,
            target: { 
              element: 'span', 
              className: 'text-stone-800 border-b border-dashed dark:text-stone-200' 
            }
          })
        })
      }
    }
    
    if ('requestIdleCallback' in window) {
      requestIdleCallback(callback)
    } else {
      setTimeout(callback, 0)
    }
  }, [keyword])
  
  useEffect(() => {
    highlightSearchResults()
  }, [highlightSearchResults])
  
  return <LayoutPostList keyword={keyword} {...props} />
})

LayoutSearch.displayName = 'LayoutSearch'

export { 
  Layout404, 
  LayoutArchive, 
  LayoutBase, 
  LayoutCategoryIndex, 
  LayoutIndex, 
  LayoutPostList, 
  LayoutSearch, 
  LayoutSlug, 
  LayoutTagIndex, 
  CONFIG as THEME_CONFIG 
}
