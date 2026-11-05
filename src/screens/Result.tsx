import { useEffect, useMemo, useState } from 'react'
import {
  baseExplanation,
  CHECKLIST,
  evaluate,
  householdLabel,
  REVIEW_STATUS,
  type Choices,
  type Explanation,
  type Household,
} from '../../shared/scenario.ts'
import { SOURCES } from '../../shared/sources.ts'

interface Props {
  household: Household
  choices: Choices
  onMakePlan: () => void
  onRestart: () => void
}

const labelOf = (id: string) => CHECKLIST.find((i) => i.id === id)?.label ?? id
const material = REVIEW_STATUS === 'draft' ? '검수 전 초안' : '검수 자료'

export function Result({ household, choices, onMakePlan, onRestart }: Props) {
  const { required, covered } = useMemo(() => evaluate(household, choices), [household, choices])
  // 기본 설명을 먼저 보여 주고, AI 설명이 오면 바꿉니다. 서버가 없어도 결과가 나옵니다.
  const [explanation, setExplanation] = useState<Explanation>(() => baseExplanation(household, choices))
  const [status, setStatus] = useState<'loading' | 'ai' | 'base'>('loading')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ household, choices }),
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { source: 'ai' | 'base'; explanation: Explanation }) => {
        setExplanation(data.explanation)
        setStatus(data.source)
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('base')
      })
    return () => controller.abort()
  }, [household, choices])

  return (
    <section className="screen">
      <p className="eyebrow">연습 결과</p>
      <h2>우리 집 준비 {covered.length} / {required.length}</h2>
      <p className="hint">{householdLabel(household)}</p>

      <p className="summary" aria-live="polite">{explanation.summary}</p>

      {explanation.reasons.length > 0 && (
        <>
          <h3>먼저 살펴볼 준비</h3>
          <ul className="reasons">
            {explanation.reasons.map((r) => (
              <li key={r.itemId}>
                <strong>{labelOf(r.itemId)}</strong>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}

      {explanation.questions.length > 0 && (
        <>
          <h3>{household.size === '1' ? '한 번 더 생각해 보세요' : '가족과 이야기해 보세요'}</h3>
          <ul className="questions">
            {explanation.questions.map((q) => <li key={q}>{q}</li>)}
          </ul>
        </>
      )}

      <p className="source">
        {status === 'loading' && '우리 집에 맞춘 설명을 만들고 있습니다.'}
        {status === 'ai' && `${material}을 바탕으로 AI가 작성한 설명입니다.`}
        {status === 'base' && `${material}의 기본 설명입니다.`}
      </p>

      <details className="sources">
        <summary>참고한 자료</summary>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">{s.org}, {s.title}</a> (확인일 {s.checkedAt})
            </li>
          ))}
        </ul>
      </details>

      <div className="actions">
        <button className="primary" onClick={onMakePlan}>우리 집 준비 목록 만들기</button>
        <button className="text" onClick={onRestart}>다시 연습하기</button>
      </div>
    </section>
  )
}
