// 按需重新生成静态页面，避免文章更新后长期停留在旧的 ISR 缓存里
export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).json({ status: 'error', message: 'Method not allowed' })
  }

  const configuredToken = process.env.REVALIDATE_TOKEN || process.env.API_TOKEN
  if (!configuredToken) {
    return res.status(503).json({ status: 'error', message: 'Revalidate token not configured' })
  }

  const authHeader = req.headers.authorization || ''
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice('Bearer '.length) : ''
  const token = req.headers['x-api-token'] || bearer || req.query.token

  if (token !== configuredToken) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized' })
  }

  const rawPath = req.query.path
  const targetPath = Array.isArray(rawPath) ? rawPath[0] : rawPath
  if (!targetPath || typeof targetPath !== 'string' || !targetPath.startsWith('/')) {
    return res.status(400).json({ status: 'error', message: 'Path is required, must start with /' })
  }

  try {
    await res.revalidate(targetPath)
    return res.status(200).json({ status: 'success', revalidated: true, path: targetPath })
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error?.message || 'Revalidate failed' })
  }
}