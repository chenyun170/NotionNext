/**
 * 对外可见但不该进搜索索引的页面 slug。
 * 这些页面要么是推广/资源聚合，要么是内部入口，收录后只会稀释权重。
 */
const NOINDEX_PAGE_SLUGS = new Set(['links'])

const isNoindexPage = slug => {
  if (!slug) return false
  return NOINDEX_PAGE_SLUGS.has(String(slug).replace(/^\/+|\/+$/g, '').toLowerCase())
}

module.exports = { NOINDEX_PAGE_SLUGS, isNoindexPage }
