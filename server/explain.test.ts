import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SCENES, type Choices, type Household } from '../shared/scenario.ts'
import { buildUserMessage, explain, parseAiExplanation } from './explain.ts'
import { createLimiter } from './limits.ts'

const h: Household = { size: '2', mobilityHelp: false, hasCar: false }
const worst: Choices = Object.fromEntries(SCENES.map((s) => [s.id, s.options[2].id]))
const best: Choices = Object.fromEntries(SCENES.map((s) => [s.id, s.options[0].id]))
const reply = (o: unknown) => JSON.stringify(o)

test('검수 자료 안의 응답은 통과한다', () => {
  const r = parseAiExplanation(
    reply({ summary: '요약', reasons: [{ itemId: 'water-drink', text: '이유' }], questions: ['질문'] }),
    h,
    worst,
  )
  assert.equal(r?.summary, '요약')
})

test('자료에 없는 항목을 근거로 들면 거절한다', () => {
  const r = parseAiExplanation(
    reply({ summary: '요약', reasons: [{ itemId: 'made-up', text: '이유' }], questions: [] }),
    h,
    worst,
  )
  assert.equal(r, null)
})

test('빠진 항목이 있는데 근거가 없으면 거절한다', () => {
  assert.equal(parseAiExplanation(reply({ summary: '요약', reasons: [], questions: [] }), h, worst), null)
})

test('빠진 항목이 없으면 근거 없이도 통과한다', () => {
  assert.ok(parseAiExplanation(reply({ summary: '요약', reasons: [], questions: ['질문'] }), h, best))
})

test('JSON이 아니거나 형식이 틀리면 거절한다', () => {
  assert.equal(parseAiExplanation('안녕하세요', h, worst), null)
  assert.equal(parseAiExplanation(reply({ summary: 1 }), h, worst), null)
})

test('AI를 쓸 수 없으면 기본 설명을 준다', async () => {
  const r = await explain(h, worst, false)
  assert.equal(r.source, 'base')
  assert.ok(r.explanation.reasons.length > 0)
})

test('모델에 보내는 내용에 빠진 항목의 검수 자료가 담긴다', () => {
  const body = JSON.parse(buildUserMessage(h, worst))
  assert.ok(body.검수자료.빠진항목.some((i: { id: string }) => i.id === 'water-drink'))
})

test('호출 한도를 넘으면 막고, 날이 바뀌면 풀린다', () => {
  let t = Date.parse('2026-11-05T00:00:00Z')
  const allow = createLimiter(2, 5, () => t)
  assert.ok(allow('a') && allow('b'))
  assert.ok(!allow('c'))
  t += 86_400_000
  assert.ok(allow('c'))
})

test('한 사용자의 분당 호출을 제한한다', () => {
  const t = Date.parse('2026-11-05T00:00:00Z')
  const allow = createLimiter(100, 1, () => t)
  assert.ok(allow('a'))
  assert.ok(!allow('a'))
  assert.ok(allow('b'))
})
