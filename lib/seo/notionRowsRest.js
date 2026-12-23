/**
 * 纯 fetch 版的 Notion 行读取，供线上 sitemap 路由使用。
 *
 * 为什么单独写一个：notion-client / notion-utils 是纯 ESM 包，
 * 通过 CommonJS require 链引到 pages/api 里会被 webpack 拒绝编译。
 * 这里只用全局 fetch 调官方接口，没有任何第三方依赖。
 */
const BLOG = require('../../blog.config')
const { isNoindexPage } = require('./noindex')

const POST_URL_PREFIX = `${BLOG.POST_URL_PREFIX ?? 'article'}`.replace(/^\/+|\/+$/g, '')

const LOW_VALUE_TERMS = new Set([
  '活动',
  '工具',
  '推荐',
  '开发',
  '顶易软件',
  'facebooks找开客户'
])

function loadToken() {
  if (process.env.NOTION_TOKEN) return process.env.NOTION_TOKEN
  try {
    const fs = require('fs')
    const path = require('path')
    const file = path.join(process.cwd(), '.env.local')
    if (!fs.existsSync(file)) return ''
    const found = fs
      .readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .map(line => line.match(/^\s*NOTION_TOKEN\s*=\s*(.*)$/))
      .find(Boolean)
    return found ? found[1].trim().replace(/^["\x27]|["\x27]$/g, '') : ''
  } catch (error) {
    return ''
  }
}

function toDateString(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10)
}

function plainText(prop) {
  const items = prop && (prop.title || prop.rich_text)
  if (!Array.isArray(items)) return ''
  return items
    .map(item => item.plain_text ?? (item.text && item.text.content) ?? '')
    .join('')
}

function propValue(prop) {
  if (!prop || !prop.type) return ''
  switch (prop.type) {
    case 'title':
    case 'rich_text':
      return plainText(prop)
    case 'date':
      return prop.date ? prop.date.start || '' : ''
    case 'select':
      return prop.select ? prop.select.name : ''
    case 'status':
      return prop.status ? prop.status.name : ''
    case 'multi_select':
      return (prop.multi_select || []).map(option => option.name).join(',')
    case 'formula':
      return prop.formula && prop.formula.string ? prop.formula.string : ''
    default:
      return ''
  }
}

async function fetchRows(token, databaseId) {
  const rows = []
  let cursor

  for (let page = 0; page < 30; page++) {
    const response = await fetch(
      `https://api.notion.com/v1/databases/${databaseId}/query`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ page_size: 100, start_cursor: cursor })
      }
    )

    if (!response.ok) {
      throw new Error(`notion query ${response.status}: ${(await response.text()).slice(0, 160)}`)
    }

    const data = await response.json()
    for (const item of data.results || []) {
      if (!item || item.archived || item.in_trash) continue
      const props = {}
      Object.entries(item.properties || {}).forEach(([key, value]) => {
        props[key] = propValue(value)
      })
      if (!props.slug) continue
      rows.push({
        slug: props.slug,
        title: props.title,
        summary: props.summary,
        type: props.type,
        status: props.status,
        category: props.category,
        tags: props.tags,
        password: props.password,
        publishDate: props.date,
        lastEdited: toDateString(item.last_edited_time || props.date)
      })
    }

    if (!data.has_more) break
    cursor = data.next_cursor
  }

  return rows
}

async function fetchAllRows() {
  const token = loadToken()
  if (!token) throw new Error('missing NOTION_TOKEN')

  const ids = `${BLOG.NOTION_PAGE_ID || ''}`
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  const rows = []
  for (const id of ids) {
    rows.push(...(await fetchRows(token, `${id}`.replace(/-/g, ''))))
  }
  return rows
}

function buildPostPath(slug) {
  if (/^https?:\/\//i.test(slug)) return null
  const normalized = `${slug}`.replace(/^\/+/, '')
  if (POST_URL_PREFIX && !normalized.startsWith(`${POST_URL_PREFIX}/`)) {
    return `${POST_URL_PREFIX}/${normalized}`
  }
  return normalized
}

async function fetchSitemapEntries() {
  const rows = await fetchAllRows()
  const posts = []
  const tagSet = new Set()
  const categorySet = new Set()
  const tagLastMod = new Map()
  const categoryLastMod = new Map()

  const touch = (map, name, value) => {
    if (!name || !value) return
    const current = map.get(name)
    if (!current || value > current) map.set(name, value)
  }

  rows.forEach(row => {
    if (row.status !== 'Published') return
    if (row.password) return

    if (row.type === 'Post') {
      const path = buildPostPath(row.slug)
      if (!path) return
      posts.push({
        path,
        title: row.title,
        summary: row.summary,
        lastmod: row.lastEdited,
        publishDate: row.publishDate,
        category: row.category,
        tags: row.tags
      })
      ;`${row.tags || ''}`
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)
        .forEach(tag => {
          if (LOW_VALUE_TERMS.has(tag)) return
          tagSet.add(tag)
          touch(tagLastMod, tag, row.lastEdited)
        })
      if (row.category) {
        const category = `${row.category}`.trim()
        if (!LOW_VALUE_TERMS.has(category)) {
          categorySet.add(category)
          touch(categoryLastMod, category, row.lastEdited)
        }
      }
      return
    }

    if (row.type === 'Page') {
      const path = `${row.slug}`.replace(/^\/+/, '')
      if (isNoindexPage(path)) return
      if (!path || /^https?:\/\//i.test(path)) return
      posts.push({ path, lastmod: row.lastEdited })
    }
  })

  return {
    posts,
    tags: Array.from(tagSet)
      .filter(tag => !categorySet.has(tag))
      .map(tag => ({ name: tag, lastmod: tagLastMod.get(tag) || null })),
    categories: Array.from(categorySet)
      .filter(Boolean)
      .map(category => ({ name: category, lastmod: categoryLastMod.get(category) || null }))
  }
}

module.exports = { fetchSitemapEntries, loadToken }
