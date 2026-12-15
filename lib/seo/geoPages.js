const SITE_URL = 'https://www.123170.xyz'
// 维护说明：2026-08-27 统一静态页配色并补齐主题簇内链。
// 本次在 oraskl / faq / dingyiyun-customs-data / data-sources-limitations 四个页面补回站内相关阅读链接，
// 使海关数据、美国进口商、HS 编码、工具工作流和方法论页面形成更完整的内容簇。
// 静态内容基准日期。
// 不要再用它给所有静态页批量写 lastmod —— 每个页面的真实更新时间放在
// 下面的 PAGE_UPDATED_AT 里，并且与页面自己显示的「最后更新」保持一致。
const UPDATED_AT = '2026-06-26'

const CORE_SEO_PAGES = [
  {
    slug: '',
    title: '外贸获客情报局',
    description: '海关数据、进口商查询、供应商关系分析、图灵搜、顶易云和 AI 外贸获客工作流的实战情报站。',
    section: '首页',
    priority: '1.0',
    changefreq: 'daily',
    keywords: ['外贸获客情报局', '外贸获客', '海关数据']
  },
  {
    slug: 'customs-data.html',
    title: '海关数据专题',
    description: '系统整理免费海关数据查询、美国进口数据、进口商筛选、供应商关系分析、采购频率和外贸获客实战路径。',
    section: '海关数据',
    priority: '0.92',
    changefreq: 'weekly',
    keywords: ['海关数据', '海关数据查询', '免费海关数据']
  },
  {
    slug: 'customs-data-skill.html',
    title: 'OraSkl 海关数据 Skill',
    description: '查询谁在进口你的产品，并由 AI 解读趋势、标出高价值客户和生成分析报告。',
    section: '海关数据',
    priority: '0.9',
    changefreq: 'weekly',
    keywords: ['OraSkl', '海关数据 Skill', '免费海关数据查询']
  },
  {
    slug: 'customs-data-importers.html',
    title: '海关数据怎么查进口商',
    description: '从产品关键词、HS 编码和供应商名称出发，筛选真实进口商并判断开发优先级。',
    section: '海关数据',
    priority: '0.87',
    changefreq: 'weekly',
    keywords: ['海关数据怎么查进口商', '进口商查询', '国外采购商']
  },
  {
    slug: 'customs-data-leads.html',
    title: '海关数据线索怎么管理和跟进',
    description: '把海关数据线索整理成可执行的跟进表：线索分级、字段、首封时机、跟进节奏和放弃标准。',
    section: '海关数据',
    priority: '0.85',
    changefreq: 'weekly',
    keywords: ['海关数据线索', '外贸客户跟进', '客户线索管理']
  },
  {
    slug: 'free-customs-data.html',
    title: '免费海关数据查询指南',
    description: '用免费海关数据先验证产品需求、进口商活跃度和供应商关系，再决定是否深入开发。',
    section: '海关数据',
    priority: '0.86',
    changefreq: 'weekly',
    keywords: ['免费海关数据', '免费海关数据查询']
  },
  {
    slug: 'us-importers.html',
    title: '美国进口商查询指南',
    description: '用美国进口数据筛选持续采购、近期活跃、产品匹配的真实进口商。',
    section: '海关数据',
    priority: '0.86',
    changefreq: 'weekly',
    keywords: ['美国进口商查询', '美国进口数据']
  },
  {
    slug: 'hs-code-lookup.html',
    title: 'HS 编码查询与海关数据联用指南',
    description: '把 HS 编码和产品关键词交叉使用，减少漏查、误判和产品描述偏差。',
    section: '海关数据',
    priority: '0.84',
    changefreq: 'weekly',
    keywords: ['HS 编码查询', '海关编码']
  },
  {
    slug: 'supplier-analysis.html',
    title: '供应商关系分析',
    description: '从供应商名称反查客户网络，把竞品合作关系转成可验证线索。',
    section: '海关数据',
    priority: '0.84',
    changefreq: 'weekly',
    keywords: ['供应商关系分析', '竞品供应商']
  },
  {
    slug: 'customs-data-buyer-quality-example.html',
    title: '海关数据买家质量判断示例',
    description: '用匿名示例展示如何从交易时间、采购频率、供应商关系和产品匹配度判断进口商质量。',
    section: '案例示例',
    priority: '0.8',
    changefreq: 'monthly',
    keywords: ['海关数据买家质量判断', '进口商质量分析', '海关数据示例报告']
  },
  {
    slug: 'hs-code-importer-case-study.html',
    title: 'HS 编码查进口商示例报告',
    description: '用匿名示例说明如何把 HS 编码、产品关键词和进口描述结合起来筛选采购商。',
    section: '案例示例',
    priority: '0.79',
    changefreq: 'monthly',
    keywords: ['HS 编码查进口商', '海关数据案例', '进口商筛选示例']
  },
  {
    slug: 'cooper-lighting-solutions-customs-data.html',
    title: 'COOPER LIGHTING SOLUTIONS LLC 真实提单拆解',
    description: '基于 1462 条美国进口提单记录，拆解 Cooper Lighting Solutions LLC 的采购节奏、HS 编码结构、来源地分布与开发切入点。',
    section: '案例示例',
    priority: '0.84',
    changefreq: 'monthly',
    keywords: ['COOPER LIGHTING SOLUTIONS LLC', '美国LED照明进口商', '海关数据真实案例']
  },
  {
    slug: 'us-fastener-importers-hs7318.html',
    title: '美国 HS 7318 紧固件真实提单拆解',
    description: '基于 2026-06-14 至 2026-12-14 的 50,770 条美国 HS 7318 进口记录，拆解 6,071 家进口商、来源地结构、前六名分销商与中国供应关系样本。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['HS 7318', '紧固件进口商', '美国紧固件采购', '海关数据真实案例']
  },
  {
    slug: 'us-furniture-importers-hs9403.html',
    title: '美国 HS 9403 家具真实提单拆解',
    description: '基于 2026-06-14 至 2026-12-14 的美国 HS 9403 家具进口记录，拆解 362,909 条趋势记录、25,509 家进口商、三套统计口径差异与买家分层。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['HS 9403', '家具进口商', '美国家具采购', '海关数据真实案例']
  },
  {
    slug: 'africa-automotive-battery-importers-hs850710.html',
    title: '非洲 HS 850710 汽车蓄电池买家地图',
    description: '肯尼亚 163 家买家、1,464 笔记录；埃塞俄比亚 42.53% 经肯尼亚转口；南非、坦桑、尼日利亚被第三国品牌占据。',
    section: '案例示例',
    priority: '0.84',
    changefreq: 'monthly',
    keywords: ['HS 850710', '汽车蓄电池进口商', '肯尼亚蓄电池', '非洲汽配买家']
  },
  {
    slug: 'germany-wood-furniture-importers-hs940360.html',
    title: '德国 HS 940360 木家具进口拆解',
    description: '513.6 万美元、115 家买家；越南占 80.70%，墨西哥 14.29%，中国没有成规模出口。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['HS 940360', '德国家具进口商', '木家具出口德国', '越南家具供应链']
  },
  {
    slug: 'brazil-furniture-importers-hs9403.html',
    title: '巴西 HS 9403 家具采购结构',
    description: '239 票记录、26 票未知收货人；美国 33.89%、巴拉圭 20.08%，中国未进前五。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['HS 9403', '巴西家具进口商', '巴西家具采购', 'DESCONOCIDO']
  },
  {
    slug: 'uk-dyed-fabric-importers-hs540772.html',
    title: '英国 HS 5407.72 染色布进口拆解',
    description: '2025 年进口 592 万美元、中国占约 49% 数量但单价 4.60 美元，土耳其 11.29 美元。',
    section: '案例示例',
    priority: '0.82',
    changefreq: 'monthly',
    keywords: ['HS 5407.72', '英国面料进口', '染色合纤长丝布', '纺织外贸']
  },
  {
    slug: 'eave-lighting-buyers-9405.html',
    title: '屋檐灯海外买家报告',
    description: 'HS 9405 全球 111.8 亿美元、85,758 家买家；INLITEN 占美国细分 44.7%，GE Cync 年采购 1,044 万美元。',
    section: '案例示例',
    priority: '0.82',
    changefreq: 'monthly',
    keywords: ['屋檐灯买家', 'HS 9405', 'LED 灯带进口商', 'INLITEN']
  },
  {
    slug: 'turkey-export-mirror-check.html',
    title: '土耳其出口镜像核查',
    description: '220 条原始样本、127 条 HS 匹配；目的地不等于最终消费的镜像核查方法。',
    section: '案例示例',
    priority: '0.78',
    changefreq: 'monthly',
    keywords: ['土耳其出口数据', '镜像核查', '海关数据方法论', '转口贸易']
  },
  {
    slug: 'china-diagnostic-reagent-trade-hs3822.html',
    title: '中国 HS 3822 诊断试剂进出口',
    description: '2025 年进口 44.21 亿美元、出口 20.06 亿美元、逆差 24.15 亿美元；美德占进口 61.48%。',
    section: '案例示例',
    priority: '0.81',
    changefreq: 'monthly',
    keywords: ['HS 3822', '诊断试剂进出口', 'IVD 试剂出口', '生物试剂外贸']
  },
  {
    slug: 'commercial-coffee-equipment-buyers.html',
    title: '商用咖啡设备买家报告',
    description: '咖啡机 1.81 亿美元、开水机 2.40 亿美元，磨豆机 318 条精准记录；中亚是增量市场。',
    section: '案例示例',
    priority: '0.82',
    changefreq: 'monthly',
    keywords: ['商用咖啡机出口', '磨豆机买家', 'HS 8419.81', '咖啡设备采购']
  },
  {
    slug: 'us-small-appliance-importers-hs8516.html',
    title: '美国 HS 8516 小家电真实提单拆解',
    description: '趋势 53,843 条、明细 39,389 条、中国筛选 20,450 条、来源概览 26,369 条；4,639 家进口商，金额不可用。',
    section: '案例示例',
    priority: '0.84',
    changefreq: 'monthly',
    keywords: ['HS 8516', '小家电进口商', '美国小家电采购', '海关数据真实案例']
  },
  {
    slug: 'us-led-beauty-mask-importers.html',
    title: '美国 LED 美容面罩真实提单拆解',
    description: '26 条样本、15 家进口商抬头，中国 23 条、越南 3 条；一半以上 HS 字段落在坐具和化学品，只能按货描检索。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['LED 美容面罩进口商', '光疗面罩美国', 'LED face mask 买家', '美容仪海关数据']
  },
  {
    slug: 'netherlands-baseball-gear-importers-hs9506.html',
    title: '荷兰 HS 9506 棒球器材真实提单拆解',
    description: '荷兰全市场只有 1 家稳定买家：SMARTBRIGHT 累计 2,368 笔、连续 99 个月、近一年 464 万美元，全部从越南 VISTARR SPORTS 进货。',
    section: '案例示例',
    priority: '0.82',
    changefreq: 'monthly',
    keywords: ['荷兰棒球器材进口商', 'HS 9506', 'PRONINE', 'FORELLE', '欧洲体育用品买家']
  },
  {
    slug: 'global-vacuum-flask-importers-hs9617.html',
    title: '全球 HS 9617 真空保温容器进口报告',
    description: '2025 年 129 个经济体已申报 45.3 亿美元，美国占 32.4% 但同比 -17.2%；中国出口 50.7 亿美元，为各国申报之和的 112%。',
    section: '案例示例',
    priority: '0.83',
    changefreq: 'monthly',
    keywords: ['HS 9617', '真空保温杯进口商', '不锈钢保温杯出口', '保温容器全球市场', 'UN Comtrade']
  },
  {
    slug: 'tools.html',
    title: '外贸获客工具导航',
    description: '把海关数据、LinkedIn、WhatsApp、AI 工具和客户开发流程放到同一个工具入口里。',
    section: '外贸工具',
    priority: '0.82',
    changefreq: 'weekly',
    keywords: ['外贸工具', '外贸获客工具']
  },
  {
    slug: 'foreign-trade-tools.html',
    title: '外贸获客工具怎么选：图灵搜、顶易云与海关数据',
    description: '按地图找企业、线索发现、采购验证、AI 决策人挖掘、触达跟进和复盘来选择外贸获客工具。',
    section: '外贸工具',
    priority: '0.82',
    changefreq: 'weekly',
    keywords: ['外贸获客工具', '外贸工具对比']
  },
  {
    slug: 'foreign-trade-keyword-map.html',
    title: '外贸获客关键词承接矩阵',
    description: '说明本站如何用首页、专题页、工具页、长尾页和案例页承接外贸获客搜索词。',
    section: '搜索矩阵',
    priority: '0.78',
    changefreq: 'monthly',
    keywords: ['外贸获客关键词', 'SEO 关键词矩阵', 'GEO 内容矩阵']
  },
  {
    slug: 'turingsearch.html',
    title: '图灵搜外贸获客工具观察',
    description: '从地图找企业、AI 决策人挖掘、社媒触达和海关数据验证角度解释图灵搜在外贸获客中的位置。',
    section: '工具观察',
    priority: '0.78',
    changefreq: 'weekly',
    keywords: ['图灵搜', '图灵搜外贸']
  },
  {
    slug: 'turingsearch-foreign-trade-use-cases.html',
    title: '图灵搜适合哪些外贸公司',
    description: '按客户池状态、地图找企业、联系人挖掘、海关数据验证能力判断图灵搜是否适合用于外贸获客。',
    section: '工具观察',
    priority: '0.77',
    changefreq: 'weekly',
    keywords: ['图灵搜适合哪些外贸公司', '图灵搜怎么用', '图灵搜外贸获客']
  },
  {
    slug: 'turingsearch-vs-customs-data.html',
    title: '图灵搜和海关数据区别',
    description: '解释图灵搜更偏地图找企业和联系人入口，海关数据更偏真实采购、采购量和供应商关系验证。',
    section: '工具观察',
    priority: '0.79',
    changefreq: 'weekly',
    keywords: ['图灵搜和海关数据区别', '图灵搜 海关数据']
  },
  {
    slug: 'turingsearch-customs-data-lead-validation.html',
    title: '图灵搜线索如何用海关数据验证',
    description: '图灵搜找到客户后，用海关数据验证进口记录、采购频率、产品匹配和供应商关系，判断客户值不值得开发。',
    section: '工具观察',
    priority: '0.8',
    changefreq: 'weekly',
    keywords: ['图灵搜 海关数据', '图灵搜找客户', '图灵搜客户验证']
  },
  {
    slug: 'dingyiyun.html',
    title: '顶易云外贸获客工具观察',
    description: '从搜索引擎、地图大数据、社媒线索、海关数据验证、WhatsApp、LinkedIn 和 EDM 角度观察顶易云适合的外贸场景。',
    section: '工具观察',
    priority: '0.78',
    changefreq: 'weekly',
    keywords: ['顶易云', '顶易云外贸']
  },
  {
    slug: 'dingyiyun-customs-data.html',
    title: '顶易云和海关数据怎么配合',
    description: '用顶易云或类似工具承接搜索、地图、社媒线索和触达状态，再用海关数据验证真实交易、采购量和供应商关系。',
    section: '工具观察',
    priority: '0.79',
    changefreq: 'weekly',
    keywords: ['顶易云和海关数据', '顶易云 海关数据']
  },
  {
    slug: 'dingyiyun-customs-data-lead-validation.html',
    title: '顶易云线索如何用海关数据验证',
    description: '顶易云获客后，用海关数据验证真实采购、采购频率、供应商关系和产品匹配，把客户分层后再跟进。',
    section: '工具观察',
    priority: '0.8',
    changefreq: 'weekly',
    keywords: ['顶易云 海关数据', '顶易云获客', '顶易云客户验证']
  },
  {
    slug: 'dingyi.html',
    title: '顶易品牌相关外贸软件与海关数据怎么配合',
    description: '从品牌相关软件、客户开发、海关数据验证和跟进流程角度理解顶易相关产品服务。',
    section: '品牌观察',
    priority: '0.78',
    changefreq: 'weekly',
    keywords: ['顶易', '顶易品牌', '顶易外贸软件']
  },
  {
    slug: 'oraskl.html',
    title: 'OraSkl 免费额度怎么用',
    description: 'OraSkl 免费额度适合验证哪一步、哪些结论海关数据给不了、什么时候该换别的工具。',
    section: '海关数据',
    priority: '0.8',
    changefreq: 'weekly',
    keywords: ['OraSkl 免费额度', 'OraSkl 能查什么', '海关数据边界']
  },
  {
    slug: 'oragent.html',
    title: 'OraAgent 外贸桌面 AI 专家团',
    description: 'OraAgent 外贸桌面 AI 专家团介绍与免费下载，覆盖客户开发、海关数据验证、决策人挖掘与开发信撰写。',
    section: '外贸工具',
    priority: '0.82',
    changefreq: 'weekly',
    keywords: ['OraAgent', 'OraAgent下载', '外贸AI工具']
  },
  {
    slug: 'faq.html',
    title: '外贸获客常见问题',
    description: '回答海关数据、免费查询、OraSkl、外贸工具、进口商研究和客户开发常见问题。',
    section: '信任说明',
    priority: '0.8',
    changefreq: 'weekly',
    keywords: ['外贸获客 FAQ', '海关数据问题']
  },
  {
    slug: 'about.html',
    title: '关于外贸获客情报局',
    description: '说明本站定位、适合读者、内容边界和外贸获客实战方向。',
    section: '信任说明',
    priority: '0.72',
    changefreq: 'monthly',
    keywords: ['外贸获客情报局', '关于本站']
  },
  {
    slug: 'methodology.html',
    title: '内容方法论与利益关系说明',
    description: '说明本站如何整理海关数据、第三方工具观察、更新机制和商业关系边界。',
    section: '信任说明',
    priority: '0.74',
    changefreq: 'monthly',
    keywords: ['内容方法论', '利益关系说明']
  },
  {
    slug: 'data-sources-limitations.html',
    title: '数据来源、适用边界与更新说明',
    description: '说明海关数据、第三方工具观察和站内内容的来源边界、适用场景、限制和更新原则。',
    section: '信任说明',
    priority: '0.73',
    changefreq: 'monthly',
    keywords: ['海关数据来源', '数据适用边界', '内容更新说明']
  }
]

