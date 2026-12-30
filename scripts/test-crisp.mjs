import assert from 'node:assert/strict'
import test from 'node:test'
import {
  crispMemberChanged,
  crispMemberPayload,
  crispNeedsMobileBottomAvoidance,
  normalizeCrispWebsiteId,
  shouldResetCrispSession
} from '../app/utils/crisp.ts'

test('配置默认值支持空字符串关闭并清理空白', () => {
  assert.equal(normalizeCrispWebsiteId('  site-id  '), 'site-id')
  assert.equal(normalizeCrispWebsiteId('   '), '')
  assert.equal(normalizeCrispWebsiteId(undefined), '')
})

test('会员资料只映射允许的 Crisp 字段', () => {
  assert.deepEqual(crispMemberPayload({ id: 42, email: 'a@example.com', firstName: 'A', lastName: 'Traveler', avatarUrl: 'https://cdn.example/avatar.jpg' }), {
    email: 'a@example.com', nickname: 'A Traveler', avatar: 'https://cdn.example/avatar.jpg', memberId: '42'
  })
  assert.deepEqual(crispMemberPayload({ id: 7, email: 'bad', nickname: '', avatarUrl: 'javascript:alert(1)' }), {
    nickname: 'bad', memberId: '7'
  })
})

test('会员 payload 去重按会员标识和字段变化判断', () => {
  const first = crispMemberPayload({ id: 1, email: 'a@example.com' })
  assert.equal(crispMemberChanged(null, first), true)
  assert.equal(crispMemberChanged(first, { ...first }), false)
  assert.equal(crispMemberChanged(first, crispMemberPayload({ id: 2, email: 'a@example.com' })), true)
})

test('游客不 reset，登出和切换会员才 reset', () => {
  assert.equal(shouldResetCrispSession(false, null, null, undefined, undefined), false)
  assert.equal(shouldResetCrispSession(true, 'token', null, '1', undefined), true)
  assert.equal(shouldResetCrispSession(true, 'token-a', 'token-b', '1', '2'), true)
  assert.equal(shouldResetCrispSession(true, 'token', 'token', '1', '1'), false)
})

test('移动端底栏避让路由覆盖 Wish 和旅行服务页', () => {
  for (const path of ['/wish', '/wish/', '/product/flights-hotels', '/product/airport-pickup', '/product/private-charter', '/product/local-guide', '/product/dedicated-concierge-consulting-assistance']) {
    assert.equal(crispNeedsMobileBottomAvoidance(path), true, path)
  }
  assert.equal(crispNeedsMobileBottomAvoidance('/checkout'), false)
  assert.equal(crispNeedsMobileBottomAvoidance('/about'), false)
})
