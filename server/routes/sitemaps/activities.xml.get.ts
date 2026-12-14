import { activityPath, MAIN_SITE_ORIGIN } from '../../../shared/utils/luxurySite'

export default defineEventHandler(async event => {
  const codes = await loadActivityCodes(event)
  if (!codes.size) throw createError({ statusCode: 404, statusMessage: 'No indexable activities' })
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  const xml = Array.from(codes, code => `<url><loc>${MAIN_SITE_ORIGIN}${activityPath(code)}</loc></url>`).join('')
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xml}</urlset>`
})
