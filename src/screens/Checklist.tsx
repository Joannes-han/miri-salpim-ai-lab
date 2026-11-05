import { useState, type FormEvent } from 'react'
import type { SavedPlan } from '../plan.ts'

interface Props {
  plan: SavedPlan
  onChange: (plan: SavedPlan) => void
  onHome: () => void
}

export function Checklist({ plan, onChange, onHome }: Props) {
  const [draft, setDraft] = useState('')
  const doneCount = plan.items.filter((i) => i.done).length

  const toggle = (id: string) =>
    onChange({ ...plan, items: plan.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })

  const remove = (id: string) => onChange({ ...plan, items: plan.items.filter((i) => i.id !== id) })

  const add = (event: FormEvent) => {
    event.preventDefault()
    const label = draft.trim()
    if (!label) return
    onChange({
      ...plan,
      items: [...plan.items, { id: `custom-${Date.now()}`, label, done: false, missed: false }],
    })
    setDraft('')
  }

  return (
    <section className="screen checklist">
      <p className="eyebrow">가족 준비 목록</p>
      <h2>우리 집 준비 계획</h2>
      <p className="hint">{plan.householdLabel}</p>
      <p className="hint no-print">완료 {doneCount} / {plan.items.length} · 이 기기에 자동 저장됩니다.</p>

      <ul className="plan">
        {plan.items.map((item) => (
          <li key={item.id} className={item.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={item.done} onChange={() => toggle(item.id)} />
              <span>{item.label}</span>
              {item.missed && <em>연습에서 빠짐</em>}
            </label>
            <button className="remove no-print" aria-label={`${item.label} 삭제`} onClick={() => remove(item.id)}>
              삭제
            </button>
          </li>
        ))}
      </ul>

      <form className="add no-print" onSubmit={add}>
        <label htmlFor="new-item">우리 집만의 준비 더하기</label>
        <div>
          <input
            id="new-item"
            value={draft}
            maxLength={60}
            placeholder="예: 반려동물 물 챙기기"
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="secondary" type="submit">추가</button>
        </div>
      </form>

      <div className="actions no-print">
        <button className="primary" onClick={() => window.print()}>인쇄하기</button>
        <button className="text" onClick={onHome}>처음으로</button>
      </div>
      <p className="print-only">미리 살핌 · 실제 재난 때는 공식 안내를 따르세요.</p>
    </section>
  )
}
