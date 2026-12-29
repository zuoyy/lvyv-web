# LVYV 官网 SEO 发布与回滚

## 变更边界

主站公开静态页直接查找预渲染文件，目录名不再决定 URL。原来使用 `try_files $uri $uri/ /200.html`，其中目录命中会触发补斜杠。历史提交 `28bb8c4` 将最后的首页回退改成客户端路由壳，用于避免详情页刷新时加载首页。新版仅在已知业务路由使用该壳，普通未知页面返回有导航的 404。

保留 `/en/faq/` 和 `/zh/faq/`，通用入口 302 至前者。当前城市内容只有 `/cities` 总页，没有 `/cities/{city}` 子页；旧西安、成都、重庆及重庆拼写别名（含旧 HTML 版本）均已下线并明确返回 404，不重定向到内容不对应的总页。`/cities/` 仅规范化为 `/cities` 并保留查询参数。独立成都、西安行程属于有正文的静态旅行指南，列入 static.xml，套餐库存以预订端为准。商品地图按商品目录和已实现路由取交集。

旧心愿入口 `/wish/create`、`/wish/create/`、`/wish/my` 和 `/wish/my/` 均单跳 301 到有效的 `/wish`，查询参数保留；`/wish` 本身和静态资源不参与此重定向。

## 发布前

1. 记录旧 Nginx 配置、静态目录、SSR 版本、后端版本、数据库备份和欢迎邮件当前版本 ID。导出 Search Console 效果、链接及网页索引报告。确认旧城市没有新增等价接替页面。核查 CMS 公开文章和草稿中的旧城市目录，人工审阅非官方定制模板。
2. 在 lvyv-server 运行 `mvn -pl :lvyv-module-luxury,:lvyv-module-tour,:lvyv-module-mail,:lvyv-module-content -am test`。后端先行，验证 `GET /web-api/luxury/activity/sitemap/codes?after=` 返回业务码 200 与编码数组。使用最后一个编码继续请求，直到返回空数组。接口不可用会使主地图返回 503，禁止此时切换前端。
3. MySQL 8 中用同一连接执行 `db/mysql/patch-20261214-welcome-cities.sql`。记录结果中的 previous_version_id 和升级后 current_version_id。脚本仅为匹配的官方英语模板新增版本。重复执行应返回 upgraded=0。若首次返回 0，核实是否已更新、模板被定制或缺失，禁止强覆盖。已有库不要重新导入 data.sql 或整套 V1 种子。核对邮箱注册、Google 注册及旧参数排队消息渲染结果，确认 Explore Cities 指向 /cities。已发邮件保持原样。
4. 官网使用项目指定 Node 和 npm，准备 Chrome。指定可用的公开内容 API 后构建。先保存完整 SSR 输出，再在独立目录或工作区生成静态包，generate 会替换 .output。核查静态文件包含 not-found.html、200.html、cities/index.html 及其 payload，移除发布目录中的旧城市 HTML 残留，保留 images/cities 下图片。

```sh
npm ci
npm run typecheck
npm run build
node --test scripts/test-{faq-seo,luxury-site}.mjs
node --test scripts/test-{cities-page,city-signature-experiences,encounter-reserved-products,travel-service-pages,christmas,login-form,member-auth,oceanpayment,oceanpayment-bridge,order-list,payment-resume,bundle-checkout,activity-share,wish-pool}.mjs
# 将 .output 作为 SSR 包归档后，再运行以下命令
npm run generate
npm run prepare:seo
git diff --check
```

## 两阶段切换

先将静态文件、SSR 和 Nginx 在预发布环境联调。两份配置都需 nginx -t 通过。将对应站点根路径和 SSR 上游映射到同一构建版本，保留旧哈希资源供存量客户端使用。通过后按相同顺序发布。

1. 使用生成的 `.output/seo-transition.conf`，旧斜杠入口与无斜杠入口均返回 200，Canonical 统一为无斜杠。清除边缘节点旧 301 与过期 HTML、Payload、Sitemap 缓存。检查旧浏览器缓存命中、无痕会话、多个边缘节点和日志。过渡期执行 `SEO_TRANSITION=1` 的检查。
2. 旧反向 301 缓存过期且验证无循环后，切换到 `web.conf`。此时 /cities/ 等旧目录地址应单跳 301 到无斜杠版本并保留查询参数。若仍有客户端循环，立即退到过渡配置。FAQ 两个首页不参与这个切换。
3. 以真实预发布地址替换示例端口。生产复核仅使用官网公开入口，不向真实支付、认证、订阅接口发送测试请求。

```sh
export SEO_ORIGIN=http://127.0.0.1:17810
SEO_TRANSITION=1 SEO_REPORT_DIR=.output/audit-transition npm run verify:seo
# 切换到最终配置后执行
SEO_REPORT_DIR=.output/audit-final npm run verify:seo
```

verify:seo 依次运行 test:seo、audit:seo、audit:links 和 audit:media。未设 SEO_ORIGIN 时网络审计默认读取官网，test:seo 跳过 HTTP 联测。仅在本地回环地址测试私有页面和模拟支付 POST。浏览器测试在隔离上下文使用官网域名，将预发布请求转发至指定环境。Chrome 关闭第三方、非 GET 和敏感请求，图片与字体另做 HTTP 检查。单独运行 audit:media 前需要同目录的 links.json。分别归档各阶段的 JSON 和 Markdown。

主地图或应有子地图失效、异常跳转、站内非 200、Canonical 冲突、索引策略错误、浏览器异常和核心资源异常均通过非零退出码阻断该命令。上线流水线需将其设为必过步骤。外部网站、过长标题和缺少可索引正文的存量活动单独复核。活动地图只纳入已发布、在产品列表可见、已有非图片正文、编码和分享标题有效的路线，按语言和完整正文哈希去重。当前表没有独立搜索授权或到期字段，运营需核对公开资格、过期状态和正文完整性。无合格路线时主索引省略活动子地图，单独访问该子地图返回 404。上游故障返回服务错误。补充真实行程文字并审核后再次核验活动地图。

## 回滚

- 跳转异常先恢复过渡配置，清理错误跳转缓存并复测。静态和 SSR 如需回滚应一起切换到同一归档版本，保留旧城市 404 与私有页保护，复核旧版页面对已下线路径的引用。先回滚依赖新接口的前端，再考虑回滚后端。
- 模板回滚时在同一 MySQL 会话设置 `@previous_version_id` 和 `@deployed_version_id` 为发布时记录的两个主键，再执行 `db/mysql/rollback-20261214-welcome-cities.sql`。仅当前指针及版本标识都匹配时切换。restored=0 时核实后续编辑。旧模板会恢复旧按钮文案，保留新版后端可让旧按钮继续访问城市总页。不删除版本、邮件历史或队列。
- 生产复测通过后再提交 `/sitemap.xml`。检查 /cities、两个语言入口及文章代表页、独立行程、商品和活动的实时抓取。Google 选择的规范网址应在重新抓取后的索引报告核实。对已修复软 404 再发起验证，保留预期的删除与兼容跳转记录。
- 从实际发布日算起，第 7 天检查抓取、跳转和 5xx，第 14 天检查重复页、软 404 和 Google 规范地址，第 28 天按同长度区间比较点击、展示、有效索引及旧城市流量变化。单独记录已删除页面和季节性活动，不以所有未索引数归零作为目标。
