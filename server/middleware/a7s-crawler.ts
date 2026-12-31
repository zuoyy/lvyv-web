import { defineEventHandler, getHeader } from 'h3'

const AUTOMATED =
  /bot|crawl|spider|slurp|scrap|fetch|preview|headless|python|curl|wget|http-?client|okhttp|axios|undici|go-http|java\/|ChatGPT|OpenAI|Claude|Anthropic|Perplexity|GoogleOther|Bytespider|meta-external|Mistral|cohere|DeepSeek/i
const ASSET = /\.(?:js|mjs|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|mp4|webm)$/i
const SIGNATURE_AGENT = /"https?:\/\/[^"]+"/i
const SKIP_PATH =
  /^\/(?:api(?:\/|$)|web-api(?:\/|$)|_nuxt(?:\/|$)|__nuxt_error(?:\/|$)|check(?:\/|$)|collect(?:\/|$)|orders(?:\/|$)|checkout(?:\/|$)|payment(?:\/|$)|login(?:\/|$)|register(?:\/|$)|referrals(?:\/|$)|auth(?:\/|$)|r(?:\/|$)|profile(?:\/|$)|badges(?:\/|$)|points(?:\/|$)|trips(?:\/|$)|email(?:\/|$)|\.env(?:\.|$)|\.git(?:\/|$)|wp-login\.php|wp-admin(?:\/|$)|xmlrpc\.php|phpmyadmin(?:\/|$))/i

function minimizeReferer(raw: string | undefined): string {
  if (!raw) return ''
  try {
    const parsed = new URL(raw)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.origin : ''
  } catch {
    return ''
  }
}

export default defineEventHandler((event) => {
  if (import.meta.prerender) return

  const key = process.env.A7S_SECRET_KEY
  if (!key) return

  const method = event.method
  if (method !== 'GET' && method !== 'HEAD') return

  const isPrefetch =
    /prefetch/i.test(getHeader(event, 'purpose') ?? '') ||
    /prefetch/i.test(getHeader(event, 'sec-purpose') ?? '')
  if (isPrefetch) return

  const rawUrl = event.node.req.url || '/'
  const pathname = rawUrl.split('?')[0] || '/'
  if (
    ASSET.test(pathname) ||
    SKIP_PATH.test(pathname) ||
    pathname.endsWith('/_payload.json')
  ) {
    return
  }

  const ua = getHeader(event, 'user-agent') ?? ''
  const sa = (getHeader(event, 'signature-agent') ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, 256)
  if (!AUTOMATED.test(ua) && !SIGNATURE_AGENT.test(sa)) return

  // 仅读取由外层反向代理无条件覆盖的单值客户端 IP 头，避免 X-Forwarded-For 伪造。
  const ipHeader = (process.env.A7S_TRUSTED_IP_HEADER || 'x-real-ip').trim().toLowerCase()
  const ip = getHeader(event, ipHeader)?.trim()
  const singleIp = ip && !ip.includes(',') && !/\s/.test(ip) ? ip : ''
  if (!singleIp) return

  const host = (getHeader(event, 'host') ?? '').split(',')[0]?.trim()
  if (!host) return

  const forwardedProto = (getHeader(event, 'x-forwarded-proto') ?? '')
    .split(',')[0]
    ?.trim()
    .toLowerCase()
  const proto = forwardedProto === 'http' || forwardedProto === 'https' ? forwardedProto : 'https'
  const referer = minimizeReferer(getHeader(event, 'referer'))
  const t = Math.floor(Date.now() / 1000)

  event.node.res.once('finish', () => {
    fetch('https://a7s.ai/api/collect', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        events: [
          {
            t,
            u: `${proto}://${host}${pathname}`,
            ua,
            ip: singleIp,
            r: referer,
            st: event.node.res.statusCode,
            ...(sa ? { sa } : {})
          }
        ]
      }),
      signal: AbortSignal.timeout(5000)
    })
      .then(async (res) => {
        if (!res.ok) console.warn('A7s', res.status, await res.text())
      })
      .catch(() => {})
  })
})
