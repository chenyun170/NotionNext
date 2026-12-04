import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'
import { checkStrIsNotionId, getLastPartOfUrl } from '@/lib/utils'
import { idToUuid } from 'notion-utils'
import BLOG from './blog.config'
import { DUPLICATE_TAG_CATEGORY_NAMES } from './lib/utils/taxonomy'

/**
 * ✅ 明确放行的静态/公共文件（避免被 i18n / rewrite / auth 误处理）
 */
function isPublicFile(pathname: string) {
  return (
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/sitemap-core.xml' ||
    pathname === '/sitemap-index.xml' ||
    pathname === '/sitemap.txt' ||
    pathname === '/llms.txt' ||
    pathname === '/google-submit-urls.txt' ||
    pathname === '/redirect.json' ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/_next/')
  )
}

// 裸域统一 308 到 www，避免两个主机名被当成两份内容
const CANONICAL_HOST = 'www.123170.xyz'
const APEX_HOST = '123170.xyz'

function getHostRedirect(req: NextRequest) {
  const rawHost = req.headers.get('host') || ''
  const host = rawHost.replace(/:\d+$/, '').toLowerCase()
  if (host !== APEX_HOST) {
    return null
  }

  const url = req.nextUrl.clone()
  url.protocol = 'https:'
  url.host = CANONICAL_HOST
  url.port = ''
  return NextResponse.redirect(url, 308)
}

function getCustomsSkillSearchRedirect(req: NextRequest) {
  const pathname = req.nextUrl.pathname

  if (!pathname.toLowerCase().startsWith('/search/')) {
    return null
  }

  const rawKeyword = pathname.slice('/search/'.length).split('/')[0] || ''
  let keyword = rawKeyword

  try {
    keyword = decodeURIComponent(rawKeyword)
  } catch {
    keyword = rawKeyword
  }

  const normalizedKeyword = keyword.toLowerCase().replace(/\s+/g, '')

  if (!/oraskl|skll/.test(normalizedKeyword)) {
    return null
  }

  const redirectToUrl = req.nextUrl.clone()
  redirectToUrl.pathname = '/customs-data-skill.html'
  redirectToUrl.search = ''
  return NextResponse.redirect(redirectToUrl, 308)
}

function getTaxonomyRedirect(req: NextRequest) {
  const pathname = req.nextUrl.pathname.replace(/\/+$/, '')

  if (!pathname.startsWith('/tag/')) {
    return null
  }

  const rest = pathname.slice('/tag/'.length)
  const pagedMatch = rest.match(/^([^/]+)\/page\/(\d+)$/)
  const rawTag = pagedMatch?.[1] ?? rest
  const pageNum = pagedMatch?.[2] ? Number.parseInt(pagedMatch[2], 10) : null

  if (!rawTag || (!pagedMatch && rawTag.includes('/'))) {
    return null
  }

  let tag = rawTag

  try {
    tag = decodeURIComponent(rawTag)
  } catch {
    tag = rawTag
  }

  if (!DUPLICATE_TAG_CATEGORY_NAMES.has(tag)) {
    return null
  }

  const redirectToUrl = req.nextUrl.clone()
  const encodedTag = encodeURIComponent(tag)
  redirectToUrl.pathname =
    pageNum && pageNum > 1
      ? `/category/${encodedTag}/page/${pageNum}`
      : `/category/${encodedTag}`
  redirectToUrl.search = ''
  return NextResponse.redirect(redirectToUrl, 301)
}

// /page/1、/category/X/page/1 与第 1 页重复，统一跳到不带页码的地址
function getFirstPageRedirect(req: NextRequest) {
  const pathname = req.nextUrl.pathname.replace(/\/+$/, '')

  if (pathname === '/page/1') {
    const redirectToUrl = req.nextUrl.clone()
    redirectToUrl.pathname = '/'
    redirectToUrl.search = ''
    return NextResponse.redirect(redirectToUrl, 301)
  }

  const match = pathname.match(/^\/(category|tag)\/([^/]+)\/page\/1$/)
  if (!match) {
    return null
  }

  const redirectToUrl = req.nextUrl.clone()
  redirectToUrl.pathname = `/${match[1]}/${match[2]}`
  redirectToUrl.search = ''
  return NextResponse.redirect(redirectToUrl, 301)
}

