# 研发、测试与审查备忘录（MEMORY）

## 1. 环境与本地联调

- **Node 与包管理器**：遵循 `.node-version`（`25.9.0`，允许 `>=24.11 <26`）与 `npm@11.12.1`；切换环境可执行 `fnm use`。
- **本地端口**：开发服务固定端口 `18743`（`http://localhost:18743`），勿随意修改 `nuxt.config.ts` 的 `devServer.port`。
- **本地后端依赖**：`/web-api` 默认代理到 `http://localhost:8088/web-api`（`NUXT_CONTENT_API_BASE`），联调接口需先确认 `lvyv-server` 已在 `8088` 端口运行。

## 2. 现有测试脚本清单与注意点

- **无需构建即可运行的 `node --test` 脚本（11 个）**：
  - `scripts/test-activity-share.mjs`（`npm run test:share`）
  - `scripts/test-bundle-checkout.mjs`
  - `scripts/test-login-form.mjs`
  - `scripts/test-member-auth.mjs`
  - `scripts/test-oceanpayment-bridge.mjs`
  - `scripts/test-oceanpayment.mjs`
  - `scripts/test-order-list.mjs`
  - `scripts/test-payment-resume.mjs`
  - `scripts/test-quotations.mjs`
  - `scripts/test-referrals.mjs`
  - `scripts/test-wallet-interaction.mjs`
- **需先执行 `npm run build` 的 SSR 集成测试（2 个）**：
  - `scripts/test-faq-seo.mjs`（会启动 `.output/server/index.mjs`）
  - `scripts/test-luxury-site.mjs`（`npm run test:luxury`，会启动 `.output/server/index.mjs`）
- **独立断言脚本（1 个，非 `node:test`）**：
  - `node scripts/test-wish-cities.mjs`（直接执行断言并打印 `PASS`）
- **提交前建议检查**：变更 TypeScript/Vue 代码时执行 `npm run typecheck` 并运行受影响模块的对应测试脚本。

## 3. SSR、构建与缓存注意点

- **内联样式与 Nuxt 4.5 Manifest Hack**：`nuxt.config.ts` 开启 `features.inlineStyles: true`，并在 `build:manifest` 钩子中清空 `FaqDocumentShell` chunk 的重复 `css` 依赖；升级 Nuxt 或重构 FAQ 壳组件时需回归验证首屏渲染。
- **双产物同步风险**：修改全局布局、全局 CSS、公共组件、依赖或 `nuxt.config.ts` 时，静态站点与 SSR 服务均受影响，发布时两套产物需同步更新。
- **静态壳页面的响应头不能只写 `nuxt.config.ts`**：`/checkout`、`/orders`、`/payment`、`/collect/` 在生产由 Nginx 直接重写到 `/200.html`，不经过 Nitro；修改缓存或防索引策略时必须同步检查 `web.conf`。
- **禁止给 `/robots.txt` 加 Nitro 路径级 SWR**：`robots.txt` 依赖请求域名区分主站与 `luxury.lvyv.com`，路径级共享缓存会导致域名策略互相污染。
- **合规页与关键预渲染路由**：`nuxt.config.ts` 开启 `prerender.failOnError: true`，`/terms`、`/intellectual-property-rights`、`/encounters`、`/product/china-sim` 等路由必须维持可静态预渲染状态。

## 4. SEO、路由与域名审查点

- **下线/禁用路由状态码**：`/luxury/activity/**` 与 `/offers/**` 应保持 `410 Gone`；`/health/**`、`/care/**`、`/featured-routes/**` 及无参数的 `/activity` 应保持 `404` 且不落入 SPA `/200.html` 回退。
- **重定向规范**：`/china-sim` 301 到 `/product/china-sim`；`lvyv.com` 301 到 `www.lvyv.com`；推广短链 `/r/**` 由后端重定向归因且禁止缓存与索引。
- **发现与验证文件**：`/llms.txt`、`/.well-known/ard.json`、`/.well-known/apple-developer-merchantid-domain-association`、`google0bd531b83b2ce4f9.html` 必须保持原始 Content-Type 直出，不可被 SPA 回退拦截。

## 5. 支付与隐私安全审查点

- **支付结果可信源**：绝不信任浏览器回调参数或 3DS POST body 作为支付成功依据；POST 回调必须转 `303 GET` 后由后端接口轮询确认。
- **SDK 交互安全**：向 OceanPayment SDK 传参必须经 `paymentSdkData()` 深拷贝，防止 Vue Proxy 触发 `DataCloneError`；加载脚本必须通过 `trustedSdkUrl()` 校验；监听 `postMessage` 必须同时验证 `event.origin` 与 `event.source === iframe.contentWindow`。
- **高敏感页面与链接**：`/collect/[token]` 含高熵收款令牌，Nginx 必须维持 `access_log off`、`Cache-Control: no-store`、`Referrer-Policy: no-referrer`、`X-Robots-Tag: noindex, nofollow, noarchive`；`/login` 依赖 `server/middleware/login-privacy.ts` 清除历史 GET 凭证参数。
- **密钥禁令**：严禁在代码、测试或 `.ai-team/` 文档中写入任何真实密钥、Token、密码或生产敏感凭证。

## 6. Git 交付约束

- 始终从 `origin/dev`（或本地 `dev`）切出任务分支，禁止从 `main` 切分支。
- 未经用户明确指令，不执行 `git push`、不合并到 `dev`/`main`、不创建 PR。
