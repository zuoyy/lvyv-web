import assert from 'node:assert/strict'
import test from 'node:test'
import {
  crispMemberCommands,
  crispMemberPayload,
  crispBottomAvoidanceOffset,
  crispNeedsMobileBottomAvoidance,
  createCrispController,
  createCrispPush,
  createCrispSyncState,
  crispSessionLoaded,
  crispSessionResetStarted,
  isCurrentCrispRequest,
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

test('聊天展开/收起切换 Crisp 层级，销毁只发出双参数 off', () => {
  const commands = []
  const indexes = []
  const controller = createCrispController(command => commands.push(command), index => indexes.push(index))
  controller.initialize()
  controller.initialize()
  assert.equal(commands.filter(command => command[0] === 'on').length, 3)
  const handlers = new Map(commands.filter(command => command[0] === 'on').map(command => [command[1], command[2]]))
  handlers.get('chat:opened')()
  handlers.get('chat:closed')()
  assert.deepEqual(indexes, [1150, 1050])
  assert.deepEqual(commands.filter(command => command[0] === 'config' && command[1] === 'container:index'), [
    ['config', 'container:index', [1150]],
    ['config', 'container:index', [1050]]
  ])
  controller.dispose()
  assert.deepEqual(commands.filter(command => command[0] === 'off'), [
    ['off', 'session:loaded'], ['off', 'chat:opened'], ['off', 'chat:closed']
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

test('移动端底栏避让路由覆盖 Wish 和旅行服务页', () => {
  for (const path of ['/wish', '/wish/', '/product/flights-hotels', '/product/airport-pickup', '/product/private-charter', '/product/local-guide', '/product/dedicated-concierge-consulting-assistance']) {
    assert.equal(crispNeedsMobileBottomAvoidance(path), true, path)
  }
  assert.equal(crispNeedsMobileBottomAvoidance('/checkout'), false)
  assert.equal(crispNeedsMobileBottomAvoidance('/about'), false)
  assert.equal(crispBottomAvoidanceOffset('/wish', 390), 'calc(112px + env(safe-area-inset-bottom))')
  assert.equal(crispBottomAvoidanceOffset('/wish', 768), '20px')
  for (const path of ['/product/flights-hotels', '/product/airport-pickup', '/product/private-charter', '/product/local-guide', '/product/dedicated-concierge-consulting-assistance']) {
    assert.equal(crispBottomAvoidanceOffset(path, 390), 'calc(188px + env(safe-area-inset-bottom))', `${path} mobile`)
    assert.equal(crispBottomAvoidanceOffset(path, 768), 'calc(188px + env(safe-area-inset-bottom))', `${path} tablet`)
    assert.equal(crispBottomAvoidanceOffset(path, 1280), '104px', `${path} desktop`)
  }
})
