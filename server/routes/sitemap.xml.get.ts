export default defineEventHandler(async (event) => {
  // 无合格路线时省略子地图，数据源故障则向调用方明确返回 503。
  const activities = await loadActivityCodes(event)
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  const origin = 'https://www.lvyv.com'
  const sitemaps = [
    '/sitemaps/static.xml',
    '/sitemaps/products.xml',
    ...(activities.size ? ['/sitemaps/activities.xml'] : []),
    '/sitemaps/faq-en.xml',
    '/sitemaps/faq-zh.xml'
  ].map(path => `<sitemap><loc>${escapeXml(`${origin}${path}`)}</loc></sitemap>`)
  return `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemaps.join('')}</sitemapindex>`
})

function escapeXml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}