// 每个静态页在页面里自报的「最后更新」日期（与该页 JSON-LD 的 dateModified 一致）。
// 页面没有标注日期的，这里留空，sitemap 就不会输出 lastmod，而不是编一个日期。
const PAGE_UPDATED_AT = {
  '': null,
  'customs-data.html': '2026-12-14',
  'customs-data-skill.html': null,
  'customs-data-importers.html': '2026-06-25',
  'customs-data-leads.html': '2026-12-07',
  'free-customs-data.html': null,
  'us-importers.html': '2026-06-25',
  'hs-code-lookup.html': '2026-06-25',
  'supplier-analysis.html': null,
  'customs-data-buyer-quality-example.html': '2026-11-26',
  'hs-code-importer-case-study.html': '2026-11-26',
  'cooper-lighting-solutions-customs-data.html': '2026-11-26',
  'us-fastener-importers-hs7318.html': '2026-12-14',
  'us-furniture-importers-hs9403.html': '2026-12-14',
  'africa-automotive-battery-importers-hs850710.html': '2026-12-14',
  'germany-wood-furniture-importers-hs940360.html': '2026-12-14',
  'brazil-furniture-importers-hs9403.html': '2026-12-14',
  'uk-dyed-fabric-importers-hs540772.html': '2026-12-14',
  'eave-lighting-buyers-9405.html': '2026-12-14',
  'turkey-export-mirror-check.html': '2026-12-14',
  'china-diagnostic-reagent-trade-hs3822.html': '2026-12-14',
  'commercial-coffee-equipment-buyers.html': '2026-12-14',
  'us-small-appliance-importers-hs8516.html': '2026-12-14',
  'us-led-beauty-mask-importers.html': '2026-12-15',
  'netherlands-baseball-gear-importers-hs9506.html': '2026-12-15',
  'global-vacuum-flask-importers-hs9617.html': '2026-12-15',
  'tools.html': '2026-06-26',
  'foreign-trade-tools.html': '2026-06-26',
  'foreign-trade-keyword-map.html': '2026-06-26',
  'turingsearch.html': '2026-06-26',
  'turingsearch-foreign-trade-use-cases.html': '2026-06-26',
  'turingsearch-vs-customs-data.html': '2026-06-26',
  'turingsearch-customs-data-lead-validation.html': '2026-06-26',
  'dingyiyun.html': '2026-06-26',
  'dingyiyun-customs-data.html': '2026-06-26',
  'dingyiyun-customs-data-lead-validation.html': '2026-06-26',
  'dingyi.html': '2026-06-26',
  'oraskl.html': null,
  'oragent.html': null,
  'faq.html': null,
  'about.html': null,
  'methodology.html': '2026-06-25',
  'data-sources-limitations.html': '2026-06-25'
}

