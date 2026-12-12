import assert from 'node:assert/strict'
import test from 'node:test'
import { transactionDescription } from '../app/components/points/transactionDescription.ts'

const earnedTransaction = {
  transactionNo: 'EARN-1',
  memberId: 1,
  ruleCode: 'CHRISTMAS_BUNDLE_FIRST_PURCHASE',
  changeType: 1,
  availableDelta: 500,
  availableBefore: 0,
  availableAfter: 500,
  levelPointsDelta: 500,
  bizType: 'CHRISTMAS_BUNDLE_FIRST_PURCHASE',
  bizId: 'ORDER-1',
  remark: '后端备注',
  occurredTime: '2026-12-12T00:00:00Z',
}

const revokedTransaction = {
  ...earnedTransaction,
  transactionNo: 'REVOKE-1',
  ruleCode: null,
  changeType: 4,
  availableDelta: -300,
  remark: '圣诞套餐退款追回：原赠=500，实扣=200，差额=300',
}

test('圣诞套餐首次购买赠分流水按 locale 显示本地化标题', () => {
  assert.equal(transactionDescription(earnedTransaction, 'en-US'), 'Points reward: Christmas bundle first purchase')
  assert.equal(transactionDescription(earnedTransaction, 'zh-CN'), '积分奖励：首次购买圣诞套餐')
})

test('圣诞套餐退款追回流水屏蔽后端中文核算备注', () => {
  const englishDescription = transactionDescription(revokedTransaction, 'en-US')
  const chineseDescription = transactionDescription(revokedTransaction, 'zh-CN')
  assert.equal(englishDescription, 'Points revoked: Christmas bundle refund')
  assert.equal(chineseDescription, '积分追回：圣诞套餐退款')
  assert.doesNotMatch(englishDescription, /圣诞套餐退款追回|原赠|实扣|差额/)
  assert.doesNotMatch(chineseDescription, /原赠|实扣|差额/)
})
