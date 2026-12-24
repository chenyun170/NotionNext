const { THEME } = require('./blog.config')
const fs = require('fs')
const path = require('path')
const BLOG = require('./blog.config')
const { extractLangPrefix } = require('./lib/utils/pageId')

// 打包时是否分析代码
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: BLOG.BUNDLE_ANALYZER
})

// 扫描项目 /themes下的目录名
const themes = scanSubdirectories(path.resolve(__dirname, 'themes'))
// 检测用户开启的多语言
const locales = (function () {
  // 根据BLOG_NOTION_PAGE_ID 检查支持多少种语言数据.
  // 支持如下格式配置多个语言的页面id xxx,zh:xxx,en:xxx
  const langs = [BLOG.LANG]
  if (BLOG.NOTION_PAGE_ID.indexOf(',') > 0) {
    const siteIds = BLOG.NOTION_PAGE_ID.split(',')
    for (let index = 0; index < siteIds.length; index++) {
      const siteId = siteIds[index]
      const prefix = extractLangPrefix(siteId)
      // 如果包含前缀 例如 zh , en 等
      if (prefix) {
        if (!langs.includes(prefix)) {
          langs.push(prefix)
        }
      }
    }
  }
  return langs
})()
const enableI18n = !process.env.EXPORT && locales.length > 1
const SAFE_CONTENT_SECURITY_POLICY = [
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "form-action 'self'"
].join('; ')

/**
 * 扫描指定目录下的文件夹名，用于获取所有主题
 * @param {*} directory
 * @returns
 */
function scanSubdirectories(directory) {
  const subdirectories = []

  fs.readdirSync(directory).forEach(file => {
    const fullPath = path.join(directory, file)
    const stats = fs.statSync(fullPath)
    if (stats.isDirectory()) {
      subdirectories.push(file)
    }

    // subdirectories.push(file)
  })

  return subdirectories
}