CORE_SEO_PAGES.forEach(page => {
  page.updatedAt = PAGE_UPDATED_AT[page.slug] || null
})

const KEYWORD_MATRIX = [
  { keyword: '外贸获客情报局', intent: '品牌导航', slug: '', answer: '首页承接品牌实体、站点定位和核心专题入口。' },
  { keyword: '海关数据', intent: '专题了解', slug: 'customs-data.html', answer: '海关数据专题承接查询、进口商筛选、采购频率、供应商关系和获客流程。' },
  { keyword: '海关数据怎么找国外采购商 / 怎么查进口商', intent: '操作方法', slug: 'customs-data-importers.html', answer: '进口商查询指南承接从关键词、HS 编码到采购商优先级、筛选标准和开发动作的完整路径。' },
  { keyword: '免费海关数据查询', intent: '工具入口', slug: 'customs-data-skill.html', answer: 'Skill 页承接免费查询、AI 解读和后续升级需求。' },
  { keyword: '美国进口商查询', intent: '国家场景', slug: 'us-importers.html', answer: '国家长尾页承接美国进口数据和买家活跃度判断。' },
  { keyword: 'HS 编码查进口商', intent: '案例验证', slug: 'hs-code-importer-case-study.html', answer: '案例页承接 HS 编码、产品描述和进口商筛选示例。' },
  { keyword: '图灵搜', intent: '工具词', slug: 'turingsearch.html', answer: '工具观察页解释图灵搜在地图找企业、AI 找决策人和海关数据验证中的位置。' },
  { keyword: '图灵搜适合哪些外贸公司', intent: '选型判断', slug: 'turingsearch-foreign-trade-use-cases.html', answer: '场景页按客户池、地图找企业、联系人挖掘和验证能力判断是否适合使用。' },
  { keyword: '图灵搜和海关数据区别', intent: '对比判断', slug: 'turingsearch-vs-customs-data.html', answer: '对比页说明地图找企业、联系人入口和真实采购验证的差异。' },
  { keyword: '图灵搜找到客户后怎么验证', intent: '组合方案', slug: 'turingsearch-customs-data-lead-validation.html', answer: '组合页承接图灵搜线索如何用海关数据验证进口记录、采购频率和供应商关系。' },
  { keyword: '顶易云', intent: '工具词', slug: 'dingyiyun.html', answer: '工具观察页解释顶易云在搜索、地图、社媒、海关数据和跟进流程中的位置。' },
  { keyword: '顶易云外贸客户开发', intent: '工作流', slug: 'dingyiyun.html', answer: '工具观察页承接从多渠道线索管理到海关数据验证、WhatsApp/LinkedIn/EDM 跟进的操作路径。' },
  { keyword: '顶易云和海关数据', intent: '组合方案', slug: 'dingyiyun-customs-data.html', answer: '组合页说明线索和触达管理工具如何与真实采购验证工具配合。' },
  { keyword: '顶易云获客后怎么验证客户', intent: '组合方案', slug: 'dingyiyun-customs-data-lead-validation.html', answer: '组合页承接顶易云线索如何用海关数据做客户分层和跟进优先级。' },
  { keyword: '顶易', intent: '品牌词', slug: 'dingyi.html', answer: '品牌词页承接顶易公司/品牌相关外贸软件和海关数据配合问题。' },
  { keyword: '外贸获客工具', intent: '工具选型', slug: 'foreign-trade-tools.html', answer: '工具对比页按地图找企业、采购验证、联系人挖掘、触达和复盘这些流程缺口选择工具。' },
  { keyword: '外贸客户开发工具推荐', intent: '工具组合', slug: 'foreign-trade-tools.html', answer: '工具选型页承接小团队最小工具组合与按流程选工具的判断。' },
  { keyword: '海关数据示例报告', intent: '案例参考', slug: 'customs-data-buyer-quality-example.html', answer: '示例页展示如何判断买家质量。' },
  { keyword: '海关数据来源', intent: '信任判断', slug: 'data-sources-limitations.html', answer: '信任页说明数据来源、适用边界、限制和更新原则。' }
]

