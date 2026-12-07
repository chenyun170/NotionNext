#!/usr/bin/env node

/**
 * 文章内容审计
 *
 * 用途：从线上抓取全部文章页，统计正文字数、小标题数量、日期，
 * 找出「内容偏薄」「整篇没有小标题」「更新时间挤在同一天」的文章。
 *
 * 用法：
 *   node scripts/audit-articles.js            # 生成 docs/content-debt.md
 *   node scripts/audit-articles.js --print    # 只打印，不写文件
 */

const fs = require('fs')
const path = require('path')

const SITE = 'https://www.123170.xyz'
const RSS = path.join(process.cwd(), 'public/rss/feed.xml')
const OUT = path.join(process.cwd(), 'docs/content-debt.md')
const CONCURRENCY = 8

const THIN_LIMIT = 1200
const BATCH_DAY_MIN = 8

function readFeed() {
  if (!fs.existsSync(RSS)) {
    console.error('[audit] 未找到 public/rss/feed.xml，请先运行 npm run rss:generate')
    process.exit(1)
  }
  const xml = fs.readFileSync(RSS, 'utf8')
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map(match => {
      const pick = tag => {
        const found = match[1].match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))
        return found ? found[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''
      }
      return { title: pick('title'), link: pick('link') }
    })
    .filter(item => item.link.includes('/article/'))
}

function parseArticle(html) {
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || ''
  const modified = (html.match(/"dateModified":"([^"]+)"/) || [])[1] || ''
  const published = (html.match(/"datePublished":"([^"]+)"/) || [])[1] || ''

  const start = html.indexOf('notion-viewport')
  let body = ''
  if (start >= 0) {
    const from = html.indexOf('>', start) + 1
    const end = html.indexOf('mt-12 print:hidden', from)
    const fragment = html.slice(from, end < 0 ? html.length : end)
    body = fragment
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
  }

  const headings = (body.match(/<h[23][\s>]/g) || []).length
  const text = body.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ')
  const chars = (text.match(/[\u4e00-\u9fff]/g) || []).length

  return { title, modified: modified.slice(0, 10), published: published.slice(0, 10), headings, chars }
}

async function main() {
  const items = readFeed()
  const results = new Array(items.length)
  let cursor = 0

  async function worker() {
    while (cursor < items.length) {
      const index = cursor++
      const item = items[index]
      try {
        const response = await fetch(item.link, { headers: { 'user-agent': 'Mozilla/5.0' } })
        results[index] = { ...parseArticle(await response.text()), slug: item.link.split('/article/')[1], link: item.link }
      } catch (error) {
        results[index] = { slug: item.link.split('/article/')[1], link: item.link, chars: -1, headings: 0, title: '', modified: '', published: '' }
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  const failed = results.filter(row => row.chars < 0)
  const rows = results.filter(row => row.chars >= 0)
  const noHeading = rows.filter(row => row.headings === 0)
  const thin = rows.filter(row => row.chars < THIN_LIMIT)
  const dateGroups = {}
  rows.forEach(row => {
    if (!row.modified) return
    dateGroups[row.modified] = dateGroups[row.modified] || []
    dateGroups[row.modified].push(row)
  })
  const batches = Object.entries(dateGroups)
    .filter(([, list]) => list.length >= BATCH_DAY_MIN)
    .sort((a, b) => b[1].length - a[1].length)

  const sortedChars = rows.map(row => row.chars).sort((a, b) => a - b)
  const median = sortedChars.length ? sortedChars[Math.floor(sortedChars.length / 2)] : 0

  const line = row => `| ${row.chars} | ${row.headings} | ${row.modified} | ${row.title.replace(/ \| .*$/, '')} | ${row.link.replace(SITE, '')} |`

  const report = [
    '# 文章内容欠账清单',
    '',
    `生成时间：${new Date().toISOString().slice(0, 10)}　抓取成功：${rows.length} / ${items.length}`,
    '',
    '判定口径：正文字数指 Notion 正文里的汉字数，不含目录、推广卡片和页脚；',
    `少于 ${THIN_LIMIT} 字记为偏薄；没有任何二级/三级标题记为无小标题；`,
    `同一天更新超过 ${BATCH_DAY_MIN} 篇记为批量更新。`,
    '',
    '## 概览',
    '',
    `- 正文字数中位数：${median}`,
    `- 少于 ${THIN_LIMIT} 字：${thin.length} 篇`,
    `- 整篇没有小标题：${noHeading.length} 篇`,
    `- 批量更新日期：${batches.length ? batches.map(([day, list]) => `${day}（${list.length} 篇）`).join('、') : '无'}`,
    '',
    `## 少于 ${THIN_LIMIT} 字`,
    '',
    '按字数从少到多。优先补算账、复盘或可直接复制的原文，不要加通用说明段。',
    '',
    '| 字数 | 小标题 | 更新时间 | 标题 | 地址 |',
    '| --- | --- | --- | --- | --- |',
    ...[...thin].sort((a, b) => a.chars - b.chars).map(line),
    '',
    '## 整篇没有小标题',
    '',
    '在 Notion 里把段落改成「标题 1」，渲染后就是 h2。至少拆出 3 节，不要用加粗代替。',
    '',
    '| 字数 | 小标题 | 更新时间 | 标题 | 地址 |',
    '| --- | --- | --- | --- | --- |',
    ...[...noHeading].sort((a, b) => a.chars - b.chars).map(line),
    ''
  ]

  if (batches.length) {
    report.push('## 同一天集中更新', '', '同一天更新本身不是问题，但需要在 Search Console 观察这些页面是否被重新抓取。', '')
    batches.forEach(([day, list]) => {
      report.push(`### ${day}（${list.length} 篇）`, '', '| 字数 | 小标题 | 更新时间 | 标题 | 地址 |', '| --- | --- | --- | --- | --- |')
      list.forEach(row => report.push(line(row)))
      report.push('')
    })
  }

  if (failed.length) {
    report.push('## 抓取失败', '', ...failed.map(row => `- ${row.link}`), '')
  }

  const text = report.join('\n')
  if (process.argv.includes('--print')) {
    console.log(text)
    return
  }

  fs.mkdirSync(path.dirname(OUT), { recursive: true })
  fs.writeFileSync(OUT, text)
  console.log(`[audit] 已写入 ${path.relative(process.cwd(), OUT)}`)
  console.log(`[audit] 偏薄 ${thin.length} 篇，无小标题 ${noHeading.length} 篇，批量更新 ${batches.length} 组`)
}

main().catch(error => {
  console.error('[audit] 失败', error)
  process.exit(1)
})
