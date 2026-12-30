import assert from 'node:assert/strict'
import test from 'node:test'
import {
  crispMemberCommands,
  crispMemberPayload,
  crispBottomAvoidanceOffset,
  crispNeedsMobileBottomAvoidance,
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
  crispSessionResetStarted(state, next)
  assert.equal(state.resetPending, true)
  assert.equal(state.syncedMember, null)
  assert.equal(crispSessionLoaded(state), next)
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
  assert.equal(crispSessionLoaded(state), null)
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
