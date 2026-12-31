import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import test from 'node:test'
import { faqIndexable, faqPath } from '../shared/utils/faqSeo.ts'
import { encounterSitemapPaths } from '../shared/utils/encounterProducts.ts'
import { productCatalogErrorStatus } from '../shared/utils/productCatalogError.ts'
import { signatureLandingPath, signatureRoutes } from '../app/utils/citiesPage.ts'

const retired = ['xian', 'chengdu', 'chongqing', 'chongqin']
test('城市总页保留，旧页面、别名、目录链接和站点地图同步下线', () => {
  const xml = readFileSync('server/routes/sitemaps/static.xml.get.ts','utf8')
  assert.match(xml, /path: '\/cities'/)
  for (const slug of retired) {
    const path = '/cities/' + slug
    assert.equal(existsSync('app/pages'+path+'.vue'),false)
    assert.ok(!xml.includes(path))
    const route = signatureRoutes[0]
    assert.equal(signatureLandingPath(route,{productCode:route.code,lowestPrice:1,landingPath:path}),'/product/'+route.slug)
  }
})
test('商品目录只输出已实现的公开规范网址', () => {
  const paths = ['/cities/xian','/product/china-sim','/product/china-sim','/checkout','/product/unknown','/product/china-sim?utm_source=ads','/campaigns/christmas','https://example.com']
  assert.deepEqual(encounterSitemapPaths(paths.map(landingPath=>({landingPath}))),['/product/china-sim'])
})
test('商品明确不存在映射为 404，上游故障映射为 503', () => {
  assert.equal(productCatalogErrorStatus({ code: 1005000000 }), 404)
  assert.equal(productCatalogErrorStatus({ statusCode: 404 }), 404)
  assert.equal(productCatalogErrorStatus({ data: { code: 1005000000 } }), 404)
  assert.equal(productCatalogErrorStatus({ cause: { statusCode: 404 } }), 404)
  assert.equal(productCatalogErrorStatus({ status: 503 }), 503)
  assert.equal(productCatalogErrorStatus({ response: { status: 502 } }), 503)
  assert.equal(productCatalogErrorStatus(new TypeError('network failure')), 503)
  assert.equal(productCatalogErrorStatus(new Error('timeout')), 503)
})
test('FAQ 文章按目标语言分类并排除不可索引的翻译', () => {
  const item = {categoryKey:'旅行',contentKey:'guide'}
  assert.equal(faqPath('zh',item), '/zh/faq/%E6%97%85%E8%A1%8C/guide')
  assert.equal(faqIndexable('zh',item),true)
  assert.equal(faqIndexable('zh',{...item,indexable:false}),false)
  assert.equal(faqIndexable('zh',{...item,canonicalUrl:'https://www.lvyv.com/en/faq/travel/guide'}),false)
})
test('公开静态入口和私有路由壳相互隔离',()=>{
  const config = readFileSync('web.conf','utf8')
  assert.match(config,/try_files \$uri\/index\.html \$uri\.html =503/)
  assert.doesNotMatch(config,/try_files .*\/200\.html/)
  assert.match(config,/location = \/cities\/_payload.json/)
  for (const path of ['/wish/create', '/wish/create/', '/wish/my', '/wish/my/']) {
    assert.ok(config.includes(`location = ${path} { return 301 /wish$is_args$args; }`))
  }
  assert.match(config,/location = \/faq\/ \{ return 302 \/en\/faq\/\$is_args\$args;/)
  assert.match(config,/if \(\$request_method = POST\) \{ return 303 \$uri;/)
})
test('404 桌面和移动导航与首页访客入口一致', () => {
  const layout = readFileSync('app/layouts/default.vue', 'utf8')
  const promotions = readFileSync('app/composables/useHomePromotions.ts', 'utf8')
  const header = readFileSync('public/not-found.html', 'utf8').split('<header>')[1].split('</header>')[0]
  const homeNav = layout.match(/<nav class="nav-links">([\s\S]*?)<\/nav>/)[1]
  const links = [...homeNav.matchAll(/:to="sitePath\('([^']+)'\)"[^>]*>([^<]+)<\/NuxtLink>/g)].map(([, path, label]) => [path, label])
  const menus = [...header.matchAll(/<nav [^>]*>([\s\S]*?)<\/nav>/g)]
  assert.ok(links.length > 0)
  assert.equal(menus.length, 2)
  for (const [, menu] of menus) {
    assert.deepEqual([...menu.matchAll(/href="([^"]+)">([^<]+)<\/a>/g)].map(([, path, label]) => [path, label]), links)
  }
  const simUrl = promotions.match(/export const chinaSimCampaignUrl = '([^']+)'/)[1]
  assert.ok(header.includes('href="' + simUrl + '"'))
  assert.equal(header.match(/href="\/login\/"/g).length, 2)
  assert.equal(header.match(/href="\/wish">Start Your Wish/g).length, 2)
})
test('404 的标题、正文和导航使用随 HTML 提供的字体，不依赖额外的字体请求', () => {
  const html = readFileSync('public/not-found.html', 'utf8')
  const faces = [...html.matchAll(/@font-face\s*\{([^}]+)\}/g)]
  assert.equal(faces.length, 5)
  for (const [, face] of faces) {
    const src = face.match(/src:\s*url\('data:font\/woff2;base64,([^']+)'\)/)
    assert.ok(src)
    assert.equal(Buffer.from(src[1], 'base64').toString('ascii', 0, 4), 'wOF2')
    assert.match(face, /font-display:\s*block/)
  }
})
test('旅游服务请求表单不注入重复 H1，发现文件包含核心入口', () => {
  const engine = readFileSync('app/components/travel-services/form/engine.js', 'utf8')
  assert.doesNotMatch(engine, /<h1\b/i)
  const llms = readFileSync('public/llms.txt', 'utf8')
  for (const url of ['https://www.lvyv.com/cities', 'https://www.lvyv.com/encounters', 'https://www.lvyv.com/wish', 'https://www.lvyv.com/about', 'https://www.lvyv.com/en/faq/']) {
    assert.ok(llms.includes(url), url)
  }
})
const origin = process.env.SEO_ORIGIN
test('预发布 HTTP 状态、参数、错误页和隐私策略', {skip: !origin}, async()=>{
  const request = path => fetch(origin+path,{redirect:'manual'})
  for (const path of ['/', '/cities','/about','/product/china-sim','/wish','/terms','/intellectual-property-rights','/en/faq/','/zh/faq/','/zh/faq/category-1/welcome']) {
    const response = await request(path)
    assert.equal(response.status,200,path)
    assert.ok((await response.text()).includes('rel="canonical" href="https://www.lvyv.com'+path+'"'),path)
  }
  for (const path of ['/seo-not-a-real-page','/health/services','/stories/','/cities/unknown',...retired.flatMap(slug=>['','/','/index.html','?x=1'].map(s=>'/cities/'+slug+s))]) {
    const response = await request(path)
    assert.equal(response.status,404,path)
    assert.match(await response.text(),/href="\/cities"/)
  }
  if (process.env.SEO_TRANSITION === '1') {
    const response = await request('/cities/?utm_source=test')
    assert.equal(response.status,200)
    assert.match(response.headers.get('cache-control'),/no-store/)
    assert.ok((await response.text()).includes('rel="canonical" href="https://www.lvyv.com/cities"'))
  } else {
    const response = await request('/cities/?utm_source=test')
    assert.equal(response.status,301)
    assert.equal(new URL(response.headers.get('location'),origin).search,'?utm_source=test')
    assert.equal(new URL(response.headers.get('location'),origin).pathname,'/cities')
  }
  for (const [from,to,status] of [['/cities/index.html','/cities',301], ...['/wish/create', '/wish/create/', '/wish/my', '/wish/my/'].map(path => [path, '/wish', 301]), ['/faq','/en/faq/',302],['/faq/','/en/faq/',302],['/en/faq','/en/faq/',301],['/zh/faq','/zh/faq/',301],['/en/faq/category-1/welcome/','/en/faq/category-1/welcome',301],['/product/beijing-china-ritual/','/product/beijing-china-ritual',301]]) {
    const response = await request(from+'?utm_source=test')
    assert.equal(response.status,status,from)
    const target = new URL(response.headers.get('location'),origin)
    assert.equal(target.pathname+target.search,to+'?utm_source=test')
  }
  for (const path of ['/product/beijing-unknown','/activity/invalid','/en/faq/category-1/invalid/']) {
    assert.equal((await request(path)).status,404,path)
  }
  const conflict = '/activity/act_1791877273432_19a8f1c3'
  const activity = await request(conflict)
  if (activity.status !== 404) {
    assert.equal(activity.status, 200)
    assert.ok((await activity.text()).includes('rel="canonical" href="https://www.lvyv.com'+conflict+'"'))
  }
  assert.match((await request('/cities/_payload.json')).headers.get('content-type'),/json/)
  if (new URL(origin).hostname === '127.0.0.1') {
    for (const path of ['/profile','/login','/orders','/payment/result','/checkout','/auth/google/callback','/collect/test']) {
      const r = await request(path)
      assert.equal(r.status,200,path)
      assert.match(r.headers.get('cache-control'),/no-store/)
      assert.match(r.headers.get('x-robots-tag'),/noindex/)
    }
    const post = await fetch(origin+'/payment/result',{method:'POST',redirect:'manual'})
    assert.equal(post.status,303)
  }
})
