#!/usr/bin/env node
/**
 * 清理 Vercel 历史部署。
 *
 * 背景：每次 git push 到 main 都会生成一个 production deployment，
 * Vercel 不会自动删除它们，单个部署的构建产物约 47MB，
 * 一百多次推送就能吃掉几个 GB 的存储配额。
 *
 * 默认只做 dry-run 列出会被删除的部署，加 --yes 才真正执行。
 * 永远保留：最近 N 个部署、以及当前被 alias 指向的部署。
 *
 * 用法：
 *   VERCEL_TOKEN=xxx node scripts/cleanup-vercel-deployments.js
 *   VERCEL_TOKEN=xxx node scripts/cleanup-vercel-deployments.js --keep 15 --yes
 */

const TOKEN = process.env.VERCEL_TOKEN
const PROJECT_ID = process.env.VERCEL_PROJECT_ID || "prj_2Qqm4U1KZpzHAhj6Uh4H8heUBjNW"
const TEAM_ID = process.env.VERCEL_TEAM_ID || "team_Kia7NeICFWFzC3WCHxQ2vSNV"
const API = "https://api.vercel.com"

const args = process.argv.slice(2)
const DRY_RUN = !args.includes("--yes")
const keepIndex = args.indexOf("--keep")
const KEEP = keepIndex >= 0 ? Number(args[keepIndex + 1]) || 20 : 20

// api.vercel.com 在部分网络下直连不通，可用 VERCEL_PROXY 走 curl。
const PROXY = process.env.VERCEL_PROXY || ''
const headers = { Authorization: `Bearer ${TOKEN}` }

const { execFile } = require('child_process')

const curlRequest = (method, path) =>
  new Promise((resolve, reject) => {
    const args = [
      '-s', '-m', '50', '--proxy', PROXY, '-X', method,
      '-H', `Authorization: Bearer ${TOKEN}`,
      '-w', '\n%{http_code}', API + path
    ]
    execFile('curl', args, { maxBuffer: 32 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(new Error(err.message))
      const cut = stdout.lastIndexOf('\n')
      const status = Number(stdout.slice(cut + 1).trim())
      resolve({ status, body: stdout.slice(0, cut) })
    })
  })


async function apiGet(path) {
  if (PROXY) {
    const res = await curlRequest('GET', path)
    if (res.status >= 400) throw new Error(`${path} -> ${res.status} ${res.body.slice(0, 200)}`)
    return JSON.parse(res.body)
  }
  const res = await fetch(`${API}${path}`, { headers })
  if (!res.ok) throw new Error(`${path} -> ${res.status} ${await res.text()}`)
  return res.json()
}

async function apiDelete(path) {
  if (PROXY) {
    const res = await curlRequest('DELETE', path)
    if (res.status >= 400) throw new Error(`${path} -> ${res.status} ${res.body.slice(0, 200)}`)
    return true
  }
  const res = await fetch(`${API}${path}`, { method: 'DELETE', headers })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`${path} -> ${res.status} ${body.slice(0, 200)}`)
  }
  return true
}

async function listDeployments() {
  const out = []
  let until
  for (let page = 0; page < 20; page += 1) {
    const qs = new URLSearchParams({ projectId: PROJECT_ID, teamId: TEAM_ID, limit: "100" })
    if (until) qs.set("until", String(until))
    const data = await apiGet(`/v6/deployments?${qs.toString()}`)
    out.push(...(data.deployments || []))
    if (!data.pagination || !data.pagination.next) break
    until = data.pagination.next
  }
  return out.sort((a, b) => b.created - a.created)
}

async function listAliases() {
  const data = await apiGet(`/v4/aliases?teamId=${TEAM_ID}&limit=100`)
  return new Set((data.aliases || []).map(a => a.deploymentId).filter(Boolean))
}

async function main() {
  if (!TOKEN) {
    console.error("缺少 VERCEL_TOKEN。到 https://vercel.com/account/tokens 建一个，然后：")
    console.error("  $env:VERCEL_TOKEN=\"xxx\"; node scripts/cleanup-vercel-deployments.js --keep 20")
    process.exit(1)
  }

  const deployments = await listDeployments()
  const aliased = await listAliases()
  console.log(`部署总数 ${deployments.length}，保留最近 ${KEEP} 个 + 有别名的部署`)

  const keep = new Set(deployments.slice(0, KEEP).map(d => d.uid))
  const targets = deployments.filter(d => !keep.has(d.uid) && !aliased.has(d.uid))

  if (!targets.length) {
    console.log("没有需要删除的部署")
    return
  }

  let bytes = 0
  for (const d of targets.slice(0, 10)) {
    const when = new Date(d.created).toISOString().slice(0, 10)
    console.log(`  ${when}  ${d.state.padEnd(9)}  ${d.url}`)
  }
  if (targets.length > 10) console.log(`  ...另有 ${targets.length - 10} 个`)

  if (DRY_RUN) {
    console.log(`\n[dry-run] 将删除 ${targets.length} 个部署。加 --yes 执行。`)
    return
  }

  for (const d of targets) {
    try {
      await apiDelete(`/v13/deployments/${d.uid}?teamId=${TEAM_ID}`)
      bytes += Number(d.size || 0)
      process.stdout.write(".")
    } catch (error) {
      console.log(`\n删除 ${d.uid} 失败: ${error.message}`)
    }
  }
  console.log(`\n完成，删除 ${targets.length} 个部署，约 ${(bytes / 1024 / 1024).toFixed(0)} MB`)
}

main().catch(error => {
  console.error(error.message)
  process.exit(1)
})
