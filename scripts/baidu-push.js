#!/usr/bin/env node

/**
 * 百度搜索资源平台 - 普通收录主动推送
 *
 * 为什么需要这个脚本：本仓库的 GitHub Actions 从未运行（四个工作流均为 0 次），
 * 依赖 pushUrl.yml 的每日百度推送实际从未生效，站点一直只靠百度被动发现。
 *
 * 用法：
 *   node scripts/baidu-push.js                       # 推今天有 lastmod 的文章
 *   node scripts/baidu-push.js --all                 # 推 sitemap 全部网址（受百度配额截断）
 *   node scripts/baidu-push.js https://www.123170.xyz/article/x   # 推指定网址
 *   node scripts/baidu-push.js --dry-run             # 只打印
 *
 * Token 获取：百度搜索资源平台 → 普通收录 → 主动推送，复制接口调用地址里的 token。
 * 配置方式：写入 .env.local 的 BAIDU_PUSH_TOKEN，或运行时传 --token=xxx
 */

const fs = require('fs')
const path = require('path')

const PUBLIC_DIR = path.join(process.cwd(), 'public')
const SITE_URL = 'https://www.123170.xyz'
const ENDPOINT = 'http://data.zz.baidu.com/urls'

function readEnvToken() {
  if (process.env.BAIDU_PUSH_TOKEN) return process.env.BAIDU_PUSH_TOKEN.trim()

  const envPath = path.join(process.cwd(), '.env.local')
  if (!fs.existsSync(envPath)) return ''

  const line = fs
    .readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find(row => row.trim().startsWith('BAIDU_PUSH_TOKEN='))

  if (!line) return ''
  const value = line.slice(line.indexOf('=') + 1).trim()
  return value.replace(/^["']|["']$/g, '')
}

function readSitemapEntries() {
  const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml')
  if (!fs.existsSync(sitemapPath)) {
    console.warn('[baidu] 未找到 public/sitemap.xml，请先运行 npm run sitemap:generate')
    return []
  }

  const xml = fs.readFileSync(sitemapPath, 'utf8')
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => ({
    loc: (match[1].match(/<loc>([^<]+)<\/loc>/) || [])[1] || '',
    lastmod: (match[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || ''
  }))
}

function getBeijingToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date())
}

function collectTodaysUrls() {
  const today = getBeijingToday()
  return readSitemapEntries()
    .filter(entry => entry.loc.includes('/article/') && entry.lastmod.startsWith(today))
    .map(entry => entry.loc)
}

function collectAllUrls() {
  return readSitemapEntries().map(entry => entry.loc)
}

async function main() {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const all = args.includes('--all')
  const tokenArg = args.find(arg => arg.startsWith('--token='))
  const token = tokenArg ? tokenArg.slice('--token='.length).trim() : readEnvToken()

  const explicitUrls = args.filter(
    arg => !arg.startsWith('--') || arg.startsWith('http')
  ).filter(arg => arg.startsWith('http'))

  const urls = explicitUrls.length
    ? explicitUrls
    : all
      ? collectAllUrls()
      : collectTodaysUrls()

  if (!urls.length) {
    console.log('[baidu] 没有需要推送的网址，跳过')
    return
  }

  if (!token) {
    console.error('[baidu] 缺少 token。把 BAIDU_PUSH_TOKEN=xxx 写入 .env.local，或使用 --token=xxx')
    console.error('[baidu] token 位置：百度搜索资源平台 → 普通收录 → 主动推送')
    process.exit(1)
  }

  // 百度接口的 site 参数只接受主机名（不带协议）。
  // 传 https://www.xxx 会返回 400 site init fail，传 www.xxx 才正常。
  // 这里从 SITE_URL 里取 host，避免以后改域名时漏改两处。
  const siteHost = new URL(SITE_URL).host
  const endpoint = `${ENDPOINT}?site=${encodeURIComponent(siteHost)}&token=${encodeURIComponent(token)}`

  if (dryRun) {
    console.log('[baidu] dry-run，将推送', urls.length, '条')
    urls.forEach(url => console.log('  ', url))
    return
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: urls.join('\n')
  })

  const text = await response.text()
  let result
  try {
    result = JSON.parse(text)
  } catch {
    console.error(`[baidu] 返回非 JSON（HTTP ${response.status}）：`, text.slice(0, 300))
    process.exit(1)
  }

  if (result.error) {
    console.error(`[baidu] 推送失败 ${response.status}：`, result.message || result.error)
    process.exit(1)
  }

  console.log(
    `[baidu] HTTP ${response.status}，成功 ${result.success || 0} 条，` +
      `今日剩余配额 ${result.remain ?? "未知"}`
  )
  if (result.not_same_site) console.warn('  未推送（站点不符）：', result.not_same_site)
  if (result.not_valid) console.warn('  未推送（格式不合法）：', result.not_valid)
  if (result.not_valid_url) console.warn('  未推送（网址不合法）：', result.not_valid_url)
}

if (require.main === module) {
  main().catch(error => {
    console.error(error)
    process.exit(1)
  })
}
