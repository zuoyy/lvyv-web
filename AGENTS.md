# 仓库协作指南

## 分支、提交与 PR
- 日常开发默认零 PR：开始任务前同步 `origin/dev`，在 `dev` 分支本地完成验证（必要时先经 `bot:Reviewer` 本地背靠背审查 Pass），形成干净、可单独 `git revert` 的原子中文 `git commit`，直接推送 `origin/dev`。
- 未经主人明确授权，严禁直推或合并生产主干 `main`、严禁强推历史（`--force`）、严禁擅自创建 PR。
- 所有 `git commit` 信息、审查说明，以及仅在主人明确要求建 PR 时的 PR 标题、描述与评论，统一使用简体中文（专有名词、代码标识符、路径与命令除外）。
- 修复 Bug 时增加最小回归验证；只改相关文件，提交前检查 `git status`。
- 涉及 UI 的改动必须启动本地预览，用浏览器截取改动前、改动后的 Before / After 对比图验收；禁止只用文字说明而不实际预览验收。

## 环境与常用命令
- 使用 Node.js `25.9.0`（`.node-version`；范围 `>=24.11 <26`）和 npm `11.12.1`（`package.json`）。依赖以 `package-lock.json` 为准。
- 安装：`npm ci`。开发：`npm run dev`，默认 `http://localhost:18743`；临时端口可用 `npm run dev -- --port <端口>`。
- 后端联调：本地 `lvyv-server` 默认监听 `127.0.0.1:8088`；开发 Nitro 将 `/web-api` 转发到后端。
- 类型检查：`npm run typecheck`；测试：`npm run test:luxury`、`npm run test:share`；生产构建：`npm run build`；静态生成：`npm run generate`；构建产物预览：`npm run preview`，默认 `http://localhost:3000`。
- `package.json` 未配置 lint、格式检查或独立测试总命令；不要假定存在 `npm run lint`。

## 技术与代码约定
- Nuxt `4.5.0`、Vue `3.5.40`、TypeScript `5.9.3`；主要依赖包括 Font Awesome Vue `3.0.5`、Font Awesome 图标 `6.4.0`、`sanitize-html` `2.18.2`、`qrcode` `1.5.4` 和 `sass-embedded` `1.100.0`（版本取自 lockfile）。
- 页面位于 `app/pages/` 并按文件路径路由；组件、布局、中间件、插件、组合式函数分别维护在 `app/components/`、`app/layouts/`、`app/middleware/`、`app/plugins/`、`app/composables/`。共享前后端逻辑放 `shared/`，Nitro API 放 `server/`。
- 使用 Nuxt `useFetch` / `useAsyncData` 保持 SSR 数据请求与 hydration 一致；复用 `useMemberAuth`、`useApi`、`useContentApi` 等封装。认证令牌经 Cookie 管理；客户端/服务端请求基址分别遵循公共 API 配置和服务端内容 API 配置。
- Nuxt/Nitro 按路由混合渲染：部分页面预渲染/静态生成，FAQ 内容页由 Node SSR 提供，动态会员、结账等路由不预渲染。调整 `nuxt.config.ts` 的 `routeRules` 或预渲染列表时，核对对应部署路径与缓存行为。
- 状态使用 Nuxt `useState`、Cookie 和组合式函数；未配置 Pinia。未配置 Tailwind/UnoCSS 或专门 UI 组件库；界面主要使用原生 CSS，依赖 CSS 变量、全局样式和 `sass-embedded`，图标使用 Font Awesome。沿用页面/组件现有样式范围与设计变量，字体从 `@fontsource/*` 引入。

## 环境变量与安全
- `.env` 被 `.gitignore` 忽略；本地 `.env*` 仅用于开发配置。禁止提交密钥、令牌或真实凭证；文档只写变量名和用途。
- `NUXT_CONTENT_API_BASE`：服务端内容/API 基址及开发代理目标；默认 `http://127.0.0.1:8088/web-api`。
- `NUXT_PUBLIC_API_BASE`：客户端可见的 API 前缀；默认 `/web-api`，不得放密钥。
- `NUXT_PREVIEW_SECRET`（若启用）：服务端预览鉴权密钥，仅通过运行环境注入。

## 关键配置
- 依赖与脚本：`package.json`、`package-lock.json`；运行时、代理、渲染和全局 CSS：`nuxt.config.ts`；TypeScript 项目引用：`tsconfig.json`。
- Node 版本：`.node-version`；本地启动和部署说明：`README.md`；Nginx 站点配置：`web.conf`。