/**
 * @type {import('next').NextConfig}
 */

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true
  },
  output: process.env.EXPORT
    ? 'export'
    : process.env.NEXT_BUILD_STANDALONE === 'true'
      ? 'standalone'
      : undefined,
  staticPageGenerationTimeout: 120,

  // 性能优化配置
  compress: true,
  poweredByHeader: false,
  generateEtags: true,

  // 构建优化
  modularizeImports: {
    '@heroicons/react/24/outline': {
      transform: '@heroicons/react/24/outline/{{member}}'
    },
    '@heroicons/react/24/solid': {
      transform: '@heroicons/react/24/solid/{{member}}'
    }
  },
  // 多语言站点才启用 Next i18n；单语言站点避免生成 /zh-CN 这类重复入口
  i18n: enableI18n
    ? {
        defaultLocale: BLOG.LANG,
        localeDetection: false,
        // 支持的所有多语言,按需填写即可
        locales: locales
      }
    : undefined,
  images: {
    // 图片压缩和格式优化
    formats: ['image/avif', 'image/webp'],
    // 图片尺寸优化
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // 允许next/image加载的图片 域名
    domains: [
      'gravatar.com',
      'www.notion.so',
      'avatars.githubusercontent.com',
      'images.unsplash.com',
      'source.unsplash.com',
      'p1.qhimg.com',
      'webmention.io',
      'ko-fi.com',
      'cloudflare-imgbed-aa9.pages.dev'
    ],
    remotePatterns: [
      { protocol: 'https', hostname: 'www.notion.so' },
      { protocol: 'https', hostname: 'notion.so' },
      { protocol: 'https', hostname: 'prod-files-secure.s3.us-west-2.amazonaws.com' },
      { protocol: 'https', hostname: 'gravatar.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ],
    // 图片加载器优化
    loader: 'default',
    // 图片缓存优化
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7天
    // 禁止通过 Next Image 优化代理 SVG，降低脚本型 SVG 风险
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;"
  },

  // 默认将feed重定向至 /public/rss/feed.xml
  redirects: process.env.EXPORT
    ? undefined
    : () => {
        const singleLocaleRedirects = locales.length <= 1
          ? [
              {
                source: `/${BLOG.LANG}`,
                destination: '/',
                permanent: true
              },
              {
                source: `/${BLOG.LANG}/:path*`,
                destination: '/:path*',
                permanent: true
              }
            ]
          : []

        return [
          ...singleLocaleRedirects,
          {
            source: '/client-development.html',
            destination: '/foreign-trade-tools.html',
            permanent: true
          },
          {
            source: '/article/jiaoxue',
            destination: '/article/foreign-trade-first-lesson',
            permanent: true
          },
          {
            source: '/article/turingsearch',
            destination: '/article/turingsearch-intro',
            permanent: true
          },
          {
            source: '/article/kehukaifa',
            destination: '/article/client-follow-up-year-strategy',
            permanent: true
          },
          {
            source: '/article/youhui',
            destination: '/tools.html',
            permanent: true
          },
          {
            source: '/article/activity-1001',
            destination: '/article/dingyicloud-customer-development',
            permanent: true
          },
          {
            source: '/article/activity-998',
            destination: '/customs-data.html',
            permanent: true
          },
          {
            source: '/article/example-19',
            destination: '/article/negotiation-price-floor',
            permanent: true
          },
          {
            source: '/article/example-17',
            destination: '/article/foreign-trade-positioning',
            permanent: true
          },
          {
            source: '/article/example-16',
            destination: '/article/soho-registration-and-agents',
            permanent: true
          },
          {
            source: '/article/example-15',
            destination: '/article/quotation-trust',
            permanent: true
          },
          {
            source: '/article/example-14',
            destination: '/article/client-development-tips',
            permanent: true
          },
          {
            source: '/article/example-13',
            destination: '/article/negotiation-practical-tips',
            permanent: true
          },
          {
            source: '/article/example-12',
            destination: '/dingyi.html',
            permanent: true
          },
          {
            source: '/article/example-11',
            destination: '/article/innovative-client-follow-up',
            permanent: true
          },
          {
            source: '/article/example-10',
            destination: '/article/efficient-client-follow-up',
            permanent: true
          },
          {
            source: '/article/example-09',
            destination: '/article/sample-request-handling',
            permanent: true
          },
          {
            source: '/article/example-08',
            destination: '/article/hs-code-smart-home-strategy',
            permanent: true
          },
          {
            source: '/article/example-05',
            destination: '/article/google-map-scraping-tool',
            permanent: true
          },
          {
            source: '/article/example-04',
            destination: '/article/global-procurement-system',
            permanent: true
          },
          {
            source: '/article/example-03',
            destination: '/article/google-search-syntax-guide',
            permanent: true
          },
          {
            source: '/article/example-02',
            destination: '/article/foreign-trade-zero-balance',
            permanent: true
          },
          {
            source: '/article/example-1',
            destination: '/article/client-follow-up-cases',
            permanent: true
          },
          {
            source: '/article/example-2',
            destination: '/article/foreign-trade-zero-balance',
            permanent: true
          },
          {
            source: '/article/example-3',
            destination: '/article/google-search-syntax-guide',
            permanent: true
          },
          {
            source: '/article/example-4',
            destination: '/article/global-procurement-system',
            permanent: true
          },
          {
            source: '/article/example-5',
            destination: '/article/google-map-scraping-tool',
            permanent: true
          },
          {
            source: '/article/example-8',
            destination: '/article/hs-code-smart-home-strategy',
            permanent: true
          },
          {
            source: '/article/example-9',
            destination: '/article/sample-request-handling',
            permanent: true
          },
          {
            source: '/article/example-01',
            destination: '/article/client-follow-up-cases',
            permanent: true
          },
          {
            source: '/article/guangjiaohui',
            destination: '/article/canton-fair-buyer-data',
            permanent: true
          },
          {
            source: '/article/dingyicloud',
            destination: '/article/dingyicloud-customer-development',
            permanent: true
          },
          {
            source: '/article/example-7',
            destination: '/article/customs-data-33',
            permanent: true
          },
          {
            source: '/article/example-07',
            destination: '/article/customs-data-33',
            permanent: true
          },
          {
            source: '/article/example-06',
            destination: '/article/hs-code-smart-home-strategy',
            permanent: true
          },
          {
            source: '/article/example-6',
            destination: '/article/hs-code-smart-home-strategy',
            permanent: true
          },
          {
            source: '/article/example-00',
            destination: '/article/client-follow-up-cases',
            permanent: true
          },
          {
            source: '/article/example-0',
            destination: '/article/client-follow-up-cases',
            permanent: true
          },
          {
            source: '/article/example-20',
            destination: '/archive',
            permanent: true
          },
          {
            source: '/article/dingyi-customs-data-crowdfunding',
            destination: '/article/customs-data-33',
            permanent: true
          },
          {
            source: '/article/example-18',
            destination: '/article/improve-client-retention-ability',
            permanent: true
          },
          {
            source: '/article/keng',
            destination: '/article/waimao-10-hard-skills',
            permanent: true
          },
          {
            source: '/article/huifu',
            destination: '/article/quotation-follow-up-reply-rate',
            permanent: true
          },
          {
            source: '/article/sicang',
            destination: '/article/global-lead-sourcing-map',
            permanent: true
          },
          {
            source: '/article/daquang',
            destination: '/article/global-product-certification-guide',
            permanent: true
          },
          {
            source: '/article/huashu',
            destination: '/article/year-end-urgency-scripts',
            permanent: true
          },
          {
            source: '/article/collection',
            destination: '/article/foreign-trade-payment-practice',
            permanent: true
          },
          {
            source: '/article/a',
            destination: '/article/order-payment-chase-professionally',
            permanent: true
          },
          {
            source: '/article/hgsj',
            destination: '/article/customs-data-usage-guide',
            permanent: true
          },
          {
            source: '/article/ws',
            destination: '/article/whatsapp-account-risk-control',
            permanent: true
          },
          {
            source: '/article/bargain',
            destination: '/article/price-negotiation-tactics',
            permanent: true
          },
          {
            source: '/article/h-300',
            destination: '/article/import-export-data-options',
            permanent: true
          },
          {
            source: '/article/x',
            destination: '/article/delivery-date-negotiation',
            permanent: true
          },
          {
            source: '/article/tls',
            destination: '/article/turingsearch-intro',
            permanent: true
          },
          {
            source: '/article/oes',
            destination: '/article/cold-email-read-but-no-reply',
            permanent: true
          },
          {
            source: '/feed',
            destination: '/rss/feed.xml',
            permanent: true
          },
          {
            source: '/about',
            destination: '/about.html',
            permanent: true
          },
          {
            source: '/oraskl',
            destination: '/oraskl.html',
            permanent: true
          },
          {
            source: '/oragent',
            destination: '/oragent.html',
            permanent: true
          },
          {
            source: '/free-customs-data',
            destination: '/free-customs-data.html',
            permanent: true
          },
          {
            source: '/us-importers',
            destination: '/us-importers.html',
            permanent: true
          },
          {
            source: '/hs-code-lookup',
            destination: '/hs-code-lookup.html',
            permanent: true
          },
          {
            source: '/supplier-analysis',
            destination: '/supplier-analysis.html',
            permanent: true
          },
          {
            source: '/customs-data-leads',
            destination: '/customs-data-leads.html',
            permanent: true
          },
          {
            source: '/customs-data-importers',
            destination: '/customs-data-importers.html',
            permanent: true
          },
          {
            source: '/customs-data-find-buyers',
            destination: '/customs-data-importers.html',
            permanent: true
          },
          {
            source: '/customs-data-buyer-quality-example',
            destination: '/customs-data-buyer-quality-example.html',
            permanent: true
          },
          {
            source: '/hs-code-importer-case-study',
            destination: '/hs-code-importer-case-study.html',
            permanent: true
          },
          {
            source: '/us-fastener-importers-hs7318',
            destination: '/us-fastener-importers-hs7318.html',
            permanent: true
          },
          {
            source: '/us-furniture-importers-hs9403',
            destination: '/us-furniture-importers-hs9403.html',
            permanent: true
          },
          {
            source: '/africa-automotive-battery-importers-hs850710',
            destination: '/africa-automotive-battery-importers-hs850710.html',
            permanent: true
          },
          {
            source: '/germany-wood-furniture-importers-hs940360',
            destination: '/germany-wood-furniture-importers-hs940360.html',
            permanent: true
          },
          {
            source: '/brazil-furniture-importers-hs9403',
            destination: '/brazil-furniture-importers-hs9403.html',
            permanent: true
          },
          {
            source: '/uk-dyed-fabric-importers-hs540772',
            destination: '/uk-dyed-fabric-importers-hs540772.html',
            permanent: true
          },
          {
            source: '/eave-lighting-buyers-9405',
            destination: '/eave-lighting-buyers-9405.html',
            permanent: true
          },
          {
            source: '/turkey-export-mirror-check',
            destination: '/turkey-export-mirror-check.html',
            permanent: true
          },
          {
            source: '/china-diagnostic-reagent-trade-hs3822',
            destination: '/china-diagnostic-reagent-trade-hs3822.html',
            permanent: true
          },
          {
            source: '/commercial-coffee-equipment-buyers',
            destination: '/commercial-coffee-equipment-buyers.html',
            permanent: true
          },
          {
            source: '/us-small-appliance-importers-hs8516',
            destination: '/us-small-appliance-importers-hs8516.html',
            permanent: true
          },
          {
            source: '/us-led-beauty-mask-importers',
            destination: '/us-led-beauty-mask-importers.html',
            permanent: true
          },
          {
            source: '/global-vacuum-flask-importers-hs9617',
            destination: '/global-vacuum-flask-importers-hs9617.html',
            permanent: true
          },
          {
            source: '/netherlands-baseball-gear-importers-hs9506',
            destination: '/netherlands-baseball-gear-importers-hs9506.html',
            permanent: true
          },
          {
            source: '/turingsearch',
            destination: '/turingsearch.html',
            permanent: true
          },
          {
            source: '/turingsearch-foreign-trade-use-cases',
            destination: '/turingsearch-foreign-trade-use-cases.html',
            permanent: true
          },
          {
            source: '/dingyiyun',
            destination: '/dingyiyun.html',
            permanent: true
          },
          {
            source: '/dingyiyun-foreign-trade-workflow',
            destination: '/dingyiyun.html',
            permanent: true
          },
          {
            source: '/dingyi',
            destination: '/dingyi.html',
            permanent: true
          },
          {
            source: '/foreign-trade-tools',
            destination: '/foreign-trade-tools.html',
            permanent: true
          },
          {
            source: '/foreign-trade-lead-tools',
            destination: '/foreign-trade-tools.html',
            permanent: true
          },
          {
            source: '/turingsearch-vs-customs-data',
            destination: '/turingsearch-vs-customs-data.html',
            permanent: true
          },
          {
            source: '/turingsearch-customs-data-lead-validation',
            destination: '/turingsearch-customs-data-lead-validation.html',
            permanent: true
          },
          {
            source: '/dingyiyun-customs-data',
            destination: '/dingyiyun-customs-data.html',
            permanent: true
          },
          {
            source: '/dingyiyun-customs-data-lead-validation',
            destination: '/dingyiyun-customs-data-lead-validation.html',
            permanent: true
          },
          {
            source: '/foreign-trade-keyword-map',
            destination: '/foreign-trade-keyword-map.html',
            permanent: true
          },
          {
            source: '/methodology',
            destination: '/methodology.html',
            permanent: true
          },
          {
            source: '/data-sources-limitations',
            destination: '/data-sources-limitations.html',
            permanent: true
          }
        ]
      },
  // 重写url
  rewrites: process.env.EXPORT
    ? undefined
    : () => {
        // 处理多语言重定向
        const langsRewrites = []
        if (BLOG.NOTION_PAGE_ID.indexOf(',') > 0) {
          const siteIds = BLOG.NOTION_PAGE_ID.split(',')
          const langs = []
          for (let index = 0; index < siteIds.length; index++) {
            const siteId = siteIds[index]
            const prefix = extractLangPrefix(siteId)
            // 如果包含前缀 例如 zh , en 等
            if (prefix) {
              langs.push(prefix)
            }
            if (process.env.NEXT_PUBLIC_DEBUG === 'true') {
              console.log('[Locales]', siteId)
            }
          }

          // 映射多语言
          // 示例： source: '/:locale(zh|en)/:path*' ; :locale() 会将语言放入重写后的 `?locale=` 中。
          langsRewrites.push(
            {
              source: `/:locale(${langs.join('|')})/:path*`,
              destination: '/:path*'
            },
            // 匹配没有路径的情况，例如 [domain]/zh 或 [domain]/en
            {
              source: `/:locale(${langs.join('|')})`,
              destination: '/'
            },
            // 匹配没有路径的情况，例如 [domain]/zh/ 或 [domain]/en/
            {
              source: `/:locale(${langs.join('|')})/`,
              destination: '/'
            }
          )
        }

        return langsRewrites
      },
  headers: process.env.EXPORT
    ? undefined
    : () => {
        return [
          {
            source: '/:path*{/}?',
            headers: [
              // 基础安全头，保持第三方插件兼容，仅启用低风险 CSP
              { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
              { key: 'X-Content-Type-Options', value: 'nosniff' },
              { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
              { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
              { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
              { key: 'Content-Security-Policy', value: SAFE_CONTENT_SECURITY_POLICY }
            ]
          },
          {
            source: '/api/:path*',
            headers: [
              { key: 'Cache-Control', value: 'no-store, max-age=0' }
            ]
          }
        ]
      },
  webpack: (config, { dev, isServer, webpack }) => {
    // 动态主题：添加 resolve.alias 配置，将动态路径映射到实际路径
    config.resolve.alias['@'] = path.resolve(__dirname)

    if (!isServer && process.env.NEXT_PUBLIC_DEBUG === 'true') {
      console.log('[默认主题]', path.resolve(__dirname, 'themes', THEME))
    }
    config.resolve.alias['@theme-components'] = path.resolve(
      __dirname,
      'themes',
      THEME
    )

    // 未开启运行时切换主题时，限制动态主题上下文只收录当前主题，避免把全部 21 套主题编入产物
    const allowThemeSwitch =
      process.env.NEXT_PUBLIC_THEME_SWITCH === 'true' || BLOG.THEME_SWITCH === true
    if (!allowThemeSwitch) {
      const escapedTheme = THEME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      config.plugins.push(
        new webpack.ContextReplacementPlugin(
          /[/\\]themes$/,
          new RegExp(`^\\./${escapedTheme}(/|$)`)
        )
      )
    }

    // 性能优化配置：保留 Next.js 默认分包策略，并将 Notion 核心库与公式/高亮/评论拆分为独立异步分包
    if (
      !dev &&
      !isServer &&
      config.optimization?.splitChunks &&
      typeof config.optimization.splitChunks === 'object'
    ) {
      config.optimization.splitChunks = {
        ...config.optimization.splitChunks,
        cacheGroups: {
          ...config.optimization.splitChunks.cacheGroups,
          notion: {
            test: /[\\/]node_modules[\\/](react-notion-x|react-notion|notion-utils|notion-types|notion-client|js-yaml|react-lite-youtube-embed|medium-zoom)[\\/]/,
            name: 'notion',
            chunks: 'async',
            priority: 30,
            reuseExistingChunk: true
          },
          katex: {
            test: /[\\/]node_modules[\\/]katex[\\/]/,
            name: 'katex',
            chunks: 'async',
            priority: 35,
            reuseExistingChunk: true
          },
          prism: {
            test: /[\\/]node_modules[\\/]prismjs[\\/]/,
            name: 'prism',
            chunks: 'async',
            priority: 35,
            reuseExistingChunk: true
          },
          waline: {
            test: /[\\/]node_modules[\\/]@waline[\\/]/,
            name: 'waline',
            chunks: 'async',
            priority: 35,
            reuseExistingChunk: true
          }
        }
      }
    }

    // Enable source maps in development mode
    if (dev || process.env.NODE_ENV_API === 'development') {
      // config.devtool = 'source-map'
      config.devtool = 'eval-source-map'
      // console.log('启动调试 nextjs.config.devtool ', config.devtool)
    }

    // 优化模块解析
    config.resolve.modules = [
      path.resolve(__dirname, 'node_modules'),
      'node_modules'
    ]

    return config
  },
  experimental: {
    scrollRestoration: true,
    // 性能优化实验性功能
    optimizePackageImports: ['@headlessui/react', 'react-share']
  },
  env: {
    NEXT_PUBLIC_THEMES: JSON.stringify(themes)
  }
}

module.exports = process.env.ANALYZE
  ? withBundleAnalyzer(nextConfig)
  : nextConfig
