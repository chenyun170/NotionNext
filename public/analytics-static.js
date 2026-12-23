/**
 * 静态落地页（public/*.html）的统计与昼夜模式同步脚本。
 *
 * 这些页面是绕过 Next.js 直接由 Vercel 静态托管的，不会加载 _app，
 * 因此除了统计外，也需要与主站共享黑夜模式状态（localStorage / 系统偏好 / 夜间时段）并提供切换入口。
 */
(function () {
  var GA_ID = 'G-PX7V3KTKQ1'
  var VA_SRC = '/_vercel/insights/script.js'

  // ---------- 昼夜模式同步与注入（覆盖全部静态 .html 页，包括内联样式页） ----------
  function getQueryMode() {
    try {
      var params = new URLSearchParams(window.location.search)
      var mode = params.get('mode')
      if (mode === 'dark' || mode === 'light') return mode
    } catch (e) {}
    return ''
  }

  function resolveInitialDark() {
    var queryMode = getQueryMode()
    if (queryMode) return queryMode === 'dark'

    try {
      var stored = window.localStorage.getItem('darkMode')
      if (stored === 'true' || stored === 'dark') return true
      if (stored === 'false' || stored === 'light') return false
    } catch (e) {}

    var prefersDark = false
    try {
      prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch (e) {}

    var hour = new Date().getHours()
    return prefersDark || hour >= 18 || hour < 6
  }

  function injectStaticDarkCss() {
    if (document.getElementById('static-dark-mode-css')) return
    var style = document.createElement('style')
    style.id = 'static-dark-mode-css'
    style.textContent = [
      '.static-nav-actions{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;flex-shrink:0;}',
      'header{position:sticky;top:0;z-index:60;background:rgba(247,246,242,.95);border-bottom:1px solid rgba(24,24,23,.10);backdrop-filter:blur(10px);padding:0 !important;}',
      'header .nav,header .static-unified-nav{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:14px !important;min-height:64px;padding:10px 0 !important;flex-wrap:nowrap !important;}',
      'header .static-brand,header .brand{display:inline-flex !important;align-items:center !important;gap:10px !important;text-decoration:none !important;white-space:nowrap !important;flex-shrink:0 !important;color:#181817 !important;border:0 !important;background:transparent !important;padding:0 !important;}',
      'header .static-brand-logo{width:36px;height:36px;border-radius:10px;border:1px solid rgba(24,24,23,.10);background:#fff;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 2px rgba(24,24,23,.05);}',
      'header .static-brand-logo img{width:100%;height:100%;object-fit:cover;display:block;}',
      'header .static-brand-text{display:flex;flex-direction:column;line-height:1.2;}',
      'header .static-brand-name{font-size:15px;font-weight:700;letter-spacing:-0.01em;color:#181817;}',
      'header .static-brand-sub{font-size:12px;font-weight:500;color:#524d47;margin-top:2px;}',
      'header .brand-icon,header .brand-badge{width:34px !important;height:34px !important;border-radius:10px !important;background:#1c5a4a !important;font-size:14px !important;flex-shrink:0 !important;}',
      'header .nav-links,header .static-nav-links{display:flex !important;align-items:center !important;gap:4px !important;flex-wrap:nowrap !important;min-width:0;margin:0 auto;}',
      'header .nav-links a,header .static-nav-links a,header .back,header .back-link{border:1px solid transparent !important;background:transparent !important;border-radius:8px !important;padding:7px 11px !important;color:#524d47 !important;font-size:13.5px !important;font-weight:500 !important;text-decoration:none !important;white-space:nowrap !important;flex-shrink:0 !important;transition:background-color .18s ease,color .18s ease !important;}',
      'header .nav-links a:hover,header .static-nav-links a:hover,header .back:hover,header .back-link:hover{background:rgba(24,24,23,.06) !important;color:#181817 !important;}',
      'header .nav-links a.active,header .static-nav-links a.active{background:#e8f0ec !important;color:#1c5a4a !important;font-weight:700 !important;border-color:transparent !important;}',
      '.static-nav-cta{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:8px;background:#1c5a4a;color:#fff !important;font-size:13px;font-weight:600;text-decoration:none !important;white-space:nowrap;flex-shrink:0;transition:background-color .18s ease;}',
      '.static-nav-cta:hover{background:#14453a;}',
      '.static-theme-toggle{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:38px;height:36px;border:1px solid rgba(24,24,23,.14);border-radius:8px;background:rgba(255,255,255,.88);padding:0 10px;color:#524d47;font-size:12.5px;font-weight:600;cursor:pointer;line-height:1.2;transition:all .18s ease;white-space:nowrap;flex-shrink:0;}',
      '.static-theme-toggle:hover{border-color:#1c5a4a;color:#1c5a4a;}',
      '.static-menu-btn{display:none;align-items:center;justify-content:center;width:44px;height:44px;border:1px solid rgba(24,24,23,.12);border-radius:8px;background:#fff;color:#181817;font-size:18px;cursor:pointer;flex-shrink:0;padding:0;}',
      '.static-mobile-drawer{display:none;border-top:1px solid rgba(24,24,23,.10);background:#ffffff;padding:10px 16px 16px;}',
      '.static-mobile-drawer.is-open{display:block;}',
      '.static-mobile-drawer a{display:flex;align-items:center;min-height:44px;padding:0 4px;font-size:15px;font-weight:500;color:#181817;text-decoration:none;border-bottom:1px solid rgba(24,24,23,.08);}',
      '.static-mobile-drawer a:last-child{border-bottom:0;}',
      '.static-mobile-drawer a.active{color:#1c5a4a;font-weight:700;}',
      '.static-mobile-drawer a.static-mobile-cta{margin-top:10px;justify-content:center;border:0;border-radius:10px;background:#1c5a4a;color:#fff !important;font-weight:600;}',
      '@media(max-width:960px){header .static-nav-links,header .static-nav-cta{display:none !important;}header .static-menu-btn{display:inline-flex;}header .static-theme-toggle{width:44px;height:44px;padding:0;font-size:16px;}header .static-theme-label{display:none;}header .static-brand-sub{display:none;}}',
      '@media(min-width:961px){.static-mobile-drawer{display:none !important;}}',
      '.static-theme-toggle--floating{position:fixed;right:18px;bottom:76px;z-index:60;border-radius:999px;padding:8px 13px;box-shadow:0 10px 28px rgba(0,0,0,.18);}',
      'footer{padding-bottom:84px !important;}',
      '.static-float-dock{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:80;display:flex;align-items:center;gap:8px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei UI","Noto Sans SC",sans-serif;}',
      '@media(min-width:540px){.static-float-dock{right:24px;bottom:24px;}}',
      '@media print{.static-float-dock,.static-ai-overlay,.static-ai-dialog,.static-mobile-drawer{display:none !important;}}',
      '.static-top-btn{position:relative;display:none;align-items:center;justify-content:center;width:44px;height:44px;padding:0;border-radius:9999px;border:1px solid rgba(24,24,23,.14);background:rgba(255,255,255,.96);color:#524d47;box-shadow:0 4px 12px rgba(24,24,23,.1);backdrop-filter:blur(8px);cursor:pointer;transition:border-color .18s ease,color .18s ease,transform .18s ease;}',
      '@media(min-width:640px){.static-top-btn{width:40px;height:40px;}}',
      '.static-top-btn.is-visible{display:inline-flex;}',
      '.static-top-btn:hover{border-color:#1c5a4a;color:#181817;transform:translateY(-1px);}',
      '.static-top-btn svg.static-top-ring{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);pointer-events:none;}',
      '.static-top-btn svg.static-top-arrow{position:relative;z-index:1;width:14px;height:14px;}',
      '.static-ai-btn{display:inline-flex;align-items:center;gap:7px;height:44px;padding:0 16px;border-radius:9999px;border:1px solid #14453a;background:#16382f;color:#fff;font-size:12.5px;font-weight:700;line-height:1;box-shadow:0 8px 20px rgba(22,56,47,.26);cursor:pointer;transition:background-color .18s ease,transform .18s ease;}',
      '@media(min-width:640px){.static-ai-btn{height:40px;}}',
      '.static-ai-btn:hover{background:#1c5a4a;transform:translateY(-1px);}',
      '.static-ai-btn:active{transform:scale(.96);}',
      '.static-ai-btn svg{width:15px;height:15px;flex-shrink:0;}',
      '.static-ai-overlay{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.58);backdrop-filter:blur(4px);display:none;}',
      '.static-ai-dialog{position:fixed;inset:12px;z-index:10000;display:none;flex-direction:column;overflow:hidden;border-radius:16px;border:1px solid rgba(214,211,209,.7);background:#fff;color:#1c1917;box-shadow:0 24px 64px rgba(0,0,0,.28);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei UI","Noto Sans SC",sans-serif;}',
      '@media(min-width:960px){.static-ai-dialog{inset:auto 0 40px 0;margin:0 auto;width:min(780px,calc(100vw - 24px));height:min(760px,calc(100vh - 80px));}}',
      '.static-ai-overlay.is-open{display:block;}',
      '.static-ai-dialog.is-open{display:flex;}',
      '.static-ai-header{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-bottom:1px solid rgba(231,229,228,.9);background:rgba(250,249,246,.95);flex-shrink:0;}',
      '.static-ai-title-wrap{display:flex;align-items:center;gap:10px;}',
      '.static-ai-avatar{width:32px;height:32px;border-radius:10px;background:#e8f0ec;color:#1c5a4a;display:flex;align-items:center;justify-content:center;flex-shrink:0;}',
      '.static-ai-title{margin:0;font-size:14px;font-weight:700;line-height:1.25;color:#1c1917;}',
      '.static-ai-subtitle{margin:2px 0 0;font-size:12px;line-height:1.25;color:#524d47;}',
      '.static-ai-actions{display:flex;align-items:center;gap:6px;}',
      '.static-ai-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border:0;border-radius:8px;background:transparent;color:#524d47;cursor:pointer;transition:background-color .15s ease,color .15s ease;}',
      '@media(max-width:639px){.static-ai-icon-btn{width:44px;height:44px;}}',
      '.static-ai-icon-btn:hover{background:#f5f5f4;color:#1c1917;}',
      '.static-ai-messages{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0;}',
      '.static-ai-empty{margin:auto;text-align:center;max-width:340px;padding:24px 8px;}',
      '.static-ai-empty-badge{width:46px;height:46px;margin:0 auto 12px;border-radius:14px;background:#e8f0ec;color:#1c5a4a;display:flex;align-items:center;justify-content:center;}',
      '.static-ai-empty h3{margin:0 0 6px;font-size:14px;font-weight:700;color:#1c1917;}',
      '.static-ai-empty p{margin:0 0 14px;font-size:12px;line-height:1.6;color:#78716c;}',
      '.static-ai-hints{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;}',
      '.static-ai-hint{border:1px solid #e7e5e4;border-radius:9999px;background:#faf9f6;color:#44403c;padding:6px 12px;font-size:12px;font-weight:500;cursor:pointer;transition:all .15s ease;}',
      '.static-ai-hint:hover{border-color:#1c5a4a;background:#f4f8f6;color:#1c5a4a;}',
      '.static-ai-row{display:flex;width:100%;}',
      '.static-ai-row--user{justify-content:flex-end;}',
      '.static-ai-row--assistant{justify-content:flex-start;}',
      '.static-ai-bubble{max-width:88%;border-radius:16px;padding:10px 14px;font-size:13.5px;line-height:1.65;word-break:break-word;white-space:pre-wrap;}',
      '.static-ai-bubble--user{background:#1c5a4a;color:#fff;border-bottom-right-radius:4px;}',
      '.static-ai-bubble--assistant{background:#f7f5f1;color:#292524;border:1px solid #e7e5e4;border-bottom-left-radius:4px;}',
      '.static-ai-footer{flex-shrink:0;padding:12px 16px;border-top:1px solid rgba(231,229,228,.9);background:rgba(255,255,255,.96);}',
      '.static-ai-form{display:flex;align-items:flex-end;gap:8px;}',
      '.static-ai-input{flex:1;min-height:48px;max-height:140px;resize:none;border:1px solid #e7e5e4;border-radius:12px;background:#faf9f6;padding:9px 12px;font-size:13.5px;line-height:1.5;color:#1c1917;outline:none;font-family:inherit;}',
      '.static-ai-input:focus{border-color:#1c5a4a;}',
      '.static-ai-send{width:40px;height:40px;border:0;border-radius:12px;background:#1c5a4a;color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:opacity .15s ease,transform .15s ease;}',
      '.static-ai-send:disabled{background:#e7e5e4;color:#a8a29e;cursor:not-allowed;}',
      '.static-ai-note{margin:6px 0 0;text-align:center;font-size:12px;color:#524d47;}',
      'html.dark .static-top-btn{background:rgba(28,26,23,.95) !important;border-color:rgba(68,64,60,.9) !important;color:#d6d3d1 !important;}',
      'html.dark .static-top-btn:hover{border-color:#6bc4a6 !important;color:#fff !important;}',
      'html.dark .static-ai-dialog{background:#1c1a17 !important;border-color:rgba(68,64,60,.85) !important;color:#f5f5f4 !important;}',
      'html.dark .static-ai-header{background:rgba(28,26,23,.96) !important;border-color:rgba(68,64,60,.8) !important;}',
      'html.dark .static-ai-avatar,html.dark .static-ai-empty-badge{background:rgba(28,90,74,.3) !important;color:#6bc4a6 !important;}',
      'html.dark .static-ai-title,html.dark .static-ai-empty h3{color:#f5f5f4 !important;}',
      'html.dark .static-ai-subtitle,html.dark .static-ai-empty p,html.dark .static-ai-note{color:#a8a29e !important;}',
      'html.dark .static-ai-icon-btn:hover{background:#292524 !important;color:#f5f5f4 !important;}',
      'html.dark .static-ai-hint{background:#292524 !important;border-color:#44403c !important;color:#d6d3d1 !important;}',
      'html.dark .static-ai-hint:hover{border-color:#6bc4a6 !important;color:#6bc4a6 !important;}',
      'html.dark .static-ai-bubble--assistant{background:#292524 !important;border-color:#44403c !important;color:#f5f5f4 !important;}',
      'html.dark .static-ai-footer{background:rgba(28,26,23,.96) !important;border-color:rgba(68,64,60,.8) !important;}',
      'html.dark .static-ai-input{background:#292524 !important;border-color:#44403c !important;color:#f5f5f4 !important;}',
      'html.dark .static-ai-send:disabled{background:#292524 !important;color:#57534e !important;}',
      'html.dark{color-scheme:dark;}',
      'html.dark body{background:#131210 !important;color:#e7e5e4 !important;}',
      'html.dark .static-theme-toggle{background:#1c1a17 !important;border-color:rgba(255,255,255,.14) !important;color:#d6d3d1 !important;}',
      'html.dark .static-theme-toggle:hover{border-color:rgba(107,196,166,.55) !important;color:#6bc4a6 !important;}',
      'html.dark header{background:rgba(19,18,16,.94) !important;border-color:rgba(255,255,255,.08) !important;}',
      'html.dark header .static-brand-name{color:#f5f5f4 !important;}',
      'html.dark header .static-brand-sub{color:#a8a29e !important;}',
      'html.dark header .static-brand-logo{background:#292524 !important;border-color:rgba(255,255,255,.12) !important;}',
      'html.dark header .static-nav-links a{color:#d6d3d1 !important;}',
      'html.dark header .static-nav-links a:hover{background:rgba(41,37,36,.8) !important;color:#f5f5f4 !important;}',
      'html.dark header .static-nav-links a.active{background:rgba(28,90,74,.32) !important;color:#6bc4a6 !important;}',
      'html.dark .static-menu-btn{background:#1c1a17 !important;border-color:rgba(255,255,255,.14) !important;color:#f5f5f4 !important;}',
      'html.dark .static-mobile-drawer{background:#1c1a17 !important;border-color:rgba(255,255,255,.10) !important;}',
      'html.dark .static-mobile-drawer a{color:#e7e5e4 !important;border-color:rgba(255,255,255,.08) !important;}',
      'html.dark .static-mobile-drawer a.active{color:#6bc4a6 !important;}',
      'html.dark .brand,html.dark h1,html.dark h2,html.dark h3,html.dark .section-title,html.dark .card strong,html.dark .summary h2,html.dark .answer h2,html.dark .answer-summary h2,html.dark .answer strong,html.dark .answer-summary-list strong,html.dark .prep-item strong,html.dark .hero-card h2,html.dark .tool h2,html.dark .faq-item h3,html.dark details summary,html.dark .links strong,html.dark .related strong,html.dark .metric strong,html.dark .aside-title,html.dark .faq-group-title{color:#f5f5f4 !important;}',
      'html.dark .lead,html.dark .section-copy,html.dark .card p,html.dark .summary p,html.dark .quick-list li,html.dark .answer p,html.dark .answer ul,html.dark .answer-summary-list span,html.dark .hero-card p,html.dark .prep-item span,html.dark .tool p,html.dark .example-card p,html.dark .faq-item p,html.dark details p,html.dark .links span,html.dark .related span,html.dark .metric span,html.dark .article p,html.dark .article ul,html.dark .trust-note,html.dark .platform-preview-header p,html.dark .examples-header p,html.dark .affiliate-disclosure,html.dark footer{color:#a8a29e !important;}',
      'html.dark .brand-icon,html.dark .brand-badge{background:#1c5a4a !important;color:#fff !important;}',
      'html.dark .back,html.dark .back-link,html.dark .nav-links a{background:transparent !important;border-color:transparent !important;color:#d6d3d1 !important;}',
      'html.dark .back:hover,html.dark .back-link:hover,html.dark .nav-links a:hover{background:rgba(41,37,36,.75) !important;color:#f5f5f4 !important;}',
      'html.dark .eyebrow,html.dark .tag,html.dark .summary-kicker{background:rgba(28,90,74,.24) !important;border-color:rgba(107,196,166,.35) !important;color:#6bc4a6 !important;}',
      'html.dark .summary-kicker{background:transparent !important;border-color:transparent !important;}',
      'html.dark .updated span,html.dark .tags span{background:#1c1a17 !important;border-color:rgba(255,255,255,.1) !important;color:#d6d3d1 !important;}',
      'html.dark .card,html.dark .summary,html.dark .panel,html.dark .hero-card,html.dark .answer-summary-panel,html.dark .tool,html.dark .example-card,html.dark .faq-item,html.dark details,html.dark .article,html.dark .link-list a,html.dark .links a,html.dark .related a{background:#1c1a17 !important;border-color:rgba(255,255,255,.08) !important;box-shadow:0 12px 32px rgba(0,0,0,.35) !important;}',
      'html.dark .prep-item,html.dark .answer-summary-list li,html.dark .aside,html.dark .path{background:#24211d !important;border-color:rgba(255,255,255,.08) !important;}',
      'html.dark .answer{background:rgba(28,90,74,.16) !important;border-color:rgba(107,196,166,.32) !important;}',
      'html.dark .btn-primary,html.dark .tool a:not(.secondary){background:#1c5a4a !important;border-color:#1c5a4a !important;color:#fff !important;}',
      'html.dark .btn-primary:hover,html.dark .tool a:not(.secondary):hover{background:#236f5b !important;border-color:#236f5b !important;}',
      'html.dark .btn-secondary,html.dark .tool a.secondary{background:#1c1a17 !important;border-color:rgba(255,255,255,.14) !important;color:#e7e5e4 !important;}',
      'html.dark .btn-secondary:hover,html.dark .tool a.secondary:hover{background:#26231f !important;border-color:rgba(107,196,166,.45) !important;color:#6bc4a6 !important;}',
      'html.dark .list a{background:#1c1a17 !important;border-color:rgba(255,255,255,.08) !important;color:#d6d3d1 !important;}',
      'html.dark .list a span,html.dark .example-card span,html.dark .card span{color:#6bc4a6 !important;}',
      'html.dark .mobile-sticky-cta{background:rgba(19,18,16,.92) !important;border-top-color:rgba(255,255,255,.1) !important;}',
      'html.dark footer{border-top-color:rgba(255,255,255,.08) !important;}'
    ].join('\n')
    document.head.appendChild(style)
  }

  function applyStaticDarkMode(isDark) {
    document.documentElement.classList.toggle('dark', isDark)
    document.documentElement.classList.toggle('light', !isDark)
    var btn = document.getElementById('static-theme-toggle-btn')
    if (btn) {
      btn.innerHTML = isDark
        ? '<span aria-hidden="true">☀️</span><span class="static-theme-label">日间</span>'
        : '<span aria-hidden="true">🌙</span><span class="static-theme-label">夜间</span>'
      btn.setAttribute('aria-label', isDark ? '切换为日间模式' : '切换为夜间模式')
      btn.setAttribute('aria-pressed', String(isDark))
    }
  }

  function unifyStaticHeader() {
    var header = document.querySelector('header')
    if (!header || header.dataset.unified === 'true') return

    var navLinks = [
      { label: '首页', href: '/' },
      { label: '海关数据', href: '/customs-data.html' },
      { label: '工具导航', href: '/tools.html' },
      { label: 'OraAgent', href: '/oragent.html' },
      { label: '轻诊断', href: '/diagnose' },
      { label: '归档', href: '/archive' }
    ]

    var pathname = (window.location.pathname || '/').replace(/\/+$/, '') || '/'
    var activeNavHref = pathname
    if (
      /^\/(tools|turingsearch|dingyiyun|dingyi|foreign-trade-tools)/.test(pathname)
    ) {
      activeNavHref = '/tools.html'
    } else if (/^\/oragent/.test(pathname)) {
      activeNavHref = '/oragent.html'
    } else if (
      pathname !== '/' &&
      /^\/(customs-data|free-customs-data|us-importers|supplier-analysis|hs-code|foreign-trade-keyword-map|data-sources-limitations|methodology|oraskl|turkey-export-mirror-check)/.test(
        pathname
      ) ||
      /-(importers|buyers|trade|customs-data)/.test(pathname)
    ) {
      activeNavHref = '/customs-data.html'
    }
    var inner =
      header.querySelector('.container.nav') ||
      header.querySelector('.container') ||
      header

    var nav = document.createElement('nav')
    nav.className = 'static-unified-nav'
    nav.setAttribute('aria-label', '主导航')

    // 与主站 Logo.js 一致的品牌区
    var brand = document.createElement('a')
    brand.className = 'static-brand'
    brand.href = '/'
    brand.setAttribute('aria-label', '外贸获客情报局首页')
    brand.innerHTML =
      '<span class="static-brand-logo"><img src="/logo.png" alt="外贸获客情报局" width="36" height="36"></span>' +
      '<span class="static-brand-text">' +
      '<span class="static-brand-name">外贸获客情报局</span>' +
      '<span class="static-brand-sub">123170.xyz · 实战情报</span>' +
      '</span>'

    var linksWrap = document.createElement('div')
    linksWrap.className = 'static-nav-links'

    var drawer = document.createElement('div')
    drawer.id = 'static-mobile-drawer'
    drawer.className = 'static-mobile-drawer'
    drawer.setAttribute('aria-label', '手机端导航')

    navLinks.forEach(function (item) {
      var normalizedHref = item.href.replace(/\/+$/, '') || '/'
      var isActive = activeNavHref === normalizedHref

      var a = document.createElement('a')
      a.href = item.href
      a.textContent = item.label
      if (isActive) a.className = 'active'
      linksWrap.appendChild(a)

      var ma = document.createElement('a')
      ma.href = item.href
      ma.textContent = item.label
      if (isActive) ma.className = 'active'
      drawer.appendChild(ma)
    })

    var mobileCta = document.createElement('a')
    mobileCta.href = '/customs-data-skill.html'
    mobileCta.className = 'static-mobile-cta'
    mobileCta.textContent = '免费查海关数据'
    drawer.appendChild(mobileCta)

    var actions = document.createElement('div')
    actions.className = 'static-nav-actions'

    var cta = document.createElement('a')
    cta.href = '/customs-data-skill.html'
    cta.className = 'static-nav-cta'
    cta.textContent = '免费查海关数据'
    actions.appendChild(cta)

    var menuBtn = document.createElement('button')
    menuBtn.type = 'button'
    menuBtn.className = 'static-menu-btn'
    menuBtn.setAttribute('aria-label', '打开菜单')
    menuBtn.setAttribute('aria-expanded', 'false')
    menuBtn.setAttribute('aria-controls', 'static-mobile-drawer')
    menuBtn.textContent = '☰'
    menuBtn.addEventListener('click', function () {
      var isOpen = drawer.classList.toggle('is-open')
      menuBtn.setAttribute('aria-expanded', String(isOpen))
      menuBtn.setAttribute('aria-label', isOpen ? '关闭菜单' : '打开菜单')
      menuBtn.textContent = isOpen ? '×' : '☰'
    })
    actions.appendChild(menuBtn)

    nav.appendChild(brand)
    nav.appendChild(linksWrap)
    nav.appendChild(actions)

    // 保留外层 .container 宽度约束，避免内容宽度跳变
    var container = document.createElement('div')
    container.className = inner.classList && inner.classList.contains('container')
      ? inner.className.replace(/\bnav\b/g, '').trim()
      : 'container'
    container.appendChild(nav)

    header.innerHTML = ''
    header.appendChild(container)
    header.appendChild(drawer)
    header.dataset.unified = 'true'
  }

  function mountThemeToggle(initialDark) {
    if (document.getElementById('static-theme-toggle-btn')) return
    var btn = document.createElement('button')
    btn.type = 'button'
    btn.id = 'static-theme-toggle-btn'
    btn.className = 'static-theme-toggle'
    btn.addEventListener('click', function () {
      var nextDark = !document.documentElement.classList.contains('dark')
      try {
        window.localStorage.setItem('darkMode', String(nextDark))
      } catch (e) {}
      applyStaticDarkMode(nextDark)
    })

    var unifiedActions = document.querySelector('header .static-nav-actions')
    if (unifiedActions) {
      unifiedActions.insertBefore(btn, unifiedActions.firstChild)
      applyStaticDarkMode(initialDark)
      return
    }

    var navLinks = document.querySelector('header .nav .nav-links')
    if (navLinks) {
      navLinks.appendChild(btn)
      applyStaticDarkMode(initialDark)
      return
    }

    var nav = document.querySelector('header .nav')
    if (nav) {
      var rightItem = nav.querySelector('.back, .back-link')
      if (rightItem && rightItem.parentNode === nav) {
        var wrapper = document.createElement('div')
        wrapper.className = 'static-nav-actions'
        nav.insertBefore(wrapper, rightItem)
        wrapper.appendChild(btn)
        wrapper.appendChild(rightItem)
      } else {
        nav.appendChild(btn)
      }
      applyStaticDarkMode(initialDark)
      return
    }

    btn.className = 'static-theme-toggle static-theme-toggle--floating'
    document.body.appendChild(btn)
    applyStaticDarkMode(initialDark)
  }

  function createSvgIcon(viewBox, pathsMarkup, className) {
    var wrapper = document.createElement('span')
    wrapper.style.display = 'inline-flex'
    wrapper.style.alignItems = 'center'
    wrapper.style.justifyContent = 'center'
    wrapper.innerHTML =
      '<svg' +
      (className ? ' class="' + className + '"' : '') +
      ' viewBox="' +
      viewBox +
      '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      pathsMarkup +
      '</svg>'
    return wrapper.firstChild
  }

  function mountStaticFloatDock() {
    if (!document.body || document.getElementById('static-float-dock')) return

    var dock = document.createElement('div')
    dock.id = 'static-float-dock'
    dock.className = 'static-float-dock'

    var topBtn = document.createElement('button')
    topBtn.type = 'button'
    topBtn.className = 'static-top-btn'
    topBtn.setAttribute('aria-label', '返回顶部')

    var radius = 16
    var circumference = 2 * Math.PI * radius
    var ringWrap = document.createElement('span')
    ringWrap.innerHTML =
      '<svg class="static-top-ring" viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="2"></circle>' +
      '<circle class="static-top-progress" cx="20" cy="20" r="16" fill="none" stroke="#1c5a4a" stroke-width="2" stroke-linecap="round" stroke-dasharray="' +
      circumference +
      '" stroke-dashoffset="' +
      circumference +
      '"></circle></svg>'
    var ringSvg = ringWrap.firstChild
    var progressCircle = ringSvg.querySelector('.static-top-progress')
    topBtn.appendChild(ringSvg)
    topBtn.appendChild(
      createSvgIcon(
        '0 0 24 24',
        '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
        'static-top-arrow'
      )
    )
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })

    var aiBtn = document.createElement('button')
    aiBtn.type = 'button'
    aiBtn.className = 'static-ai-btn'
    aiBtn.setAttribute('aria-label', '打开 AI 参谋')
    aiBtn.appendChild(
      createSvgIcon(
        '0 0 24 24',
        '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 2v6"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/>'
      )
    )
    var aiLabel = document.createElement('span')
    aiLabel.textContent = 'AI 参谋'
    aiBtn.appendChild(aiLabel)

    dock.appendChild(topBtn)
    dock.appendChild(aiBtn)
    document.body.appendChild(dock)

    var updateDockState = function () {
      var y = window.scrollY || document.documentElement.scrollTop || 0
      topBtn.classList.toggle('is-visible', y > 220)
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll > 0 && progressCircle) {
        var pct = Math.min(Math.max(y / maxScroll, 0), 1)
        progressCircle.style.strokeDashoffset = String(circumference * (1 - pct))
      }

      var stickyCta = document.querySelector('.mobile-sticky-cta')
      if (stickyCta && window.getComputedStyle(stickyCta).display !== 'none') {
        var rect = stickyCta.getBoundingClientRect()
        dock.style.bottom = Math.ceil(rect.height + 14) + 'px'
      } else {
        dock.style.bottom = ''
      }
    }

    updateDockState()
    window.addEventListener('scroll', updateDockState, { passive: true })
    window.addEventListener('resize', updateDockState, { passive: true })

    // ---------- AI 参谋弹窗（首次点击懒创建） ----------
    var modalRefs = null
    var chatHistory = []
    var isLoading = false
    var activeAbort = null

    var renderMessages = function (streamingText) {
      if (!modalRefs) return
      var box = modalRefs.messagesEl
      box.textContent = ''

      if (chatHistory.length === 0 && !isLoading && !streamingText) {
        var empty = document.createElement('div')
        empty.className = 'static-ai-empty'

        var badge = document.createElement('div')
        badge.className = 'static-ai-empty-badge'
        badge.appendChild(
          createSvgIcon(
            '0 0 24 24',
            '<circle cx="12" cy="12" r="9"/><polygon points="14.5 9.5 9.5 14.5 11 11 14.5 9.5"/>'
          )
        )
        badge.firstChild.style.width = '22px'
        badge.firstChild.style.height = '22px'

        var h3 = document.createElement('h3')
        h3.textContent = '您好，我是 AI 外贸参谋'
        var p = document.createElement('p')
        p.textContent = '可直接提问或点击下方快捷场景，立即生成开发信与采购商筛选思路'

        var hints = document.createElement('div')
        hints.className = 'static-ai-hints'
        ;[
          '写一封开发信',
          '查询 LED 进口商',
          '找俄罗斯采购商',
          '海关数据 HS 查询'
        ].forEach(function (hintText) {
          var hintBtn = document.createElement('button')
          hintBtn.type = 'button'
          hintBtn.className = 'static-ai-hint'
          hintBtn.textContent = hintText
          hintBtn.addEventListener('click', function () {
            sendChatMessage(hintText)
          })
          hints.appendChild(hintBtn)
        })

        empty.appendChild(badge)
        empty.appendChild(h3)
        empty.appendChild(p)
        empty.appendChild(hints)
        box.appendChild(empty)
        return
      }

      chatHistory.forEach(function (msg) {
        var row = document.createElement('div')
        row.className =
          'static-ai-row ' +
          (msg.role === 'user' ? 'static-ai-row--user' : 'static-ai-row--assistant')
        var bubble = document.createElement('div')
        bubble.className =
          'static-ai-bubble ' +
          (msg.role === 'user'
            ? 'static-ai-bubble--user'
            : 'static-ai-bubble--assistant')
        bubble.textContent = msg.text
        row.appendChild(bubble)
        box.appendChild(row)
      })

      if (streamingText) {
        var sRow = document.createElement('div')
        sRow.className = 'static-ai-row static-ai-row--assistant'
        var sBubble = document.createElement('div')
        sBubble.className = 'static-ai-bubble static-ai-bubble--assistant'
        sBubble.textContent = streamingText
        sRow.appendChild(sBubble)
        box.appendChild(sRow)
      } else if (isLoading) {
        var lRow = document.createElement('div')
        lRow.className = 'static-ai-row static-ai-row--assistant'
        var lBubble = document.createElement('div')
        lBubble.className = 'static-ai-bubble static-ai-bubble--assistant'
        lBubble.textContent = '正在整理外贸建议...'
        lRow.appendChild(lBubble)
        box.appendChild(lRow)
      }

      box.scrollTop = box.scrollHeight
    }

    var syncFooterState = function () {
      if (!modalRefs) return
      var hasInput = Boolean(modalRefs.inputEl.value.trim())
      modalRefs.sendBtn.disabled = isLoading || !hasInput
      modalRefs.clearBtn.style.display = chatHistory.length > 0 ? 'inline-flex' : 'none'
    }

    var closeAiModal = function () {
      if (!modalRefs) return
      modalRefs.overlay.classList.remove('is-open')
      modalRefs.dialog.classList.remove('is-open')
    }

    var sendChatMessage = function (overrideText) {
      if (!modalRefs || isLoading) return
      var raw =
        typeof overrideText === 'string' ? overrideText : modalRefs.inputEl.value
      var userMsg = String(raw || '').trim()
      if (!userMsg) return

      if (userMsg.length > 4000) {
        chatHistory.push({
          role: 'assistant',
          text: '输入内容过长（请控制在 4000 字以内），精简后重试。'
        })
        renderMessages('')
        syncFooterState()
        return
      }

      if (typeof overrideText !== 'string') {
        modalRefs.inputEl.value = ''
      }
      var requestHistory = chatHistory.slice(-12).map(function (item) {
        return { role: item.role, content: item.text }
      })
      chatHistory.push({ role: 'user', text: userMsg })
      isLoading = true
      renderMessages('')
      syncFooterState()

      activeAbort =
        typeof AbortController !== 'undefined' ? new AbortController() : null
      var fullReply = ''

      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: activeAbort ? activeAbort.signal : undefined,
        body: JSON.stringify({
          message: userMsg,
          history: requestHistory
        })
      })
        .then(function (response) {
          if (!response.ok) {
            return response
              .json()
              .catch(function () {
                return null
              })
              .then(function (errData) {
                throw new Error(
                  (errData && errData.error) || 'HTTP ' + response.status
                )
              })
          }
          if (!response.body || typeof response.body.getReader !== 'function') {
            throw new Error('Response stream unavailable')
          }

          var reader = response.body.getReader()
          var decoder = new TextDecoder()
          var buffer = ''
          var finished = false

          var pump = function () {
            if (finished) return Promise.resolve()
            return reader.read().then(function (chunk) {
              if (chunk.done) return
              buffer += decoder.decode(chunk.value, { stream: true })
              var events = buffer.split('\n\n')
              buffer = events.pop() || ''

              for (var i = 0; i < events.length; i++) {
                var lines = events[i].split('\n')
                for (var j = 0; j < lines.length; j++) {
                  var line = lines[j]
                  if (line.indexOf('data:') !== 0) continue
                  var payloadText = line.slice(5).trim()
                  if (payloadText === '[DONE]') {
                    finished = true
                    break
                  }
                  if (!payloadText) continue
                  try {
                    var parsed = JSON.parse(payloadText)
                    if (parsed.error) throw new Error(parsed.error)
                    if (parsed.content) {
                      fullReply += parsed.content
                      renderMessages(fullReply)
                    }
                  } catch (parseErr) {
                    if (parseErr && parseErr.message && payloadText.indexOf('"error"') !== -1) {
                      throw parseErr
                    }
                  }
                }
                if (finished) break
              }
              return pump()
            })
          }

          return pump()
        })
        .then(function () {
          if (fullReply) {
            chatHistory.push({ role: 'assistant', text: fullReply })
          }
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return
          var fallbackText = fullReply
            ? fullReply + '\n\n⚠️ 回复被中断，内容可能不完整，请重试。'
            : (err && err.message) || '请求出错，请稍后再试。'
          chatHistory.push({ role: 'assistant', text: fallbackText })
        })
        .finally(function () {
          isLoading = false
          activeAbort = null
          renderMessages('')
          syncFooterState()
        })
    }

    var ensureAiModal = function () {
      if (modalRefs) return modalRefs

      var overlay = document.createElement('div')
      overlay.id = 'static-ai-overlay'
      overlay.className = 'static-ai-overlay'
      overlay.setAttribute('aria-hidden', 'true')
      overlay.addEventListener('click', closeAiModal)

      var dialog = document.createElement('div')
      dialog.id = 'static-ai-dialog'
      dialog.className = 'static-ai-dialog'
      dialog.setAttribute('role', 'dialog')
      dialog.setAttribute('aria-modal', 'true')
      dialog.setAttribute('aria-label', 'AI 参谋对话框')

      var header = document.createElement('div')
      header.className = 'static-ai-header'

      var titleWrap = document.createElement('div')
      titleWrap.className = 'static-ai-title-wrap'

      var avatar = document.createElement('div')
      avatar.className = 'static-ai-avatar'
      var avatarSvg = createSvgIcon(
        '0 0 24 24',
        '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 2v6"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="15" cy="14" r="1" fill="currentColor"/>'
      )
      avatarSvg.style.width = '18px'
      avatarSvg.style.height = '18px'
      avatar.appendChild(avatarSvg)

      var titleTextWrap = document.createElement('div')
      var titleEl = document.createElement('p')
      titleEl.className = 'static-ai-title'
      titleEl.textContent = 'AI 外贸参谋'
      var subtitleEl = document.createElement('p')
      subtitleEl.className = 'static-ai-subtitle'
      subtitleEl.textContent = '开发信润色 · 海关数据 · 市场研判'
      titleTextWrap.appendChild(titleEl)
      titleTextWrap.appendChild(subtitleEl)
      titleWrap.appendChild(avatar)
      titleWrap.appendChild(titleTextWrap)

      var actions = document.createElement('div')
      actions.className = 'static-ai-actions'

      var clearBtn = document.createElement('button')
      clearBtn.type = 'button'
      clearBtn.className = 'static-ai-icon-btn'
      clearBtn.title = '清空对话'
      clearBtn.setAttribute('aria-label', '清空对话')
      clearBtn.style.display = 'none'
      var clearSvg = createSvgIcon(
        '0 0 24 24',
        '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>'
      )
      clearSvg.style.width = '15px'
      clearSvg.style.height = '15px'
      clearBtn.appendChild(clearSvg)
      clearBtn.addEventListener('click', function () {
        if (activeAbort) {
          activeAbort.abort()
          activeAbort = null
        }
        isLoading = false
        chatHistory = []
        renderMessages('')
        syncFooterState()
      })

      var closeBtn = document.createElement('button')
      closeBtn.type = 'button'
      closeBtn.className = 'static-ai-icon-btn'
      closeBtn.setAttribute('aria-label', '关闭')
      var closeSvg = createSvgIcon(
        '0 0 24 24',
        '<path d="M18 6L6 18"/><path d="M6 6l12 12"/>'
      )
      closeSvg.style.width = '16px'
      closeSvg.style.height = '16px'
      closeBtn.appendChild(closeSvg)
      closeBtn.addEventListener('click', closeAiModal)

      actions.appendChild(clearBtn)
      actions.appendChild(closeBtn)
      header.appendChild(titleWrap)
      header.appendChild(actions)

      var messagesEl = document.createElement('div')
      messagesEl.className = 'static-ai-messages'

      var footer = document.createElement('div')
      footer.className = 'static-ai-footer'

      var form = document.createElement('div')
      form.className = 'static-ai-form'

      var inputEl = document.createElement('textarea')
      inputEl.className = 'static-ai-input'
      inputEl.rows = 2
      inputEl.placeholder = '输入您的问题，Enter 发送...'
      inputEl.addEventListener('input', syncFooterState)
      inputEl.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault()
          sendChatMessage()
        }
      })

      var sendBtn = document.createElement('button')
      sendBtn.type = 'button'
      sendBtn.className = 'static-ai-send'
      sendBtn.setAttribute('aria-label', '发送')
      sendBtn.disabled = true
      var sendSvg = createSvgIcon(
        '0 0 24 24',
        '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>'
      )
      sendSvg.style.width = '15px'
      sendSvg.style.height = '15px'
      sendBtn.appendChild(sendSvg)
      sendBtn.addEventListener('click', function () {
        sendChatMessage()
      })

      var noteEl = document.createElement('p')
      noteEl.className = 'static-ai-note'
      noteEl.textContent = 'AI 辅助决策，重要商业条款请结合实际业务核验'

      form.appendChild(inputEl)
      form.appendChild(sendBtn)
      footer.appendChild(form)
      footer.appendChild(noteEl)

      dialog.appendChild(header)
      dialog.appendChild(messagesEl)
      dialog.appendChild(footer)
      document.body.appendChild(overlay)
      document.body.appendChild(dialog)

      window.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && dialog.classList.contains('is-open')) {
          closeAiModal()
        }
      })

      modalRefs = {
        overlay: overlay,
        dialog: dialog,
        messagesEl: messagesEl,
        inputEl: inputEl,
        sendBtn: sendBtn,
        clearBtn: clearBtn
      }
      renderMessages('')
      syncFooterState()
      return modalRefs
    }

    aiBtn.addEventListener('click', function () {
      var refs = ensureAiModal()
      refs.overlay.classList.add('is-open')
      refs.dialog.classList.add('is-open')
      setTimeout(function () {
        refs.inputEl.focus()
      }, 60)
    })
  }

  var initialDark = resolveInitialDark()
  injectStaticDarkCss()
  applyStaticDarkMode(initialDark)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      unifyStaticHeader()
      mountThemeToggle(resolveInitialDark())
      mountStaticFloatDock()
    })
  } else {
    unifyStaticHeader()
    mountThemeToggle(initialDark)
    mountStaticFloatDock()
  }

  window.addEventListener('storage', function (event) {
    if (event.key === 'darkMode') {
      applyStaticDarkMode(resolveInitialDark())
    }
  })

  // ---------- GA4 ----------
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || []
    window.gtag = function () {
      window.dataLayer.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA_ID, { anonymize_ip: true })

    var gaScript = document.createElement('script')
    gaScript.async = true
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID
    document.head.appendChild(gaScript)
  }

  // ---------- Vercel Web Analytics ----------
  if (!document.querySelector('script[src="' + VA_SRC + '"]')) {
    var vaScript = document.createElement('script')
    vaScript.defer = true
    vaScript.src = VA_SRC
    document.head.appendChild(vaScript)
  }

  // ---------- 工具外链点击 ----------
  // 用捕获阶段，保证即使页面自身有 stopPropagation 也能记录到。
  document.addEventListener(
    'click',
    function (event) {
      var node = event.target
      if (!node || typeof node.closest !== 'function') return

      var link = node.closest('[data-track]')
      if (!link) return

      var source = link.getAttribute('data-track') || 'static_unknown'
      var groupNode = link.getAttribute('data-track-group')
        ? link
        : link.closest('[data-track-group]')
      var sourceGroup =
        (groupNode && groupNode.getAttribute('data-track-group')) || 'static'
      var target = link.getAttribute('href') || ''

      if (window.gtag) {
        window.gtag('event', 'outbound_tool_click', {
          event_category: 'tool_outbound',
          event_label: source,
          page_path: window.location.pathname,
          link_url: target,
          transport_type: 'beacon'
        })
      }

      if (window.va) {
        window.va('event', {
          name: 'outbound_tool_click',
          data: {
            source: source,
            sourceGroup: sourceGroup,
            path: window.location.pathname,
            target: target
          }
        })
      }
    },
    true
  )
})()
