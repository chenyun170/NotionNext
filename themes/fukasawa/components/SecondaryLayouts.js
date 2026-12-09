'use client'

import { memo, useCallback, useMemo, useState } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import BLOG from '@/blog.config'
import SmartLink from '@/components/SmartLink'
import BlogArchiveItem from './BlogPostArchive'
import TagItemMini from './TagItemMini'

export const LayoutArchive = memo(({ archivePosts }) => {
  const archiveEntries = useMemo(
    () => Object.entries(archivePosts || {}),
    [archivePosts]
  )

  if (archiveEntries.length === 0) {
    return (
      <div className='rounded-2xl border border-stone-200/80 bg-white p-10 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900'>
        <div className='mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f0ec] text-[#1c5a4a] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
          <i className='fas fa-box-archive' />
        </div>
        <p className='text-sm font-medium text-stone-600 dark:text-stone-300'>
          暂无归档文章
        </p>
      </div>
    )
  }

  return (
    <div className='mb-10 rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-8 lg:p-10 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
      <div className='mb-8 border-b border-stone-200/80 pb-5 dark:border-stone-800'>
        <span className='inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
          <span className='h-1.5 w-1.5 rounded-full bg-[#1c5a4a] dark:bg-[#6bc4a6]' />
          Content Archive
        </span>
        <h1 className='mt-2 text-2xl font-black text-stone-950 dark:text-stone-50'>
          文章时间线归档
        </h1>
      </div>
      {archiveEntries.map(([title, posts]) => (
        <BlogArchiveItem key={title} posts={posts} archiveTitle={title} />
      ))}
    </div>
  )
})

LayoutArchive.displayName = 'LayoutArchive'

const SnapshotItem = ({ label, value }) => (
  <div className='flex items-start justify-between gap-4 border-b border-dashed border-stone-200 pb-2 last:border-b-0 dark:border-stone-800'>
    <span className='text-stone-400'>{label}</span>
    <span className='text-right font-semibold text-stone-700 dark:text-stone-200'>
      {value}
    </span>
  </div>
)

