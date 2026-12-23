import { buildSitemapXml } from '@/lib/seo/sitemapBuilder'

/**
 * 实时 sitemap。
 *
 * 以前 sitemap.xml 是构建期生成的静态文件，每发一篇文章都要
 * 重新生成并 git push，等于每次发文多一个约 200MB 的部署。
 * 现在改成实时读 Notion，发文章不再触发部署。
 *
 * 缓存：边缘 10 分钟，stale-while-revalidate 1 小时；
 * 函数实例内另有 10 分钟 memo，避免反复打 Notion。
 */
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).end()
  }

  try {
    const { xml } = await buildSitemapXml()

    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600')

    if (req.method === 'HEAD') {
      return res.status(200).end()
    }

    return res.status(200).send(xml)
  } catch (error) {
    // 不要返回空 sitemap：抓取端拿到 200 的空表会把已有页面全部丢弃
    console.error('[sitemap] build failed:', error.message)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(503).send('sitemap temporarily unavailable')
  }
}
