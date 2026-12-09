import BLOG from '@/blog.config'
import dynamic from 'next/dynamic'
import useNotification from '@/components/Notification'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData, resolvePostProps } from '@/lib/db/SiteDataApi'
import { useGlobal } from '@/lib/global'
import { getPageTableOfContents } from '@/lib/db/notion/getPageTableOfContents'
import { getPasswordQuery } from '@/lib/utils/password'
import { checkSlugHasNoSlash } from '@/lib/utils/post'
import { getStaticFallbackMode, limitStaticPaths } from '@/lib/utils/staticPaths'
import { DynamicLayout } from '@/themes/theme'
import md5 from 'js-md5'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useState } from 'react'

const OpenWrite = dynamic(() => import('@/components/OpenWrite'), { ssr: false })

/**
 * 根据notion的slug访问页面
 * 只解析一级目录例如 /about
 * @param {*} props
 * @returns
 */
const Slug = props => {
  const { post } = props
  const router = useRouter()
  const global = useGlobal()
  const { locale } = global

  // 文章锁🔐
  const [lock, setLock] = useState(post?.password && post?.password !== '')
  const { showNotification, Notification } = useNotification()

  /**
   * 验证文章密码
   * @param {*} passInput
   */
  const validPassword = useCallback(
    passInput => {
      if (!post) {
        return false
      }
      const encrypt = md5(post?.slug + passInput)
      if (passInput && encrypt === post?.password) {
        setLock(false)
        // 输入密码存入localStorage，下次自动提交
        localStorage.setItem('password_' + router.asPath, passInput)
        showNotification(locale?.COMMON?.ARTICLE_UNLOCK_TIPS) // 设置解锁成功提示显示
        return true
      }
      return false
    },
    [post, router.asPath, showNotification, locale?.COMMON?.ARTICLE_UNLOCK_TIPS]
  )

  // 文章加载
  useEffect(() => {
    // 文章加密
    if (post?.password && post?.password !== '') {
      setLock(true)
    } else {
      setLock(false)
    }

    // 读取上次记录 自动提交密码
    const passInputs = getPasswordQuery(router.asPath)
    if (passInputs.length > 0) {
      for (const passInput of passInputs) {
        if (validPassword(passInput)) {
          break // 密码验证成功，停止尝试
        }
      }
    }
  }, [post, router.asPath, validPassword])

  // 文章解锁后若缺少服务端预计算目录，则补算目录
  useEffect(() => {
    if (lock) {
      return
    }
    if (post?.blockMap?.block && !Array.isArray(post.toc)) {
      post.content = Object.keys(post.blockMap.block).filter(
        key => post.blockMap.block[key]?.value?.parent_id === post.id
      )
      post.toc = getPageTableOfContents(post, post.blockMap)
    }
  }, [post, lock])

  const openWriteBlogId = siteConfig('OPEN_WRITE_BLOG_ID', null, props?.NOTION_CONFIG)
  props = { ...props, lock, validPassword }
  const theme =
    props?.NOTION_CONFIG?.THEME ||
    global?.NOTION_CONFIG?.THEME ||
    BLOG.THEME
  return (
    <>
      {/* 文章布局 */}
      <DynamicLayout theme={theme} layoutName='LayoutSlug' {...props} />
      {/* 解锁密码提示框 */}
      {post?.password && post?.password !== '' && !lock && <Notification />}
      {/* 导流工具：仅在配置了 OPEN_WRITE_BLOG_ID 时按需加载 */}
      {openWriteBlogId && <OpenWrite />}
    </>
  )
}

export async function getStaticPaths() {
  if (!BLOG.isProd) {
    return {
      paths: [],
      fallback: getStaticFallbackMode()
    }
  }

  const from = 'slug-paths'
  const { allPages } = await fetchGlobalAllData({ from })
  const paths = allPages
    ?.filter(row => checkSlugHasNoSlash(row))
    .map(row => ({ params: { prefix: row.slug } }))
  return {
    paths: limitStaticPaths(paths, 'NEXT_PREBUILD_TOP_LEVEL_PATH_LIMIT', 500),
    fallback: getStaticFallbackMode()
  }
}

export async function getStaticProps({ params: { prefix }, locale }) {
  const props = await resolvePostProps({
    prefix,
    locale,
  })

  if (!props.post) {
    return { notFound: true }
  }

  return {
    props,
    revalidate: process.env.EXPORT
      ? undefined
      : siteConfig(
        'NEXT_REVALIDATE_SECOND',
        BLOG.NEXT_REVALIDATE_SECOND,
        props.NOTION_CONFIG
      )
  }
}

export default Slug
