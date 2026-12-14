// 仅处理公开内容入口，避免改变认证、支付回调和资源请求的语义。
export default defineEventHandler(event => {
  if (!['GET', 'HEAD'].includes(event.method)) return
  const { pathname, search, hostname } = getRequestURL(event)
  if (hostname === 'luxury.lvyv.com') return
  if (/^\/faq\/?$/.test(pathname)) return sendRedirect(event, '/en/faq/' + search, 302)
  if (/^\/(en|zh)\/faq$/.test(pathname)) return sendRedirect(event, pathname + '/' + search, 301)
  if (/^\/(?:product\/[a-z0-9-]+|activity\/[a-zA-Z0-9_-]+|luxury\/featured-routes|encounters|campaigns\/christmas)\/$/.test(pathname)) {
    return sendRedirect(event, pathname.slice(0, -1) + search, 301)
  }
})
