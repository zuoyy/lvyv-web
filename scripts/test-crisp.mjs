import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  crispMemberCommands,
  crispMemberPayload,
  crispBottomAvoidance,
  createCrispController,
  createCrispPush,
  createCrispSyncState,
  crispSessionLoaded,
  crispSessionResetStarted,
  isCurrentCrispRequest,
  isCrispLauncherVisible,
  normalizeCrispWebsiteId,
  nextCrispRequestSequence,
  planCrispSync,
  shouldResetCrispSession
} from '../app/utils/crisp.ts'

test('配置默认值支持空字符串关闭并清理空白', () => {
  assert.equal(normalizeCrispWebsiteId('  site-id  '), 'site-id')
  assert.equal(normalizeCrispWebsiteId('   '), '')
  assert.equal(normalizeCrispWebsiteId(undefined), '')
  assert.equal(normalizeCrispWebsiteId(false), '')
  assert.equal(normalizeCrispWebsiteId(' false '), '')
  assert.equal(normalizeCrispWebsiteId(''), '')
  assert.equal(normalizeCrispWebsiteId(null), '')
})

test('会员资料只映射允许的 Crisp 字段', () => {
  assert.deepEqual(crispMemberPayload({ id: 42, email: 'a@example.com', firstName: 'A', lastName: 'Traveler', avatarUrl: 'https://cdn.example/avatar.jpg' }), {
    email: 'a@example.com', nickname: 'A Traveler', avatar: 'https://cdn.example/avatar.jpg', memberId: '42'
  })
  assert.deepEqual(crispMemberPayload({ id: ' 7 ', email: 'bad', nickname: '', avatarUrl: 'javascript:alert(1)' }), {
    memberId: '7'
  })
})

test('同一会员资料字段无变化时去重，字段变化时只生成对应命令', () => {
  const first = crispMemberPayload({ id: 1, email: 'a@example.com' })
  assert.deepEqual(crispMemberCommands(first, { ...first }), [])
  assert.deepEqual(crispMemberCommands(first, { ...first, nickname: 'New name' }), [['set', 'user:nickname', ['New name']]])
})

test('游客不 reset，登出和切换会员才 reset', () => {
  assert.equal(shouldResetCrispSession(false, null, null, undefined, undefined), false)
  assert.equal(shouldResetCrispSession(false, 'token', null, undefined, undefined), true)
  assert.equal(shouldResetCrispSession(true, 'token-a', 'token-b', '1', '2'), true)
  assert.equal(shouldResetCrispSession(true, 'token', 'token', '1', '1'), false)
})

test('同会员字段同步可比较，纯游客不会进入登出 reset', () => {
  const state = createCrispSyncState(null)
  assert.equal(shouldResetCrispSession(state.authenticatedSession, state.previousToken, null, undefined, undefined), false)
  const member = crispMemberPayload({ id: '9', email: 'member@example.com', nickname: 'Member' })
  state.syncedMember = member
  assert.equal(state.syncedMember?.email, 'member@example.com')
  assert.equal(state.syncedMember?.nickname, 'Member')
})

test('切号 reset 等待 session:loaded 才释放待同步资料', () => {
  const state = createCrispSyncState('token-a')
  state.authenticatedSession = true
  const next = crispMemberPayload({ id: 2, email: 'next@example.com' })
  state.lastLoadedSessionId = 'sess_1'
  crispSessionResetStarted(state, next)
  assert.equal(state.resetPending, true)
  assert.equal(state.syncedMember, null)
  assert.equal(state.resetFromSessionId, 'sess_1')
  assert.equal(crispSessionLoaded(state, 'sess_1'), null)
  assert.equal(state.pendingMember, next)
  assert.equal(crispSessionLoaded(state, 'sess_2'), next)
  assert.equal(state.resetPending, false)
})