/**
 * Clerk 身份验证中间件
 */
export const config = {
  // ✅ 只对“页面路由”生效，排除 robots/sitemap 等公共文件
  matcher: [
    '/((?!robots\\.txt|sitemap\\.xml|sitemap-core\\.xml|sitemap-index\\.xml|sitemap\\.txt|llms\\.txt|google-submit-urls\\.txt|redirect\\.json|favicon\\.ico|_next/).*)'
  ]
}

// 限制登录访问的路由
const isTenantRoute = createRouteMatcher([
  '/user/organization-selector(.*)',
  '/user/orgid/(.*)',
  '/dashboard',
  '/dashboard/(.*)'
])

// 限制权限访问的路由
const isTenantAdminRoute = createRouteMatcher([
  '/admin/(.*)/memberships',
  '/admin/(.*)/domain'
])
const tenantAdminRole = (process.env.CLERK_ADMIN_ROLE || 'org:admin') as `org:${string}`

async function getUuidRedirect(req: NextRequest) {
  if (!BLOG['UUID_REDIRECT']) {
    return null
  }

  let redirectJson: Record<string, string> = {}
  try {
    const response = await fetch(`${req.nextUrl.origin}/redirect.json`)
    if (response.ok) {
      redirectJson = (await response.json()) as Record<string, string>
    }
  } catch (err) {
    console.error('Error fetching static file:', err)
  }

  let lastPart = getLastPartOfUrl(req.nextUrl.pathname) as string
  if (checkStrIsNotionId(lastPart)) {
    lastPart = idToUuid(lastPart)
  }
  if (lastPart && redirectJson[lastPart]) {
    const redirectToUrl = req.nextUrl.clone()
    redirectToUrl.pathname = '/' + redirectJson[lastPart]
    return NextResponse.redirect(redirectToUrl, 308)
  }

  return null
}

async function runPreAuthMiddleware(req: NextRequest) {
  const hostRedirect = getHostRedirect(req)
  if (hostRedirect) return hostRedirect

  // ✅ 再保险：公共文件直接放行
  if (isPublicFile(req.nextUrl.pathname)) return NextResponse.next()

  const customsSkillRedirect = getCustomsSkillSearchRedirect(req)
  if (customsSkillRedirect) return customsSkillRedirect

  const taxonomyRedirect = getTaxonomyRedirect(req)
  if (taxonomyRedirect) return taxonomyRedirect

  const firstPageRedirect = getFirstPageRedirect(req)
  if (firstPageRedirect) return firstPageRedirect

  return getUuidRedirect(req)
}

/**
 * 没有配置权限相关功能的返回
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
const noAuthMiddleware = async (req: NextRequest, ev: any) => {
  const preAuthResponse = await runPreAuthMiddleware(req)
  if (preAuthResponse) return preAuthResponse

  return NextResponse.next()
}

/**
 * 鉴权中间件
 */
const authMiddleware = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  ? clerkMiddleware(async (auth, req) => {
      const preAuthResponse = await runPreAuthMiddleware(req)
      if (preAuthResponse) return preAuthResponse

      const { userId, has } = await auth()

      // 处理 /dashboard 路由的登录保护
      if (isTenantRoute(req) && !userId) {
        const url = new URL('/sign-in', req.url)
        url.searchParams.set('redirectTo', req.url)
        return NextResponse.redirect(url)
      }

      if (isTenantAdminRoute(req)) {
        if (!userId) {
          const url = new URL('/sign-in', req.url)
          url.searchParams.set('redirectTo', req.url)
          return NextResponse.redirect(url)
        }

        if (!has({ role: tenantAdminRole })) {
          return new NextResponse('Not Found', { status: 404 })
        }
      }

      return NextResponse.next()
    })
  : noAuthMiddleware

export default authMiddleware
