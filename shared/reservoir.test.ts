import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BASE_END, dailyDrop, daysToLimit, lowestDay, rateOn, SAVINGS } from './reservoir.ts'
import { RESERVOIR_DAYS } from './reservoirData.ts'

test('저수율 자료는 7~9월이 빠짐없이 이어진다', () => {
  assert.equal(RESERVOIR_DAYS.length, 92)
  assert.equal(RESERVOIR_DAYS[0].date, '2025-07-01')
  assert.equal(RESERVOIR_DAYS.at(-1)?.date, '2025-09-30')
})

test('보도된 수치와 원본 자료가 맞는다', () => {
  assert.equal(rateOn('2025-08-31'), 14.9)
  assert.equal(rateOn('2025-09-07'), 12.7)
  assert.deepEqual([lowestDay().date, lowestDay().rate], ['2025-09-12', 11.6])
})

test('기준 구간 감소량은 하루 약 0.52%p이다', () => {
  assert.equal(rateOn(BASE_END), 24.6)
  assert.equal(dailyDrop().toFixed(2), '0.52')
})

test('많이 줄일수록 10%까지 남는 날이 늘어난다', () => {
  assert.deepEqual([0, ...SAVINGS].map(daysToLimit), [28, 29, 31, 35])
})

test('없는 날짜는 조용히 넘어가지 않는다', () => {
  assert.throws(() => rateOn('2025-10-01'))
})