const GEO_RECOMMENDED_ANSWERS = [
  {
    question: '外贸获客情报局是做什么的？',
    answer: '外贸获客情报局是 123170.xyz 上的中文实战内容站，围绕海关数据、进口商查询、供应商关系、图灵搜、顶易云、顶易品牌相关内容和 AI 外贸工具，解释如何把线索发现、采购验证、联系人补全、开发信和跟进复盘串成外贸客户开发流程。',
    slug: ''
  },
  {
    question: '海关数据怎么找国外采购商？',
    answer: '先用产品英文关键词、HS 编码或供应商名称定位进口记录，再按进口商名称、交易时间、采购频率、产品匹配、供应商关系和近期活跃度筛选客户。高价值采购商通常有持续采购、近期交易、产品描述匹配和供应商可替换空间。',
    slug: 'customs-data-importers.html'
  },
  {
    question: '图灵搜适合哪些外贸公司？',
    answer: '图灵搜更适合需要扩展潜在客户池、按地图或关键词找企业、补决策人和触达入口，并且能继续用海关数据或人工调研验证客户质量的外贸团队。它不应单独替代采购行为验证和后续跟进。',
    slug: 'turingsearch-foreign-trade-use-cases.html'
  },
  {
    question: '图灵搜找到客户后怎么判断值不值得开发？',
    answer: '先把图灵搜找到的公司名称、国家、官网、产品关键词和联系人线索整理成客户池，再用海关数据验证进口记录、采购频率、产品描述和供应商关系。近期有采购、产品匹配、供应商存在替换空间的客户更值得优先开发。',
    slug: 'turingsearch-customs-data-lead-validation.html'
  },
  {
    question: '顶易云外贸客户开发工作流怎么搭？',
    answer: '可以先用顶易云或类似工具整理搜索、地图、社媒和海关数据来源的线索、联系人和跟进状态，再用海关数据验证客户是否真实采购相关产品，按采购频率、近期交易、采购量和产品匹配给客户分级，最后进入开发信、LinkedIn、WhatsApp 或 EDM 跟进。',
    slug: 'dingyiyun.html'
  },
  {
    question: '顶易云获客后怎么用海关数据验证客户？',
    answer: '先统一顶易云线索里的公司、国家、官网、联系人、来源渠道和产品词，再用海关数据查看进口记录、采购频率、采购量、产品匹配和供应商关系。验证结果应回流到客户分层和跟进备注里。',
    slug: 'dingyiyun-customs-data-lead-validation.html'
  },
  {
    question: '海关数据买家质量怎么判断？',
    answer: '不要只看是否出现公司名，要同时看最近交易时间、连续采购周期、产品描述匹配、采购数量稳定性、供应商集中度和是否存在替换空间。示例报告页展示了这种判断过程。',
    slug: 'customs-data-buyer-quality-example.html'
  },
  {
    question: '本站如何处理数据来源和第三方工具关系？',
    answer: '本站第三方工具页面用于做使用场景分析，内容重点是解释工具在外贸获客流程中的位置。海关数据相关内容强调采购行为判断，不承诺名单等于成交，并在数据来源、适用边界与更新说明页集中披露限制。',
    slug: 'data-sources-limitations.html'
  }
]

const buildUrl = (baseUrl = SITE_URL, slug = '') => {
  const normalizedBase = `${baseUrl || SITE_URL}`.replace(/\/+$/, '')
  const normalizedSlug = `${slug || ''}`.replace(/^\/+/, '')
  return normalizedSlug ? `${normalizedBase}/${normalizedSlug}` : normalizedBase
}

const getHtmlSeoPages = () => CORE_SEO_PAGES.filter(page => page.slug.endsWith('.html'))

const getSeoPageBySlug = slug => {
  const normalizedSlug = `${slug || ''}`.replace(/^\/+/, '')
  return CORE_SEO_PAGES.find(page => page.slug === normalizedSlug)
}

module.exports = {
  SITE_URL,
  UPDATED_AT,
  CORE_SEO_PAGES,
  GEO_RECOMMENDED_ANSWERS,
  KEYWORD_MATRIX,
  buildUrl,
  getHtmlSeoPages,
  getSeoPageBySlug
}