export const Layout404 = memo(props => {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')
  const {
    siteInfo,
    latestPosts = [],
    categoryOptions = [],
    tagOptions = []
  } = props
  const recommendedPosts = latestPosts?.slice(0, 4) || []
  const categories =
    categoryOptions?.filter(item => item?.name)?.slice(0, 6) || []
  const tags = tagOptions?.filter(item => item?.name)?.slice(0, 10) || []

  const handleBackHome = useCallback(() => {
    router.push('/')
  }, [router])

  const handleSearch = useCallback(
    event => {
      event.preventDefault()
      const value = keyword.trim()
      if (value) {
        router.push(`/search/${encodeURIComponent(value)}`)
      }
    },
    [keyword, router]
  )

  return (
    <>
      <Head>
        <title>{`${siteInfo?.title || BLOG.TITLE || '外贸获客情报局'} | 页面找不到啦`}</title>
      </Head>
      <div className='min-h-screen bg-[#f7f5f1] px-4 py-10 text-stone-900 dark:bg-[#131210] dark:text-stone-100 sm:px-6 lg:px-8'>
        <main className='mx-auto max-w-6xl'>
          <section className='overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900'>
            <div className='grid gap-0 lg:grid-cols-[minmax(0,1fr)_320px]'>
              <div className='p-6 sm:p-8 lg:p-10'>
                <div className='mb-4 flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                  <span className='h-2 w-2 rounded-full bg-[#1c5a4a] dark:bg-[#6bc4a6]' />
                  <span>Content Recovery</span>
                </div>
                <div className='text-7xl font-black leading-none text-stone-200 dark:text-stone-800 sm:text-8xl'>
                  404
                </div>
                <h1 className='mt-5 text-2xl font-black leading-tight text-stone-950 dark:text-stone-50 sm:text-3xl'>
                  这个链接暂时没有找到
                </h1>
                <p className='mt-3 max-w-2xl text-sm leading-7 text-stone-600 dark:text-stone-300'>
                  可能是文章地址已更新、Notion 页面还未同步，或者链接输入有误。可以搜索关键词，或从热门文章和分类继续浏览。
                </p>

                <form
                  onSubmit={handleSearch}
                  className='mt-6 flex max-w-2xl flex-col gap-2.5 sm:flex-row'
                >
                  <label className='sr-only' htmlFor='not-found-search'>
                    搜索站内文章
                  </label>
                  <input
                    id='not-found-search'
                    value={keyword}
                    onChange={event => setKeyword(event.target.value)}
                    placeholder='搜索海关数据、WhatsApp、AI 外贸工具...'
                    className='h-11 min-w-0 flex-1 rounded-xl border border-stone-200 bg-[#faf9f6] px-4 text-sm text-stone-900 outline-none transition focus:border-[#1c5a4a] focus:bg-white dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-[#6bc4a6]'
                  />
                  <button
                    type='submit'
                    className='h-11 rounded-xl bg-[#1c5a4a] px-5 text-sm font-bold text-white transition hover:bg-[#154639] dark:bg-[#1c5a4a] dark:hover:bg-[#236f5b]'
                  >
                    搜索文章
                  </button>
                </form>

                <div className='mt-5 flex flex-wrap gap-2.5'>
                  <button
                    onClick={handleBackHome}
                    className='inline-flex h-10 items-center rounded-xl border border-stone-200 bg-[#faf9f6] px-4 text-sm font-semibold text-stone-700 transition hover:border-[#1c5a4a]/40 hover:text-[#1c5a4a] dark:border-stone-800 dark:bg-stone-950 dark:text-stone-200 dark:hover:border-[#6bc4a6]/50 dark:hover:text-[#6bc4a6]'
                  >
                    <i className='fas fa-home mr-2 text-xs' />
                    返回首页
                  </button>
                  <SmartLink
                    href='/archive'
                    className='inline-flex h-10 items-center rounded-xl border border-stone-200 bg-[#faf9f6] px-4 text-sm font-semibold text-stone-700 transition hover:border-[#1c5a4a]/40 hover:text-[#1c5a4a] dark:border-stone-800 dark:bg-stone-950 dark:text-stone-200 dark:hover:border-[#6bc4a6]/50 dark:hover:text-[#6bc4a6]'
                  >
                    <i className='fas fa-clock-rotate-left mr-2 text-xs' />
                    查看归档
                  </SmartLink>
                </div>
              </div>

              <aside className='border-t border-stone-200/80 bg-[#faf9f6] p-6 dark:border-stone-800 dark:bg-stone-950/60 lg:border-l lg:border-t-0'>
                <div className='text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                  Site Snapshot
                </div>
                <div className='mt-4 space-y-3 text-sm text-stone-600 dark:text-stone-300'>
                  <SnapshotItem
                    label='站点'
                    value={siteInfo?.title || '外贸获客情报局'}
                  />
                  <SnapshotItem
                    label='分类'
                    value={`${categoryOptions?.length || 0} 个主题`}
                  />
                  <SnapshotItem
                    label='标签'
                    value={`${tagOptions?.length || 0} 个标签`}
                  />
                </div>
              </aside>
            </div>
          </section>

          <section className='mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]'>
            <div className='rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
              <div className='mb-4'>
                <div className='mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                  <i className='fas fa-fire-alt' />
                  <span>Trending Now</span>
                </div>
                <h2 className='text-xl font-black text-stone-950 dark:text-stone-50'>
                  也许你想找这些文章
                </h2>
              </div>

              {recommendedPosts.length > 0 ? (
                <div className='grid gap-3 sm:grid-cols-2'>
                  {recommendedPosts.map((post, index) => (
                    <SmartLink
                      key={post.id || post.slug}
                      href={post.href || `/${post.slug}`}
                      className='group rounded-xl border border-stone-200/80 bg-[#faf9f6] p-4 transition-all hover:border-[#1c5a4a]/40 hover:bg-white hover:shadow-sm dark:border-stone-800 dark:bg-stone-950/60 dark:hover:border-[#6bc4a6]/40 dark:hover:bg-[#1c1a17]'
                    >
                      <div className='mb-3 flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400'>
                        <span className='flex h-6 w-6 items-center justify-center rounded-lg bg-[#e8f0ec] font-bold text-[#1c5a4a] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
                          {index + 1}
                        </span>
                        {post.category && (
                          <span className='font-medium'>{post.category}</span>
                        )}
                      </div>
                      <h3 className='line-clamp-2 text-sm font-bold leading-6 text-stone-900 group-hover:text-[#1c5a4a] dark:text-stone-100 dark:group-hover:text-[#6bc4a6]'>
                        {post.title}
                      </h3>
                      {post.summary && (
                        <p className='mt-2 line-clamp-2 text-xs leading-5 text-stone-500 dark:text-stone-400'>
                          {post.summary}
                        </p>
                      )}
                    </SmartLink>
                  ))}
                </div>
              ) : (
                <p className='text-sm text-stone-500 dark:text-stone-400'>
                  暂时没有可推荐文章，可以先返回首页查看最新内容。
                </p>
              )}
            </div>

            <div className='space-y-6'>
              {categories.length > 0 && (
                <section className='rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
                  <div className='mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                    <i className='fas fa-folder-open' />
                    <span>Categories</span>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {categories.map(category => (
                      <SmartLink
                        key={category.name}
                        href={`/category/${encodeURIComponent(category.name)}`}
                        className='rounded-xl border border-stone-200/80 bg-[#faf9f6] px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-[#1c5a4a]/40 hover:bg-[#f4f8f6] hover:text-[#1c5a4a] dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-300 dark:hover:border-[#6bc4a6]/40 dark:hover:text-[#6bc4a6]'
                      >
                        {category.name}
                        {category.count ? ` · ${category.count}` : ''}
                      </SmartLink>
                    ))}
                  </div>
                </section>
              )}

              {tags.length > 0 && (
                <section className='rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
                  <div className='mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
                    <i className='fas fa-tags' />
                    <span>Hot Tags</span>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {tags.map(tag => (
                      <TagItemMini key={tag.name} tag={tag} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          </section>
        </main>
      </div>
    </>
  )
})

Layout404.displayName = 'Layout404'

export const LayoutCategoryIndex = memo(({ locale, categoryOptions }) => {
  if (!categoryOptions || categoryOptions.length === 0) {
    return (
      <div className='rounded-2xl border border-stone-200/80 bg-white p-10 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900'>
        <p className='text-sm text-stone-500 dark:text-stone-400'>暂无分类</p>
      </div>
    )
  }

  return (
    <div className='rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
      <div className='mb-6 border-b border-stone-200/80 pb-5 dark:border-stone-800'>
        <span className='inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
          <span className='h-1.5 w-1.5 rounded-full bg-[#1c5a4a] dark:bg-[#6bc4a6]' />
          Topics Directory
        </span>
        <h1 className='mt-2 flex items-center gap-3 text-2xl font-black text-stone-950 dark:text-stone-50'>
          <span>{locale?.COMMON?.CATEGORY || '专题分类'}</span>
          <span className='rounded-full bg-[#e8f0ec] px-2.5 py-0.5 text-xs font-semibold text-[#1c5a4a] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
            {categoryOptions.length} 个主题
          </span>
        </h1>
      </div>
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        {categoryOptions.map(c => (
          <SmartLink
            key={c.name}
            href={`/category/${encodeURIComponent(c.name)}`}
            className='group flex items-center justify-between rounded-xl border border-stone-200/80 bg-[#faf9f6] px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-[#1c5a4a]/40 hover:bg-white hover:shadow-sm dark:border-stone-800 dark:bg-stone-950/60 dark:hover:border-[#6bc4a6]/40 dark:hover:bg-[#1c1a17]'
          >
            <span className='flex items-center gap-3 text-sm font-bold text-stone-800 group-hover:text-[#1c5a4a] dark:text-stone-100 dark:group-hover:text-[#6bc4a6]'>
              <span className='flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f0ec] text-[#1c5a4a] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
                <i className='fas fa-folder text-xs' />
              </span>
              {c.name}
            </span>
            <span className='rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-stone-500 border border-stone-200/70 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400'>
              {c.count}
            </span>
          </SmartLink>
        ))}
      </div>
    </div>
  )
})

LayoutCategoryIndex.displayName = 'LayoutCategoryIndex'

export const LayoutTagIndex = memo(({ locale, tagOptions }) => {
  if (!tagOptions || tagOptions.length === 0) {
    return (
      <div className='rounded-2xl border border-stone-200/80 bg-white p-10 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900'>
        <p className='text-sm text-stone-500 dark:text-stone-400'>暂无标签</p>
      </div>
    )
  }

  return (
    <div className='rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-stone-800 dark:bg-stone-900'>
      <div className='mb-6 border-b border-stone-200/80 pb-5 dark:border-stone-800'>
        <span className='inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1c5a4a] dark:text-[#6bc4a6]'>
          <span className='h-1.5 w-1.5 rounded-full bg-[#1c5a4a] dark:bg-[#6bc4a6]' />
          Tags Index
        </span>
        <h1 className='mt-2 flex items-center gap-3 text-2xl font-black text-stone-950 dark:text-stone-50'>
          <span>{locale?.COMMON?.TAGS || '标签索引'}</span>
          <span className='rounded-full bg-[#e8f0ec] px-2.5 py-0.5 text-xs font-semibold text-[#1c5a4a] dark:bg-[#1c5a4a]/25 dark:text-[#6bc4a6]'>
            {tagOptions.length} 个标签
          </span>
        </h1>
      </div>
      <div className='flex flex-wrap gap-2.5'>
        {tagOptions.map(t => (
          <TagItemMini key={t.name} tag={t} />
        ))}
      </div>
    </div>
  )
})

LayoutTagIndex.displayName = 'LayoutTagIndex'
