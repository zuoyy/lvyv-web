# 架构与团队决策记录（DECISIONS）

按日期倒序记录 `lvyv-web` 已确认的工程规范与架构事实。

## 2026-12-08

### 1. Orca 默认工作区基线分支统一设为 `origin/dev`
- **决策**：所有功能开发、缺陷修复与文档初始化均基于 `origin/dev`（或同步后的本地 `dev`）切出独立分支，禁止从 `main` 切分支。
- **约束**：未经用户明确确认，不执行远端推送、不直接合并主分支、不创建 PR。

### 2. 本地开发服务端口固定为 `18743`
- **决策**：在 `nuxt.config.ts`（`devServer: { port: 18743 }`）与 `README.md` 中将本地开发端口固定为 `18743`（参考提交 `e71eb03`），避免与其他本地服务端口冲突。
- **例外**：临时并行调试可使用 `npm run dev -- --port <端口号>` 覆盖，不修改仓库默认配置。

## 既有核心架构事实（基线确认）

### 3. Nuxt 4 `app/` + `server/` + `shared/` 分层与静/动态混合渲染
- **事实**：基于 Nuxt `4.5.0` 采用 `app/`（前端与渲染页）、`server/`（Nitro 中间件/路由/插件）、`shared/`（纯工具复用）三层结构。
- **渲染拆分**：
  - 普通营销页与合规页（如 `/terms`、`/intellectual-property-rights`、`/product/china-sim`、`/encounters` 等）通过 `nuxt generate` 静态化，由 Nginx 托管并以 `/200.html` 作为客户端路由壳。
  - FAQ（`/faq/**`、`/en/faq/**`、`/zh/faq/**`）、商品动态页（`/encounters/**`、`/product/**`）、活动（`/activity/**`）、高奢路线（`/luxury/featured-routes/**`）、认证与邀请（`/login`、`/register`、`/referrals`）以及 SEO 路由由本机 `127.0.0.1:3001` Nuxt Node SSR 提供。
  - 静态资源 `/_nuxt/` 优先读取静态目录，缺失时回退 `@nuxt_ssr_asset`，保证静态页与 SSR 页的构建 hash 均可正常 hydration。

### 4. 多域名规范化与 `luxury.lvyv.com` 边界隔离
- **事实**：主站规范域名为 `https://www.lvyv.com`；裸域 `lvyv.com` 经 Nginx 301 重定向至 `www.lvyv.com`（保留 Apple Pay 域名验证与必要兼容路径）。
- **隔离**：`luxury.lvyv.com` 由 `web.conf` 与 `server/middleware/luxury-site.ts`、`app/middleware/luxury-site.global.ts` 协同控制：根路径 302 跳转主站、废弃路径 `/luxury/activity` 返回 `410`、其余未开放路径直接 `404` 且不回退 `/200.html`，并在 `robots.txt` 中禁止抓取。

### 5. OceanPayment 嵌入式支付集成与 3DS 安全回调模式
- **事实**：支付集成封装在 `app/utils/oceanpaymentEmbedded.ts`、`app/utils/walletInteraction.ts` 及 `/checkout`、`/orders/[orderNo]/pay`、`/payment/result`、`/collect/[token]` 等页面，支持 `CREDIT_CARD`、`GOOGLE_PAY`、`APPLE_PAY` 三种嵌入式通道。
- **安全边界**：
  - 仅加载白名单内的 OceanPayment 官方生产/沙箱 SDK URL，严格校验 `MessageEvent` 的 `origin` 与当前 `iframe.contentWindow`。
  - 3DS POST 回调由 `server/routes/orders/[orderNo]/pay.post.ts` 与 `web.conf` 统一转为 `303 GET`，丢弃浏览器回传结果数据，页面重定向后以服务端轮询结果为准。
  - Apple Pay 验证文件 `/.well-known/apple-developer-merchantid-domain-association`（兼容 `.txt`）直接以 `text/plain` 返回，避免域名跳转或 SPA 回退。

### 6. 多语言 FAQ、动态 Sitemap 与 AI 发现文件
- **事实**：
  - FAQ 支持英文与中文路径（`/en/faq/**`、`/zh/faq/**` 及按 `Accept-Language` 协商的 `/faq/**`），Nitro 配置 `swr: 60` 缓存。
  - Sitemap 由 `server/routes/sitemap.xml.get.ts` 动态输出索引，拆分 `/sitemaps/static.xml`、`/sitemaps/products.xml`（实时不缓存）、`/sitemaps/faq-en.xml`、`/sitemaps/faq-zh.xml`。
  - `robots.txt`（`server/routes/robots.txt.get.ts`）按访问域名动态输出，仅使用 HTTP 缓存而不走 Nitro 路径级 SWR，防止主站与 `luxury.lvyv.com` 响应串扰。
  - 静态提供 `/llms.txt` 与 `/.well-known/ard.json`（及 `/ai-catalog.json` 兼容入口）供检索与 AI 目录发现。
