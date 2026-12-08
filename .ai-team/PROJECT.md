# lvyv-web 项目上下文

## 1. 项目定位与技术栈

`lvyv-web` 是 **Lvyv 旅遇** 官网前端与内容 SSR 服务仓库，采用 **静态预渲染（`nuxt generate`）+ Nuxt Node SSR（`nuxt build`）混合部署** 架构：普通营销/合规页面由 Nginx 静态托管，FAQ 内容中心、动态商品/活动/认证页面以及站点地图由本机 Nuxt Node SSR 提供。

### 核心版本（以 `package.json`、`package-lock.json`、`.node-version` 为准）

| 组件 | 版本 / 约束 |
| --- | --- |
| Node.js | `25.9.0`（`.node-version`）；`engines`: `>=24.11 <26` |
| npm | `11.12.1`（`packageManager`） |
| Nuxt | `4.5.0`（`^4.5.0`，`compatibilityDate: '2026-07-18'`） |
| Vue | `3.5.40` |
| Vue Router | `5.2.0` |
| Nitro (`nitropack`) | `2.13.4` |
| Vite | `8.1.5` |
| TypeScript | `5.9.3`（`^5.9.3`） |
| vue-tsc | `3.3.8`（`^3.3.7`） |
| Sass | `sass-embedded ^1.100.0` |

主要运行时依赖：`@fontsource/*`、`@fortawesome/*`、`sanitize-html ^2.18.2`、`qrcode ^1.5.4`、`country-region-data ^4.1.0`；开发图像处理依赖 `sharp ^0.34.4`。

## 2. 目录结构速览

```text
lvyv-web/
├── app/                     # Nuxt 4 应用源码（客户端 + SSR 渲染）
│   ├── app.vue              # 根组件
│   ├── assets/              # 全局样式（fonts.css / style.css / design-overrides.css）与生成资源
│   ├── components/          # 页面与业务公共组件
│   ├── composables/         # 领域组合式逻辑（会员认证、电商/支付、内容、SEO、推广归因、许愿单等）
│   ├── data/                # 静态站点配置与展示数据
│   ├── layouts/             # 页面布局
│   ├── middleware/          # 路由中间件（luxury-site.global.ts、member-auth.ts）
│   ├── pages/               # 文件系统路由（首页、城市、商品、结账/订单/支付、收款、活动、会员、多语言 FAQ、合规页等）
│   ├── plugins/             # Nuxt 插件
│   └── utils/               # 前端工具（OceanPayment 嵌入式适配、钱包交互、支付文案、国家列表等）
├── server/                  # Nitro 服务端扩展
│   ├── middleware/          # login-privacy.ts（登录隐私清洗）、luxury-site.ts（高奢域名边界控制）
│   ├── plugins/             # home-resource-hints.ts
│   ├── routes/              # /check、/orders/:orderNo/pay POST、/r/:linkCode、/robots.txt、/sitemap.xml 及 /sitemaps/*.xml
│   └── utils/               # seoSitemap.ts
├── shared/                  # 前后端共享纯工具模块
│   └── utils/               # activityLocale / activityShare / chinaDate / encounterProducts / luxurySite / seoJson
├── scripts/                 # 自动化测试脚本（test-*.mjs）与资源/CMS 工具脚本
├── public/                  # 静态直出资源（images/、videos/、fonts/、vendor/、.well-known/、llms.txt、favicon.ico 等）
├── deploy/                  # 部署服务单元（lvyv-web-ssr.service）
├── web.conf                 # 生产 Nginx 配置（lvyv.com / www.lvyv.com / luxury.lvyv.com）
├── nuxt.config.ts           # Nuxt/Nitro 路由规则、预渲染、代理与运行时配置
├── tsconfig.json            # 引用 .nuxt/tsconfig.{app,server,shared,node}.json
└── .node-version            # 固定 Node 版本（25.9.0）
```

## 3. 分支与协作规范

- **基线分支**：默认统一基于 `origin/dev`（或同步后的本地 `dev`）切出功能/修复分支。
- **禁止从 `main` 切分支**：所有日常研发均以 `dev` 为基线。
- **推送与合并约束**：未经用户明确确认，严禁 `git push` 推送远端、严禁直接合并到 `dev` 或 `main`、严禁自行创建 PR。

## 4. 本地启动与端口

- **依赖安装**：`npm ci`（`postinstall` 自动执行 `nuxt prepare`）
- **本地开发启动**：`npm run dev`
- **默认端口**：`18743`（固定配置于 `nuxt.config.ts` 的 `devServer: { port: 18743 }`，默认访问 `http://localhost:18743`）
- **临时切换端口**：`npm run dev -- --port <端口号>`
- **本地 API 代理**：Nitro `devProxy` 将 `/web-api` 代理至 `NUXT_CONTENT_API_BASE`（未设置时默认 `http://localhost:8088/web-api`，对接本地 `lvyv-server`）。

