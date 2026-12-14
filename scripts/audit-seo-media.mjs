import { readFileSync, writeFileSync } from 'node:fs'
import { parseDocument, DomUtils } from 'htmlparser2'

// 仅探测由公开页面直接引用且无需签名的官网 OSS 静态资源。避免访问私有文档和带签名链接。
const folder = process.env.SEO_REPORT_DIR || '.output/audit'
const { summary, urls } = JSON.parse(readFileSync(folder + '/links.json', 'utf8'))
const origin = new URL(process.env.SEO_ORIGIN || 'https://www.lvyv.com').origin
if (origin !== summary.origin) throw new Error('请先对相同环境运行 audit:links')
const media = new Map()
const failures = []
const options = () => ({ redirect: 'manual', signal: AbortSignal.timeout(12000) })
async function each(items, task) {
  const next = items.values()
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (const item of next) await task(item)
  }))
}
await each(urls.filter(r => r.kind === 'page' && r.chain[0]?.status === 200), async ({path}) => {
  try {
    const response = await fetch(origin + path, options())
    if (!response.ok) throw new Error()
    const doc = parseDocument(await response.text())
    for (const node of DomUtils.findAll(n => ['img','source','video','meta'].includes(n.name), doc.children)) {
      const a = node.attribs
      for (const raw of [a.src, a.poster, a.property === 'og:image' && a.content]) {
        if (!raw) continue
        const url = URL.parse(raw)
        if (url?.origin !== 'https://lvyv-oss.oss-cn-beijing.aliyuncs.com' || url.search || url.username || url.password ||
            !/\.(?:webp|png|gif|jpe?g|avif|mp4|svg)$/i.test(url.pathname)) continue
        const href = url.origin + url.pathname
        if (!media.has(href)) media.set(href, { url: href, sources: [], status: 0 })
        const row = media.get(href)
        if (!row.sources.includes(path)) row.sources.push(path)
      }
    }
  } catch { failures.push(path) }
})
console.log('OSS', media.size)
await each(media, async row => {
  for (const method of ['HEAD','GET']) {
    try {
      const response = await fetch(row.url, { ...options(), method, headers: method === 'GET' ? { Range: 'bytes=0-1' } : {} })
      row.status = response.status
      await response.body?.cancel()
      if (response.ok && !response.headers.get('content-type')?.includes('text/html')) return
    } catch { row.status = 0 }
  }
  failures.push(row.url)
})
const result = { checked: media.size, failures, media: [...media.values()] }
writeFileSync(folder + '/media.json', JSON.stringify(result, null, 2))
writeFileSync(folder + '/media.md', ['# 官网 OSS 资源检查', '', '检查 ' + media.size + ' 个资源，异常 ' + failures.length + ' 项。', '',
  ...failures.map(value => '- 异常 ' + value), '', ...result.media.map(row => '- ' + row.status + ' ' + row.url)].join('\n') + '\n')
console.log('异常', failures.length)
if (failures.length) process.exitCode = 1
