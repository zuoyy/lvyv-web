import { mkdirSync, writeFileSync } from 'node:fs'
import { parseDocument, DomUtils as dom } from 'htmlparser2'
import { chromium } from 'playwright-core'

const site = 'https://www.lvyv.com'
const origin = new URL(process.env.SEO_ORIGIN || site).origin
const crawl = process.argv.includes('--links')
const folder = process.env.SEO_REPORT_DIR || '.output/audit'
const mode = crawl ? 'links' : 'seo'
const maps = new Set(), titles = new Map()
const rows = new Map(), sitemap = new Set(), external = new Map(), anchors = [], issues = []
const privateRoute = /^\/(auth|login|checkout|register|badges|trips|points|profile|payment|orders|collect|r|email|referrals|preview|admin|web-api)(\/|$)/
const problem = (path, reason, level = 'error') => issues.push({ path, reason, level })
const elements = (doc, name) => dom.getElementsByTagName(name, doc)
const pagePath = url => url.pathname + (url.pathname === '/luxury/featured-routes' && /^[1-9]\d{0,3}$/.test(url.searchParams.get('page')) ? '?page=' + url.searchParams.get('page') : '')
function queue(path, source, kind = 'page') {
  if (privateRoute.test(path) || !path.startsWith('/') || path.startsWith('//')) return
  if (path === '/sitemap.xml' || path === '/robots.txt') kind = 'discovery'
  if (!rows.has(path)) rows.set(path, { path, kind, sources: [], chain: [] })
  const row = rows.get(path)
  if (!row.sources.includes(source)) row.sources.push(source)
}
function link(raw, source, kind) {
  if (!raw || /^(mailto:|tel:|data:|blob:|#?$)/i.test(raw)) return
  const url = URL.parse(raw, site + source)
  if (!url || !/^https?:$/.test(url.protocol)) return problem(source, '无效链接', 'warning')
  if (![site, origin, 'https://lvyv.com','http://www.lvyv.com','http://lvyv.com'].includes(url.origin)) {
    // 第三方仅核对公开引用，不保存查询字符串、签名或联系方式。
    if (kind === 'page' && !url.username && !url.password && !url.search && !url.port &&
        /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) && !privateRoute.test(url.pathname))
      external.set(url.origin + url.pathname, source)
    return
  }
  if (privateRoute.test(url.pathname)) return
  if (url.origin !== site && url.origin !== origin) problem(source, '主域名不规范 ' + url.pathname)
  const path = pagePath(url)
  if (kind === 'page' && url.hash) anchors.push([source, path, url.hash.slice(1)])
  queue(path, source, kind)
}
function inspect(html, row, rendered = false) {
  const doc = parseDocument(html)
  const path = row.path
  const links = elements(doc, 'link').map(n => n.attribs)
  const meta = Object.fromEntries(elements(doc,'meta').map(n => [n.attribs.name || n.attribs.property, n.attribs.content]))
  const canonical = links.filter(n => n.rel === 'canonical')
  const expected = site + path
  if (!rendered) {
    row.title = dom.textContent(elements(doc,'title')[0] || []).trim()
    row.canonical = canonical[0]?.href === expected ? expected : canonical[0]?.href?.split('?')[0]
    row.robots ||= meta.robots
    row.h1 = elements(doc,'h1').length
    if (row.h1 > 1) problem(path, '存在多个 H1', 'warning')
    if (row.title && titles.has(row.title)) problem(path, '标题重复 ' + titles.get(row.title), 'warning')
    if (row.title) titles.set(row.title,path)
    if (row.title.length > 80) problem(path, '标题较长', 'warning')
    if (path.startsWith('/activity/')) {
      const article = elements(doc,'article').find(el => el.attribs.class === 'activity-rich-content')
      row.bodyTextLength = article ? dom.textContent(article).trim().length : 0
      if (!row.bodyTextLength) problem(path, '路线正文只有图片', sitemap.has(path) ? 'error' : 'warning')
    }
    if (['/terms','/intellectual-property-rights'].includes(path) && !/noindex/i.test(row.robots)) problem(path, '法律页未禁止索引')
    if (['/en/faq/','/zh/faq/'].includes(path) && !links.some(l => l.hreflang === 'x-default' && l.href === site + '/en/faq/')) problem(path, 'FAQ 默认语言链接异常')
    row.languages = links.filter(n => n.hreflang).map(n => n.href)
    if (sitemap.has(path) && /noindex/i.test([row.robots,meta.robots].join())) problem(path,'Sitemap 禁止索引')
    if (!row.title || !meta.description || !row.h1) problem(path,'缺少标题、描述或 H1','warning')
    if (!meta['og:image'] || !meta['twitter:card']) problem(path,'分享信息不完整','warning')
    if (meta['og:url'] && meta['og:url'] !== expected) problem(path,'og:url 与地址不一致')
    if (elements(doc,'img').some(n => !('alt' in n.attribs))) problem(path,'缺少图片 alt','warning')
    for (const tag of elements(doc, 'script').filter(n => n.attribs.type === 'application/ld+json')) {
      try { JSON.parse(dom.textContent(tag)) } catch { problem(path,'结构化数据无效') }
    }
  }
  if (canonical.length !== 1 || canonical[0]?.href !== expected) problem(path, rendered ? '浏览器 Canonical 不一致' : 'Canonical 缺失或不一致')
  if (!crawl) return
  row.ids = [...new Set([...(row.ids || []),...dom.findAll(n => !!n.attribs.id,doc.children).map(n => n.attribs.id)])]
  for (const n of elements(doc,'a')) link(n.attribs.href,path,'page')
  for (const n of links) {
    if (n.hreflang) link(n.href,path,'page')
    if (['stylesheet','modulepreload','icon','preload'].includes(n.rel)) link(n.href,path,'asset')
  }
  for (const name of ['img','video','script','source','audio']) {
    for (const {attribs:a} of elements(doc,name)) {
      link(a.src,path,'asset')
      link(a.poster,path,'asset')
      if (a.srcset && !a.srcset.startsWith('data:')) for (const src of a.srcset.split(',')) link(src.trim().split(/\s/)[0],path,'asset')
    }
  }
  link(meta['og:image'],path,'asset')
  for (const [,raw] of html.matchAll(/url\(\s*['"]?(\/[^'")\s]+)['"]?\s*\)/g)) link(raw,path,'asset')
}
const read = (path,method='GET') => fetch(origin+path,{ method, redirect:'manual', signal:AbortSignal.timeout(16000) })
async function check(row) {
  let path = row.path
  try {
    for (let i=0;i<7;i++) {
      const res = await read(path,row.kind === 'asset' ? 'HEAD' : 'GET')
      row.chain.push({ path, status:res.status })
      if (res.status >= 300 && res.status < 400) {
        await res.body?.cancel()
        const next = new URL(res.headers.get('location'),origin+path)
        if (![site,origin].includes(next.origin) || privateRoute.test(next.pathname)) return problem(row.path,'意外跳转')
        path = pagePath(next)
        if (row.chain.some(item => item.path === path)) return problem(row.path,'重定向循环')
        continue
      }
      if (res.status !== 200) { await res.body?.cancel(); return problem(row.path,'HTTP '+res.status) }
      if (path !== row.path) problem(row.path,'重定向至 '+path)
      const type = res.headers.get('content-type') || ''
      if (row.kind === 'asset') {
        if (type.includes('text/html')) problem(row.path, '资源返回 HTML')
        if (type.includes('text/css')) {
          const css = await (await read(path)).text()
          for (const [,raw] of css.matchAll(/url\(\s*['"]?([^'")\s]+)/g)) link(raw,path,'asset')
        }
        return
      }
      const html = await res.text()
      if (row.kind === 'discovery') {
        if (type.includes('text/html')) problem(path,'发现文件返回 HTML')
        if (path.endsWith('.json')) for (const item of JSON.parse(html).entries) link(item.url,path,'page')
        if (path.endsWith('.txt')) for (const [,raw] of html.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) link(raw,path,'page')
        return
      }
      if (!type.includes('text/html')) return problem(path,'页面类型异常')
      row.robots = res.headers.get('x-robots-tag')
      inspect(html,row)
      return
    }
    problem(row.path,'跳转过多')
  } catch (e) { problem(row.path,'读取失败 '+e.name) }
}
async function loadMap(path, seen = maps) {
  if (seen.has(path)) return problem(path,'重复 Sitemap')
  seen.add(path)
  let res
  try { res = await read(path) } catch { return problem(path,'Sitemap 请求失败') }
  if (!res.headers.get('content-type')?.includes('xml')) problem(path,'Sitemap 类型错误')
  const xml = parseDocument(await res.text(),{xmlMode:true})
  const locs = elements(xml,'loc').map(n=>dom.textContent(n))
  if (res.status !== 200 || !locs.length) return problem(path,'Sitemap 为空或不可用')
  for (const loc of locs) {
    const u = URL.parse(loc)
    if (u?.origin !== site || u.search || u.hash || privateRoute.test(u.pathname)) { problem(path,'非法 Sitemap 地址'); continue }
    if (elements(xml,'sitemapindex').length) await loadMap(u.pathname,seen)
    else {
      if (sitemap.has(u.pathname)) problem(u.pathname,'重复网址')
      sitemap.add(u.pathname)
      queue(u.pathname,path)
    }
  }
}
async function parallel(items, count, task) {
  const iterator = items.values()
  await Promise.all(Array.from({length:count},async()=>{ for (const item of iterator) await task(item) }))
}
await loadMap('/sitemap.xml')
for (const name of ['static','products','faq-en','faq-zh']) {
  const path = '/sitemaps/' + name + '.xml'
  if (!maps.has(path)) problem(path,'缺失子 Sitemap')
}
if (!maps.has('/sitemaps/activities.xml')) problem('/sitemap.xml','未列出活动地图，核实是否有符合条件的路线','warning')
if (crawl) {
  for (const path of ['/','/wish','/chengdu-pandas-and-tea','/xian-terracotta-and-tang','/terms','/intellectual-property-rights']) queue(path,'routes')
  for (const path of ['/llms.txt','/robots.txt','/.well-known/ard.json','/ai-catalog.json','/.well-known/ai-catalog.json']) queue(path,'discovery','discovery')
}
async function drain() {
  while (true) {
    const batch = [...rows.values()].filter(r=>!r.checked)
    if (!batch.length) break
    await parallel(batch,4,async r=>{r.checked=true;await check(r)})
  }
}
await drain()
console.log('HTTP', rows.size)
if (crawl && !process.argv.includes('--http-only')) {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const width of [1440,390]) {
      const ctx = await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'})
      await ctx.route('**/*', route => {
        const req = route.request(), url = new URL(req.url())
        const safe = url.origin === site && req.method()==='GET' &&
          (!privateRoute.test(url.pathname) || /^\/web-api\/(commerce\/catalog|luxury\/activity|content\/docs|tour\/cities)\//.test(url.pathname)) &&
          !['image','media','font'].includes(req.resourceType())
        if (!safe) return route.abort()
        if (origin === site) return route.continue()
        // 保持浏览器的主站域名，使线上域名校验和 Cookie 隔离逻辑也参与预发布验证。
        return route.fetch({ url: origin + url.pathname + url.search, maxRedirects: 0, timeout: 15000 })
          .then(async response => {
            try { await route.fulfill({response}) } finally { await response.dispose() }
          }).catch(() => route.abort().catch(() => {}))
      })
      await parallel([...rows.values()].filter(r=>r.kind==='page' && r.chain.at(-1)?.status===200),3,async row=>{
        const page = await ctx.newPage()
        try {
          await page.goto(site+row.path,{waitUntil:'load',timeout:20000})
          await page.waitForFunction(()=>!!document.querySelector('#__nuxt')?.__vue_app__ && !document.querySelector('#__nuxt [data-v-app] .error-page'),null,{timeout:6000})
          await page.waitForFunction(() => !document.title.startsWith('404 -') && document.querySelector('link[rel=canonical]'),null,{timeout:3000})
          const toggle = page.locator('.mobile-nav-toggle').first()
          if (width === 390 && await toggle.isVisible()) await toggle.click({timeout:2500})
          inspect(await page.content(),row,true)
        } catch { problem(row.path,'浏览器渲染失败 '+width) } finally { await page.close() }
      })
      console.log('Chrome',width,rows.size)
      await ctx.close()
      await drain()
    }
  } finally { await browser.close() }
}
for (const [source,path,id] of anchors) {
  if (!rows.get(path)?.ids?.some(value => value === id || encodeURIComponent(value) === id)) problem(source,'请核对锚点 '+path+'#'+id,'warning')
}
for (const r of rows.values()) {
  delete r.ids
  delete r.checked
  for (const alt of r.languages || []) {
    if (!rows.get(alt?.slice(site.length))?.languages?.includes(site+r.path)) problem(r.path,'语言链接缺少回链')
  }
}
const thirdParty = []
if (crawl && !process.argv.includes('--skip-external')) await parallel([...external],5,async ([url,source])=>{
  let status=0
  try { status=(await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(6000)})).status } catch {}
  thirdParty.push({url,source,status})
  if (!status || status>=400) problem(source,'外部引用待核实 '+new URL(url).hostname,'warning')
})
const unique = [...new Set(issues.map(i=>JSON.stringify(i)))].map(i=>JSON.parse(i))
const errors = unique.filter(i=>i.level==='error').length
const summary = { origin, sitemap:sitemap.size, urls:rows.size, errors, warnings:unique.length-errors,
  pages: [...rows.values()].filter(r=>r.kind==='page').length, external: thirdParty.length,
  checked: [...rows.values()].filter(r=>r.chain.length).length, maps: [...maps] }
mkdirSync(folder,{recursive:true})
writeFileSync(folder+'/'+mode+'.json',JSON.stringify({summary,issues:unique,urls:[...rows.values()],thirdParty},null,2))
writeFileSync(folder+'/'+mode+'.md',['# LVYV 网址检查','',origin,'','Sitemap 列出 '+sitemap.size+' 个地址，共检查 '+rows.size+' 个地址，发现 '+errors+' 个错误。','',...unique.map(i=>'- '+i.level+' '+i.path+' '+i.reason),'','## 网址清单','',...[...rows.values()].map(r=>'- '+r.chain.map(c=>c.status+' '+c.path).join(' → '))].join('\n')+'\n')
console.log(summary)
if(errors) process.exitCode = 1
