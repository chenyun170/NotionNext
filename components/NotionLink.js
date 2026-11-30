import { memo } from 'react'

// 带推荐码的推广落地域名。命中后按 Google 对推广链接的要求标注 rel=sponsored。
const AFFILIATE_HOSTS = [
  'smartsousou.com',
  'smtso.com',
  'topeasysoft.com',
  'oraskl.com'
]

const isAffiliateUrl = href => {
  if (typeof href !== 'string') return false
  try {
    const { hostname } = new URL(href)
    return AFFILIATE_HOSTS.some(
      host => hostname === host || hostname.endsWith(`.${host}`)
    )
  } catch {
    return false
  }
}

/**
 * 替换 react-notion-x 默认的 a 标签：
 * 1. 推广链接补 rel="sponsored"
 * 2. 页内锚点不再强制 target=_blank
 */
const NotionLink = ({ href, rel, target, children, ...props }) => {
  if (typeof href === 'string' && href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }

  return (
    <a
      {...props}
      href={href}
      target={target || '_blank'}
      rel={
        isAffiliateUrl(href) ? 'sponsored noopener noreferrer' : rel || 'noopener noreferrer'
      }>
      {children}
    </a>
  )
}

export default memo(NotionLink)
