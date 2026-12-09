import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { compressImage, mapImgUrl } from '@/lib/db/notion/mapImage'
import { toProxiedImageUrl, withNotionWidth } from '@/lib/utils/imageProxy'
import { isBrowser, loadExternalResource } from '@/lib/utils'
import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef } from 'react'
import { NotionRenderer } from 'react-notion-x'
import NotionLink from './NotionLink'

/**
 * 整个站点的核心组件
 * 将Notion数据渲染成网页
 * @param {*} param0
 * @returns
 */
const NotionPage = ({ post, className }) => {
  const { isDarkMode } = useGlobal()
  // 是否关闭数据库和画册的点击跳转
  const POST_DISABLE_GALLERY_CLICK = siteConfig('POST_DISABLE_GALLERY_CLICK')
  const POST_DISABLE_DATABASE_CLICK = siteConfig('POST_DISABLE_DATABASE_CLICK')
  const SPOILER_TEXT_TAG = siteConfig('SPOILER_TEXT_TAG')

  // 老文章在 Notion 里用「标题 2 / 标题 3」当小标题，react-notion-x 会把它们
  // 渲染成 h3 / h4，导致正文只有 h1、缺少 h2。这里把整页没有任何 h2（header）
  // 的文章整体上提一级：sub_header → h2，sub_sub_header → h3。
  // 只改渲染用的副本，不改 Notion 原始数据。
  const blockMap = useMemo(() => normalizeHeadingLevels(post?.blockMap), [post?.blockMap])
  const hasCodeBlocks = useMemo(
    () =>
      Object.values(blockMap?.block || {}).some(
        block => block?.value?.type === 'code'
      ),
    [blockMap]
  )
  const zoomRef = useRef(null)
  const IMAGE_ZOOM_IN_WIDTH = siteConfig('IMAGE_ZOOM_IN_WIDTH', 1200)
  // 页面首次打开时执行的勾子
  useEffect(() => {
    // 检测当前的url并自动滚动到对应目标
    autoScrollToHash()
  }, [])

  // 页面文章发生变化时会执行的勾子
  useEffect(() => {
    // 页内数据库点击禁止跳转，只能查看
    if (POST_DISABLE_DATABASE_CLICK) {
      processDisableDatabaseUrl()
    }

    let isUnmounted = false

    const setupGalleryZoom = async () => {
      if (!POST_DISABLE_GALLERY_CLICK) {
        return
      }

      const mediumZoom = (await import('@fisch0920/medium-zoom')).default
      if (isUnmounted) {
        return
      }

      const zoom = mediumZoom({
        background: 'rgba(0, 0, 0, 0.2)',
        margin: getMediumZoomMargin()
      })
      zoomRef.current = zoom.clone()
      processGalleryImg(zoomRef.current)
    }

    setupGalleryZoom().catch(error => {
      console.warn('[NotionPage] medium zoom load failed:', error)
    })

    /**
     * 放大查看图片时替换成高清图像
     */
    const observer = new MutationObserver((mutationsList, observer) => {
      mutationsList.forEach(mutation => {
        if (
          mutation.type === 'attributes' &&
          mutation.attributeName === 'class'
        ) {
          if (mutation.target.classList.contains('medium-zoom-image--opened')) {
            // 等待动画完成后替换为更高清的图像
            setTimeout(() => {
              // 获取该元素的 src 属性
              const src = mutation?.target?.getAttribute('src')
              //   替换为更高清的图像
              mutation?.target?.setAttribute(
                'src',
                compressImage(src, IMAGE_ZOOM_IN_WIDTH)
              )
            }, 800)
          }
        }
      })
    })

    // 监视页面元素和属性变化
    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class']
    })

    return () => {
      isUnmounted = true
      zoomRef.current?.detach?.()
      observer.disconnect()
    }
  }, [
    IMAGE_ZOOM_IN_WIDTH,
    POST_DISABLE_DATABASE_CLICK,
    POST_DISABLE_GALLERY_CLICK,
    post
  ])

  useEffect(() => {
    // Spoiler文本功能
    if (SPOILER_TEXT_TAG) {
      const escapedSpoilerTag = String(SPOILER_TEXT_TAG).replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      )
      Promise.all([
        loadExternalResource('/js/spoilerText.js', 'js'),
        loadExternalResource('/css/spoiler-text.css', 'css')
      ]).then(() => {
        window.textToSpoiler && window.textToSpoiler(escapedSpoilerTag)
      })
    }

    // 查找所有具有 'notion-collection-page-properties' 类的元素,删除notion自带的页面properties
    const timer = setTimeout(() => {
      // 查找所有具有 'notion-collection-page-properties' 类的元素
      const elements = document.querySelectorAll(
        '.notion-collection-page-properties'
      )

      // 遍历这些元素并将其从 DOM 中移除
      elements?.forEach(element => {
        element?.remove()
      })
    }, 1000) // 1000 毫秒 = 1 秒

    // 清理定时器，防止组件卸载时执行
    return () => clearTimeout(timer)
  }, [SPOILER_TEXT_TAG, post])

  // const cleanBlockMap = cleanBlocksWithWarn(post?.blockMap);
  // console.log('NotionPage render with post:', post);

  return (
    <div
      id='notion-article'
      className={`mx-auto overflow-hidden ${className || ''}`}>
      <NotionRenderer
        recordMap={blockMap}
        darkMode={isDarkMode}
        mapPageUrl={mapPageUrl}
        mapImageUrl={(url, block) =>
          toProxiedImageUrl(withNotionWidth(mapImgUrl(url, block), 1080))
        }
        components={{
          Link: NotionLink,
          Code,
          Collection,
          Equation,
          Modal,
          Pdf,
          Tweet
        }}
      />

      <AdEmbed />
      {hasCodeBlocks && <PrismMac />}
    </div>
  )
}


