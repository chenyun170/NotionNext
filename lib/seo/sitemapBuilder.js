/**
 * sitemap 生成逻辑，构建脚本和线上动态路由共用。
 *
 * 之前 sitemap.xml 是构建期生成的静态文件，每发一篇文章都要
 * git push 才能更新，等于每次发文都多一个 200MB 的部署。
 * 现在改成 /api/sitemap-xml 实时读 Notion，发文章不再触发部署。
 */
const BLOG = require('../../blog.config')
const { CORE_SEO_PAGES, SITE_URL } = require('./geoPages')
const { fetchSitemapEntries } = require('./notionRowsRest')

function normalizeBaseUrl(url) {
  return `${url || SITE_URL}`.replace(/\/+$/, '')
}

function getSiteUrl() {
  return normalizeBaseUrl(BLOG.LINK || SITE_URL)
}

/**
 * 核心静态页 + Notion 文章 + 分类，统一成 sitemap 条目。
 */
async function buildSitemapPages(siteUrl = getSiteUrl()) {
  const entries = await fetchSitemapEntries()

  const dynamicPages = [
    ...entries.posts.map(post => ({ slug: post.path, lastmod: post.lastmod })),
    ...entries.categories.map(category => ({
      slug: `category/${category.name}`,
      lastmod: category.lastmod,
      changefreq: 'weekly'
    }))
  ]

  // 首页内容随最新文章变化，lastmod 取全站最新文章日期；
  // 静态页用页面自己标注的 updatedAt，不批量写同一个日期。
  const latestDynamicLastmod = dynamicPages.reduce(
    (latest, page) => (page.lastmod && page.lastmod > latest ? page.lastmod : latest),
    ''
  )

  const corePages = CORE_SEO_PAGES.map(page =>
    page.slug === '' && latestDynamicLastmod
      ? { ...page, lastmod: latestDynamicLastmod }
      : page
  )

  return {
    pages: [...corePages, ...dynamicPages],
    articleCount: entries.posts.length,
    lastmod: latestDynamicLastmod
  }
}

function buildUrlset(pages, siteUrl = getSiteUrl()) {
  const urls = getUniquePages(pages).map(page => {
    const loc = page.slug ? `${siteUrl}/${encodePath(page.slug)}` : siteUrl
    return [
      '<url>',
      `<loc>${escapeXml(loc)}</loc>`,
      page.lastmod || page.updatedAt
        ? `<lastmod>${page.lastmod || page.updatedAt}</lastmod>`
        : null,
      '</url>'
    ].filter(Boolean).join('')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>'
  ].join('\n')
}

function encodePath(slug) {
  return `${slug || ''}`
    .split('/')
    .map(segment => encodeURIComponent(segment))
    .join('/')
}

function getUniquePages(pages) {
  const unique = new Map()
  pages.forEach(page => {
    const slug = `${page.slug || ''}`.replace(/^\/+/, '')
    if (!unique.has(slug)) {
      unique.set(slug, { ...page, slug })
    }
  })
  return Array.from(unique.values())
}

function escapeXml(value) {
  return `${value || ''}`
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// 同一个函数实例内缓存，避免平台在缓存窗口内反复打到 Notion。
let memo = { xml: '', at: 0, articleCount: 0 }
const MEMO_TTL_MS = 10 * 60 * 1000

async function buildSitemapXml() {
  const now = Date.now()
  if (memo.xml && now - memo.at < MEMO_TTL_MS) {
    return memo
  }

  const siteUrl = getSiteUrl()
  const { pages, articleCount } = await buildSitemapPages(siteUrl)

  // 抓到 0 篇文章多半是 Notion 抖动，此时宁可继续用上一版，
  // 也不要让线上 sitemap 变成只有静态页的空壳。
  if (articleCount === 0 && memo.xml) {
    return memo
  }

  const xml = buildUrlset(pages, siteUrl)
  memo = { xml, at: now, articleCount }
  return memo
}

module.exports = {
  buildSitemapXml,
  buildSitemapPages,
  buildUrlset,
  encodePath,
  escapeXml,
  getUniquePages,
  getSiteUrl,
  normalizeBaseUrl
}
