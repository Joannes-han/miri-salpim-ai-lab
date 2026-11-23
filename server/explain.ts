import Anthropic from '@anthropic-ai/sdk'
import {
  baseExplanation,
  evaluate,
  findOption,
  householdLabel,
  SCENES,
  type Choices,
  type Explanation,
  type Household,
} from '../shared/scenario.ts'

const MODEL = process.env.AI_MODEL || 'claude-opus-5-5'

const SYSTEM_PROMPT = `당신은 가뭄 대비 연습 서비스 "미리 살핌"의 안내자입니다.
강릉 아파트에 사는 주민이 연습을 마치면, 그 가구의 조건에 맞춰 왜 그 준비가 필요한지 설명합니다.

지켜야 할 점:
- 제공된 "검수자료"의 내용만 근거로 씁니다. 자료에 없는 수치, 기관 지시, 행동 기준을 새로 만들지 않습니다.
- 실제 재난 상황 판단, 대피 지시, 위험 예측, 건강 조언은 하지 않습니다.
- 어르신도 읽기 쉽게 짧은 문장과 쉬운 말로, 존댓말로 씁니다. 평가하거나 나무라지 않습니다.
- summary는 두 문장 이내로 쓰고 가구 조건을 반영합니다.
- reasons는 빠진항목 중 이 가구에 가장 중요한 것을 최대 3개 고릅니다. itemId는 자료의 id를 그대로 쓰고, text는 한 문장으로 씁니다.
- questions는 스스로 또는 가족이 함께 답해 볼 확인 질문을 최대 3개 씁니다. 1인 가구에는 가족을 언급하지 않습니다.
- 빠진항목이 없으면 reasons는 빈 배열로 두고, questions에는 다시 점검할 질문을 씁니다.`

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'reasons', 'questions'],
  properties: {
    summary: { type: 'string' },
    reasons: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['itemId', 'text'],
        properties: { itemId: { type: 'string' }, text: { type: 'string' } },
      },
    },
    questions: { type: 'array', items: { type: 'string' } },
  },
}

export function buildUserMessage(h: Household, choices: Choices): string {
  const { covered, missing } = evaluate(h, choices)
  const material = (items: typeof missing) =>
    items.map((i) => ({ id: i.id, 준비: i.label, 이유: i.why, 확인질문: i.question }))
  return JSON.stringify({
    가구조건: householdLabel(h),
    연습중선택: SCENES.map((s) => ({ 장면: s.title, 선택: findOption(s.id, choices[s.id])?.label })),
    검수자료: { 챙긴항목: material(covered), 빠진항목: material(missing) },
  })
}

/** 모델 응답을 검사합니다. 형식이 틀리거나 검수 자료 밖의 근거가 있으면 null입니다. */
export function parseAiExplanation(text: string, h: Household, choices: Choices): Explanation | null {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const { summary, reasons, questions } = data as Record<string, unknown>
  if (typeof summary !== 'string' || !summary.trim()) return null
  if (!Array.isArray(reasons) || !Array.isArray(questions)) return null
  if (reasons.length > 3 || questions.length > 3) return null
  if (!questions.every((q) => typeof q === 'string' && q.trim())) return null

  const { missing } = evaluate(h, choices)
  const missingIds = new Set(missing.map((i) => i.id))
  const grounded = reasons.every(
    (r) => typeof r?.text === 'string' && r.text.trim() && missingIds.has(r?.itemId),
  )
  if (!grounded) return null
  // 빠진 항목이 있는데 근거를 하나도 들지 않은 응답은 쓰지 않습니다.
  if (missing.length > 0 && reasons.length === 0) return null

  return { summary, reasons, questions: questions as string[] }
}

const client = new Anthropic({ timeout: 30_000, maxRetries: 1 })

async function requestAi(h: Household, choices: Choices): Promise<Explanation | null> {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: OUTPUT_SCHEMA } },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserMessage(h, choices) }],
  })
  if (response.stop_reason !== 'end_turn') {
    console.warn('AI 응답 중단:', response.stop_reason)
    return null
  }
  const text = response.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
  const parsed = parseAiExplanation(text, h, choices)
  if (!parsed) console.warn('AI 응답 검증 실패: 기본 설명으로 대체합니다.')
  return parsed
}

export interface ExplainResult {
  source: 'ai' | 'base'
  explanation: Explanation
}

export async function explain(h: Household, choices: Choices, allowAi: boolean): Promise<ExplainResult> {
  if (allowAi) {
    try {
      const explanation = await requestAi(h, choices)
      if (explanation) return { source: 'ai', explanation }
    } catch (error) {
      if (error instanceof Anthropic.AuthenticationError) console.warn('AI 인증 실패: API 키를 확인하세요.')
      else if (error instanceof Anthropic.RateLimitError) console.warn('AI 호출 한도 초과')
      else if (error instanceof Anthropic.APIError) console.warn('AI 오류:', error.status, error.message)
      else console.warn('AI 사용 불가:', error instanceof Error ? error.message : error)
    }
  }
  return { source: 'base', explanation: baseExplanation(h, choices) }
}
