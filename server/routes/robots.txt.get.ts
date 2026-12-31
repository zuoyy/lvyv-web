import { LUXURY_HOST } from '../../shared/utils/luxurySite'

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  if (getRequestURL(event).hostname === LUXURY_HOST) {
    return [
      'User-agent: *',
      'Disallow: /',
      ''
    ].join('\n')
  }
  const publicRules = [
    'Allow: /',
    'Disallow: /login',
    'Disallow: /login/',
    'Disallow: /register',
    'Disallow: /register/',
    'Disallow: /auth/',
    'Disallow: /profile',
    'Disallow: /profile/',
    'Disallow: /email/',
    'Disallow: /admin/',
    'Disallow: /preview',
    'Disallow: /preview/',
    'Disallow: /web-api/',
  ]
  return [
    'User-agent: *',
    ...publicRules,
    '',
    'User-agent: OAI-SearchBot',
    'User-agent: ChatGPT-User',
    'User-agent: PerplexityBot',
    'User-agent: ClaudeBot',
    ...publicRules,
    '',
    'Sitemap: https://www.lvyv.com/sitemap.xml',
    ''
  ].join('\n')
})
