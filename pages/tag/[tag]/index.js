import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import {
  getStaticFallbackMode,
  limitStaticPaths,
  prioritizeStaticPaths
} from '@/lib/utils/staticPaths'
import { DynamicLayout } from '@/themes/theme'

/**
 * 标签下的文章列表
 * @param {*} props
 * @returns
 */
const Tag = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutPostList' {...props} />
}

export async function getStaticProps({ params: { tag }, locale }) {
  const from = 'tag-props'
  const props = await fetchGlobalAllData({ from, locale })

  // 过滤状态
  props.posts = props.allPages
    ?.filter(page => page.type === 'Post' && page.status === 'Published')
    .filter(post => post && post?.tags && post?.tags.includes(tag))

  // 处理文章页数
  props.postCount = props.posts.length

  // 处理分页
  const POST_LIST_STYLE = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props?.NOTION_CONFIG
  )
  if (POST_LIST_STYLE === 'scroll') {
    // 滚动列表 给前端返回所有数据
  } else if (POST_LIST_STYLE === 'page') {
    props.posts = props.posts?.slice(
      0,
      siteConfig('POSTS_PER_PAGE', 12, props?.NOTION_CONFIG)
    )
  }

  // 没有文章的标签页要返回 404，否则任意 /tag/xxx 都会返回 200 空列表，
  // 形成无限可抓取的软 404，浪费抓取预算。
  // 但 Notion 拉取失败（allPages 为空）时不能误判为 404，否则一次抖动会让全站标签页消失。
  const hasNotionData = Array.isArray(props.allPages) && props.allPages.length > 0
  if (hasNotionData && props.postCount === 0) {
    return { notFound: true, revalidate: 60 }
  }

  props.tag = tag
  delete props.allPages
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

/**
 * 获取所有的标签
 * @returns
 * @param tags
 */
function getTagNames(tags) {
  const tagNames = []
  tags.forEach(tag => {
    tagNames.push(tag.name)
  })
  return tagNames
}

export async function getStaticPaths() {
  const from = 'tag-static-path'
  const { tagOptions } = await fetchGlobalAllData({ from })
  const tagNames = getTagNames(tagOptions)
  const paths = Object.keys(tagNames).map(index => ({
    params: { tag: tagNames[index] }
  }))

  return {
    paths: limitStaticPaths(
      prioritizeStaticPaths(paths, 'tag', ['海关数据', '外贸', '图灵搜', '顶易云']),
      'NEXT_PREBUILD_TAG_PATH_LIMIT',
      500
    ),
    fallback: getStaticFallbackMode()
  }
}

export default Tag