test('切号过程中只保留最新待同步账号，登出会清除挂起账号', () => {
  const state = createCrispSyncState('token-a')
  const first = crispMemberPayload({ id: 1, email: 'first@example.com' })
  const second = crispMemberPayload({ id: 2, email: 'second@example.com' })
  planCrispSync(state, 'token-a', first)
  const switchResult = planCrispSync(state, 'token-b', second)
  assert.deepEqual(switchResult.commands, [['do', 'session:reset']])
  assert.equal(state.pendingMember, second)
  planCrispSync(state, null, null)
  assert.equal(state.pendingMember, null)
  assert.equal(crispSessionLoaded(state, 'sess_2'), null)
})

test('Crisp 队列被 l.js 替换后会员同步与登出 reset 都动态写入新运行时对象', () => {
  let queue = []
  const replaceQueue = createCrispPush(() => queue, value => { queue = value })
  const controller = createCrispController(replaceQueue, () => {}, 'token-a')
  controller.initialize()
  const listeners = new Map(queue.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  listeners.get('session:loaded')('sess_1')
  controller.sync('token-a', crispMemberPayload({ id: 'A', email: 'a@example.com' }))

  const runtimeCommands = []
  queue = { push(command) { runtimeCommands.push(command) } }
  controller.sync('token-b', crispMemberPayload({ id: 'B', email: 'b@example.com' }))
  assert.ok(runtimeCommands.some(command => command[0] === 'do' && command[1] === 'session:reset'))
  assert.equal(runtimeCommands.some(command => command[0] === 'set' && command[2]?.[0] === 'b@example.com'), false)
  listeners.get('session:loaded')('sess_2')
  assert.ok(runtimeCommands.some(command => command[0] === 'set' && command[2]?.[0] === 'b@example.com'))
  controller.sync(null, null)
  assert.equal(runtimeCommands.filter(command => command[0] === 'do' && command[1] === 'session:reset').length, 2)
})

test('切号先 reset，旧 session:loaded 不写入新账号，直到新会话加载后同步', () => {
  const commands = []
  const controller = createCrispController(command => commands.push(command), () => {}, 'token-a')
  controller.initialize()
  const onSessionLoaded = commands.find(command => command[0] === 'on' && command[1] === 'session:loaded')[2]
  onSessionLoaded('sess_1')
  controller.sync('token-a', crispMemberPayload({ id: 'A', email: 'a@example.com' }))
  const memberB = crispMemberPayload({ id: 'B', email: 'b@example.com' })
  const start = commands.length
  controller.sync('token-b', memberB)
  assert.deepEqual(commands[start], ['do', 'session:reset'])
  assert.equal(commands.slice(start + 1).some(command => command[0] === 'set' && command[2]?.[0] === 'b@example.com'), false)
  onSessionLoaded('sess_1')
  assert.equal(commands.slice(start + 1).some(command => command[0] === 'set' && command[2]?.[0] === 'b@example.com'), false)
  onSessionLoaded('sess_2')
  assert.ok(commands.slice(start + 1).some(command => command[0] === 'set' && command[2]?.[0] === 'b@example.com'))
})

test('先隐藏原生入口；SDK 就绪前可排队打开，关闭后恢复入口和层级', () => {
  const commands = []
  let queue = commands
  let chatActive = false
  let chatOpening = false
  const push = createCrispPush(() => queue, value => { queue = value })
  const controller = createCrispController(push, active => { chatActive = active }, null, state => { chatOpening = state.opening })
  controller.initialize()
  controller.initialize()
  assert.deepEqual(commands.slice(0, 3), [['do', 'chat:close'], ['do', 'chat:hide'], ['config', 'container:index', [1050]]])
  assert.equal(commands.filter(command => command[0] === 'on').length, 4)
  const handlers = new Map(commands.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  assert.equal(isCrispLauncherVisible(621, chatActive, chatOpening), true)
  controller.openChat()
  controller.openChat()
  assert.deepEqual(commands.slice(7), [['config', 'container:index', [1150]], ['do', 'chat:show'], ['do', 'chat:open']])
  assert.equal(isCrispLauncherVisible(621, chatActive, chatOpening), true)
  const runtime = []
  queue = { push: command => runtime.push(command) }
  handlers.get('chat:opened')()
  assert.equal(isCrispLauncherVisible(621, chatActive), false)
  handlers.get('chat:closed')()
  assert.equal(isCrispLauncherVisible(620, chatActive), false)
  assert.equal(isCrispLauncherVisible(621, chatActive), true)
  assert.deepEqual(runtime, [
    ['config', 'container:index', [1150]],
    ['do', 'chat:hide'],
    ['config', 'container:index', [1050]]
  ])
  controller.dispose()
  controller.openChat()
  assert.deepEqual(runtime.slice(3), [
    ['off', 'session:loaded'], ['off', 'chat:opened'], ['off', 'chat:closed'], ['off', 'message:received']
  ])
})

test('异步会员拉取只接纳最新序号且 token 未变化的结果', () => {
  const state = createCrispSyncState('token-a')
  const first = nextCrispRequestSequence(state)
  const latest = nextCrispRequestSequence(state)
  assert.equal(isCurrentCrispRequest(state, first, 'token-a', 'token-a'), false)
  assert.equal(isCurrentCrispRequest(state, latest, 'token-b', 'token-a'), false)
  assert.equal(isCurrentCrispRequest(state, latest, 'token-a', 'token-a'), true)
})

test('消息未读保持自定义入口可见，打开后清零并持续隐藏原生入口', () => {
  const commands = []
  const states = []
  const controller = createCrispController(command => commands.push(command), () => {}, null, state => states.push(state))
  controller.initialize()
  const listeners = new Map(commands.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  listeners.get('message:received')({})
  assert.deepEqual(commands.at(-1), ['do', 'chat:hide'])
  assert.equal(states.at(-1).unreadCount, 1)
  assert.equal(isCrispLauncherVisible(0, false, false, 1), true)
  controller.openChat()
  assert.equal(states.at(-1).opening, true)
  assert.equal(states.at(-1).unreadCount, 1)
  assert.equal(isCrispLauncherVisible(0, false, true, 1), true)
  listeners.get('chat:opened')()
  assert.equal(states.at(-1).unreadCount, 0)
  listeners.get('message:received')({})
  assert.equal(states.at(-1).unreadCount, 0)
  assert.deepEqual(commands.filter(command => command[0] === 'off'), [])
  controller.dispose()
  assert.deepEqual(commands.slice(-4), [['off', 'session:loaded'], ['off', 'chat:opened'], ['off', 'chat:closed'], ['off', 'message:received']])
})

test('opening 期间收到消息不隐藏聊天窗或增加未读', () => {
  const commands = []
  const states = []
  const controller = createCrispController(command => commands.push(command), () => {}, null, state => states.push(state))
  controller.initialize()
  const listeners = new Map(commands.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  controller.openChat()
  const before = commands.length
  listeners.get('message:received')({})
  assert.deepEqual(commands.slice(before), [])
  assert.equal(states.at(-1).unreadCount, 0)
  controller.dispose()
})

test('脚本失败与打开超时均回滚 opening，按钮可重试且 dispose 阻断迟到事件', async () => {
  const commands = []
  const states = []
  const controller = createCrispController(command => commands.push(command), () => {}, null, state => states.push(state))
  controller.initialize()
  const listeners = new Map(commands.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  controller.openChat()
  assert.equal(states.at(-1).opening, true)
  controller.scriptFailed()
  assert.deepEqual(commands.slice(-4), [['do', 'chat:open'], ['do', 'chat:close'], ['do', 'chat:hide'], ['config', 'container:index', [1050]]])
  assert.equal(states.at(-1).opening, false)
  controller.openChat()
  await new Promise(resolve => setTimeout(resolve, 5100))
  assert.equal(states.at(-1).opening, false)
  listeners.get('chat:opened')()
  assert.equal(states.at(-1).active, true)
  listeners.get('chat:closed')()
  assert.equal(states.at(-1).active, false)
  assert.equal(states.at(-1).opening, false)
  const beforeDispose = commands.length
  controller.dispose()
  listeners.get('chat:opened')()
  listeners.get('chat:closed')()
  listeners.get('message:received')({})
  controller.sync('token', crispMemberPayload({ id: 1, email: 'a@example.com' }))
  controller.openChat()
  assert.equal(commands.length, beforeDispose + 4)
})

test('按钮按路由匹配底栏，并用 CSS 断点和安全区控制偏移', () => {
  for (const path of ['/product/flights-hotels', '/product/airport-pickup', '/product/private-charter', '/product/local-guide', '/product/dedicated-concierge-consulting-assistance']) {
    assert.equal(crispBottomAvoidance(path), 'travel', path)
    assert.equal(crispBottomAvoidance(`${path}/`), 'travel', path)
  }
  assert.equal(crispBottomAvoidance('/wish'), 'wish')
  assert.equal(crispBottomAvoidance('/wish/'), 'wish')
  for (const path of ['/product/beijing-calligraphy-ink-brush', '/product/beijing-basic-health-checkup', '/product/xian-terracotta-clay-craft', '/product/xian-tcm-pulse-acupuncture']) {
    assert.equal(crispBottomAvoidance(path), 'encounter', path)
  }
  assert.equal(crispBottomAvoidance('/product/beijing-china-ritual'), undefined)
  assert.equal(crispBottomAvoidance('/product/beijing-calligraphy-ink-brush/extra'), undefined)
  for (const path of ['/', '/checkout', '/about', '/product/flights-hotels/other']) {
    assert.equal(crispBottomAvoidance(path), undefined, path)
  }
  const launcher = readFileSync(new URL('../app/components/common/CrispChatLauncher.vue', import.meta.url), 'utf8')
  assert.match(launcher, /:data-avoidance="avoidance"/)
  assert.match(launcher, /right: 26px;\s*bottom: 26px;\s*z-index: 1050;/)
  assert.match(launcher, /@media \(max-width: 680px\)\s*\{\s*\.crisp-chat-launcher \{ right: 14px; bottom: 14px; padding: 12px; \}/)
  assert.match(launcher, /\[data-avoidance='travel'\] \{ bottom: 104px; \}/)
  assert.match(launcher, /@media \(max-width: 900px\)[\s\S]*data-avoidance='encounter'[\s\S]*188px/)
  assert.match(launcher, /@media \(max-width: 650px\)\s*\{\s*\.crisp-chat-launcher\[data-avoidance='wish'\] \{ bottom: calc\(112px \+ env\(safe-area-inset-bottom\)\); \}/)
})

test('全局按钮仅在客户端启用 Crisp 时挂载，隐藏时不可交互', () => {
  const app = readFileSync(new URL('../app/app.vue', import.meta.url), 'utf8')
  const launcher = readFileSync(new URL('../app/components/common/CrispChatLauncher.vue', import.meta.url), 'utf8')
  const plugin = readFileSync(new URL('../app/plugins/crisp.client.ts', import.meta.url), 'utf8')
  assert.match(app, /<\/NuxtLayout>\s*<ClientOnly>\s*<CrispChatLauncher v-if="crispEnabled"\s*\/>\s*<\/ClientOnly>/)
  assert.match(app, /crispEnabled = Boolean\(normalizeCrispWebsiteId\(useRuntimeConfig\(\).public.crispWebsiteId\)\)/)
  assert.match(launcher, /<button\s+type="button"[\s\S]*?:disabled="!visible"[\s\S]*?@click="openChat"/)
  assert.match(launcher, /focus-visible\s*\{ outline: 2px solid #cff380/)
  assert.match(plugin, /script\.onerror\s*=\s*\(\) => \{[\s\S]*?script\?\.remove\(\)/)
  assert.equal(isCrispLauncherVisible(0, false), false)
  assert.equal(isCrispLauncherVisible(620, false), false)
  assert.equal(isCrispLauncherVisible(621, false), true)
})