## 5. 构建、类型检查与测试命令

### `package.json` 脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动本地开发服务（端口 `18743`） |
| `npm run typecheck` | 运行 `nuxt typecheck` |
| `npm run build` | 构建 SSR 服务端产物（`.output/server`）与资源（`.output/public`） |
| `npm run generate` | 预渲染静态站点产物（`.output/public`） |
| `npm run preview` | 本地预览构建产物 |
| `npm run test:luxury` | `node --test scripts/test-luxury-site.mjs`（需先执行 `npm run build`） |
| `npm run test:share` | `node --test scripts/test-activity-share.mjs` |
| `npm run optimize:images` | `node scripts/optimize-images.mjs`（生成多规格 WebP 静态图） |

### `scripts/` 测试与工具脚本

1. **直接可执行的 `node --test` 单元测试**（无需预先 `npm run build`）：
   - `node --test scripts/test-activity-share.mjs`
   - `node --test scripts/test-bundle-checkout.mjs`
   - `node --test scripts/test-login-form.mjs`
   - `node --test scripts/test-member-auth.mjs`
   - `node --test scripts/test-oceanpayment-bridge.mjs`
   - `node --test scripts/test-oceanpayment.mjs`
   - `node --test scripts/test-order-list.mjs`
   - `node --test scripts/test-payment-resume.mjs`
   - `node --test scripts/test-quotations.mjs`
   - `node --test scripts/test-referrals.mjs`
   - `node --test scripts/test-wallet-interaction.mjs`
2. **依赖 `.output/server/index.mjs` 的 SSR 集成测试**（需先运行 `npm run build`）：
   - `node --test scripts/test-faq-seo.mjs`
   - `node --test scripts/test-luxury-site.mjs`（等同 `npm run test:luxury`）
3. **独立断言测试脚本**（未使用 `node:test`，直接用 `node` 执行）：
   - `node scripts/test-wish-cities.mjs`
4. **维护工具脚本**：
   - `scripts/optimize-images.mjs`：首页/认证大图转多尺寸 WebP（`npm run optimize:images`）
   - `scripts/convert-curated-webp.mjs`：首页精选图转换 WebP
   - `scripts/export-faq-to-cms.mjs`：从旧静态 FAQ 生成幂等 CMS SQL 补丁

## 6. 部署文件与环境变量

### 仓库内部署相关文件

- `web.conf`：Nginx 虚拟主机配置，涵盖 `lvyv.com`（301 跳 `www.lvyv.com`）、`www.lvyv.com`（静态托管 `/usr/share/nginx/web` + SSR 反代 `127.0.0.1:3001` + 后端 `/web-api/` 与 `/r/` 反代）及 `luxury.lvyv.com`（受限域名，根路径 302 跳主站，其余路径返回 404/410）。
- `deploy/lvyv-web-ssr.service`：SSR 服务 `systemd` 单元文件，以 `nginx` 用户运行 `/var/www/lvyv-web/current/server/index.mjs`，监听 `127.0.0.1:3001`。
- 健康检查接口：`GET /check`（`server/routes/check.get.ts`，生产本机通过 `http://127.0.0.1:3001/check` 探活）。
- 注：`README.md` 提及的发布脚本 `deploy/deploy-web.sh` 与 `deploy/deploy-ssr.sh` 不在当前代码仓库内，变更静态资源/SSR/全局配置时按 `README.md` 约定在发布环境对应执行。

### 关键环境变量（仅列名称与用途）

| 变量名 | 作用域 | 用途 |
| --- | --- | --- |
| `NUXT_CONTENT_API_BASE` | 服务端 / Nitro | SSR 请求后端内容与业务接口基址，同时用于本地 `devProxy` 目标地址（本地默认 `http://127.0.0.1:8088/web-api`） |
| `NUXT_PUBLIC_API_BASE` | 服务端 + 客户端 | 浏览器端请求 API 的公共前缀（默认 `/web-api`） |
| `NUXT_PREVIEW_SECRET` | 服务端（`runtimeConfig.previewSecret`） | 服务端内容预览鉴权密钥（仅在运行环境注入，禁止入库） |
| `NITRO_HOST` / `NITRO_PORT` | 服务端（`systemd`） | Nitro SSR 监听地址与端口（生产默认 `127.0.0.1` / `3001`） |
| `HOST` / `PORT` | 服务端（手动启动） | 手动运行 `node .output/server/index.mjs` 时的监听地址与端口 |
| `NODE_ENV` | 服务端 | Node 运行模式标识（生产为 `production`） |
