import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EVIDENCE, SOURCES } from './sources.ts'
import {
  baseExplanation,
  CHECKLIST,
  evaluate,
  householdLabel,
  isValidChoices,
  isValidHousehold,
  requiredItems,
  SCENES,
  type Choices,
  type Household,
} from './scenario.ts'

const family: Household = { size: '3-4', mobilityHelp: false, hasCar: true }
const vulnerable: Household = { size: '1', mobilityHelp: true, hasCar: false }
const caring: Household = { size: '2', mobilityHelp: true, hasCar: true }
const pick = (index: number): Choices => Object.fromEntries(SCENES.map((s) => [s.id, s.options[index].id]))

test('모든 선택지의 준비 항목이 체크리스트에 있다', () => {
  const ids = new Set(CHECKLIST.map((i) => i.id))
  for (const s of SCENES) for (const o of s.options) for (const c of o.covers) assert.ok(ids.has(c), c)
})

test('장면은 계획서 범위인 5~7개이고 선택지 평가가 모두 있다', () => {
  assert.ok(SCENES.length >= 5 && SCENES.length <= 7)
  for (const s of SCENES) {
    assert.deepEqual(s.options.map((o) => o.rating).sort(), ['good', 'miss', 'ok'])
  }
})

test('좋은 선택만 고르면 어떤 가구든 빠진 항목이 없다', () => {
  for (const h of [family, vulnerable, caring]) assert.equal(evaluate(h, pick(0)).missing.length, 0)
})

test('가구 조건에 따라 필요한 준비가 달라진다', () => {
  const a = requiredItems(family).map((i) => i.id)
  const b = requiredItems(vulnerable).map((i) => i.id)
  assert.ok(a.includes('role') && !b.includes('role'))
  assert.ok(requiredItems(caring).some((i) => i.id === 'care-plan'))
  assert.ok(!a.includes('care-plan'))
  assert.ok(b.includes('pickup-helper') && !a.includes('pickup-helper'))
})

test('혼자 사는 가구에는 가족 관련 항목을 내지 않는다', () => {
  const ids = requiredItems(vulnerable).map((i) => i.id)
  for (const id of ['role', 'info-share', 'care-plan']) assert.ok(!ids.includes(id), id)
  assert.ok(!householdLabel(vulnerable).includes('가족'))
})

test('기본 설명은 빠진 항목을 최대 3개 알려 준다', () => {
  const e = baseExplanation(family, pick(2))
  assert.equal(e.reasons.length, 3)
  assert.equal(e.questions.length, 3)
  assert.match(e.summary, /0가지를 챙겼습니다/)
})

test('입력 검증은 없는 선택지와 누락을 거른다', () => {
  assert.ok(isValidChoices(pick(0)))
  assert.ok(!isValidChoices({ ...pick(0), notice: 'nope' }))
  assert.ok(!isValidChoices({ notice: 'official' }))
  assert.ok(isValidHousehold(family))
  assert.ok(!isValidHousehold({ size: '9', mobilityHelp: true, hasCar: true }))
})

test('모든 준비 항목에 근거 기록이 있고 출처 id가 실제로 있다', () => {
  const ids = new Set(SOURCES.map((s) => s.id))
  for (const item of CHECKLIST) {
    const evidence = EVIDENCE[item.id]
    assert.ok(evidence, item.id)
    assert.ok(evidence.sourceIds.every((id) => ids.has(id)), item.id)
    assert.equal(evidence.level === 'none', evidence.sourceIds.length === 0, item.id)
  }
})
