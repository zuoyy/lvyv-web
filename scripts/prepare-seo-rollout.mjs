import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

// 从最终配置提取同一组静态路径，避免维护两份完整的生产配置。
const config = readFileSync('web.conf', 'utf8')
const alias = String.raw`(/index\.html|\.html|/)$ {`
const rules = config.split('\n').filter(line => line.endsWith(alias))
if (rules.length !== 1) throw new Error('未找到唯一的公开静态页面规则')
const rule = rules[0]
const transition = rule.slice(0, -alias.length) + `/$ {
        root /usr/share/nginx/web;
        try_files /$1/index.html /$1.html =503;
        add_header Cache-Control "no-store, max-age=0" always;
    }
` + rule.replace('|/)$', ')$')
mkdirSync('.output', { recursive: true })
writeFileSync('.output/seo-transition.conf', config.replace(rule, () => transition))