/**
 * 页面的数据库链接禁止跳转，只能查看
 */
/**
 * 当文章正文没有任何 h2（Notion 的 header 块）时，把 heading 2/3 上提一级，
 * 让标题层级从 h1 平滑过渡到 h2 → h3，而不是直接跳到 h3。
 */
const normalizeHeadingLevels = blockMap => {
  const blocks = blockMap?.block
  if (!blocks) {
    return blockMap
  }

  const types = Object.values(blocks).map(block => block?.value?.type)
  // 已经有 h2 的文章不动；完全没有小标题的文章也无需处理。
  if (types.includes('header')) {
    return blockMap
  }
  const hasSubHeader = types.includes('sub_header')
  if (!hasSubHeader && !types.includes('sub_sub_header')) {
    return blockMap
  }

  // 有「标题 2」时整体上提一级；只有「标题 3」时直接提为 h2。
  const nextType = type => {
    if (type === 'sub_header') return 'header'
    if (type === 'sub_sub_header') return hasSubHeader ? 'sub_header' : 'header'
    return type
  }

  const normalizedBlocks = {}
  Object.entries(blocks).forEach(([id, block]) => {
    const type = block?.value?.type
    normalizedBlocks[id] =
      type === 'sub_header' || type === 'sub_sub_header'
        ? { ...block, value: { ...block.value, type: nextType(type) } }
        : block
  })

  return { ...blockMap, block: normalizedBlocks }
}

const processDisableDatabaseUrl = () => {
  if (isBrowser) {
    const links = document.querySelectorAll('.notion-table a')
    for (const e of links) {
      e.removeAttribute('href')
    }
  }
}

/**
 * gallery视图，点击后是放大图片还是跳转到gallery的内部页面
 */
const processGalleryImg = zoom => {
  setTimeout(() => {
    if (isBrowser) {
      const imgList = document?.querySelectorAll(
        '.notion-collection-card-cover img'
      )
      if (imgList && zoom) {
        for (let i = 0; i < imgList.length; i++) {
          zoom.attach(imgList[i])
        }
      }

      const cards = document.getElementsByClassName('notion-collection-card')
      for (const e of cards) {
        e.removeAttribute('href')
      }
    }
  }, 800)
}

/**
 * 根据url参数自动滚动到锚位置
 */
const autoScrollToHash = () => {
  setTimeout(() => {
    // 跳转到指定标题
    const hash = window?.location?.hash
    const needToJumpToTitle = hash && hash.length > 0
    if (needToJumpToTitle) {
      const tocNode = document.getElementById(hash.substring(1))
      if (tocNode && tocNode?.className?.indexOf('notion') > -1) {
        tocNode.scrollIntoView({ block: 'start', behavior: 'smooth' })
      }
    }
  }, 180)
}

/**
 * 将id映射成博文内部链接。
 * @param {*} id
 * @returns
 */
const mapPageUrl = id => {
  // return 'https://www.notion.so/' + id.replace(/-/g, '')
  return '/' + id.replace(/-/g, '')
}

/**
 * 缩放
 * @returns
 */
function getMediumZoomMargin() {
  const width = window.innerWidth

  if (width < 500) {
    return 8
  } else if (width < 800) {
    return 20
  } else if (width < 1280) {
    return 30
  } else if (width < 1600) {
    return 40
  } else if (width < 1920) {
    return 48
  } else {
    return 72
  }
}

// 代码
const Code = dynamic(
  () =>
    import('react-notion-x/build/third-party/code').then(m => {
      return m.Code
    }),
  { ssr: false }
)

// 公式
const Equation = dynamic(
  () =>
    import('@/components/Equation').then(async m => {
      // 化学方程式
      await import('@/lib/plugins/mhchem')
      return m.Equation
    }),
  { ssr: false }
)

// 原版文档
// const Pdf = dynamic(
//   () => import('react-notion-x/build/third-party/pdf').then(m => m.Pdf),
//   {
//     ssr: false
//   }
// )
const Pdf = dynamic(() => import('@/components/Pdf').then(m => m.Pdf), {
  ssr: false
})

// 美化代码 from: https://github.com/txs
const PrismMac = dynamic(() => import('@/components/PrismMac'), {
  ssr: false
})

/**
 * tweet嵌入
 */
const TweetEmbed = dynamic(() => import('react-tweet-embed'), {
  ssr: false
})

/**
 * 文内google广告
 */
const AdEmbed = dynamic(
  () => import('@/components/GoogleAdsense').then(m => m.AdEmbed),
  { ssr: false }
)

const Collection = dynamic(
  () =>
    import('react-notion-x/build/third-party/collection').then(
      m => m.Collection
    ),
  {
    ssr: false
  }
)

const Modal = dynamic(
  () => import('react-notion-x/build/third-party/modal').then(m => m.Modal),
  { ssr: false }
)

const Tweet = ({ id }) => {
  return <TweetEmbed tweetId={id} />
}

export default NotionPage
