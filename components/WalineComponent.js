import { useEffect, useRef } from 'react'
import { init } from '@waline/client'
import { useRouter } from 'next/router'
import '@waline/client/style'
import { siteConfig } from '@/lib/config'

/**
 * @see https://waline.js.org/guide/get-started.html
 * @param {*} props
 * @returns
 */
const WalineComponent = props => {
  const containerRef = useRef(null)
  const walineRef = useRef(null)
  const lastPathRef = useRef('')
  const router = useRouter()
  const serverURL = siteConfig('COMMENT_WALINE_SERVER_URL')
  const lang = siteConfig('LANG')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    if (!walineRef.current) {
      walineRef.current = init({
        ...props,
        el: container,
        serverURL,
        lang,
        reaction: true,
        dark: 'html.dark',
        emoji: [
          'https://cdn.jsdelivr.net/npm/@waline/emojis@1.2.0/tieba',
          'https://cdn.jsdelivr.net/npm/@waline/emojis@1.2.0/weibo',
          'https://cdn.jsdelivr.net/npm/@waline/emojis@1.2.0/bilibili'
        ]
      })
    }

    const updateWaline = url => {
      if (url !== lastPathRef.current && walineRef.current) {
        lastPathRef.current = url
        walineRef.current.update(props)
      }
    }

    // 跳转评论
    router.events.on('routeChangeComplete', updateWaline)

    let observer = null
    let scrollTimer = null
    const anchor = window.location.hash
    if (anchor && anchor.length > 1) {
      const targetId = anchor.substring(1)
      observer = new MutationObserver(() => {
        const anchorElement = document.getElementById(targetId)
        if (anchorElement && anchorElement.classList.contains('wl-item')) {
          anchorElement.scrollIntoView({ block: 'end', behavior: 'smooth' })
          scrollTimer = setTimeout(() => {
            observer?.disconnect()
          }, 300)
        }
      })
      observer.observe(container, { childList: true, subtree: true })
    }

    return () => {
      if (scrollTimer) clearTimeout(scrollTimer)
      observer?.disconnect()
      router.events.off('routeChangeComplete', updateWaline)
      if (walineRef.current) {
        walineRef.current.destroy()
        walineRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverURL, lang, router.events])

  return <div ref={containerRef} />
}

export default WalineComponent
