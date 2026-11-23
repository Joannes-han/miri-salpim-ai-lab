import { evaluate, householdLabel, type Choices, type Household } from '../shared/scenario.ts'

export interface PlanItem {
  id: string
  label: string
  done: boolean
  /** 연습에서 챙기지 못한 항목이면 먼저 보여 줍니다. */
  missed: boolean
}

export interface SavedPlan {
  householdLabel: string
  items: PlanItem[]
}

const KEY = 'miri-salpim-plan-v1'

/** 연습의 선택은 실제 준비가 아니므로 모든 항목을 미완료로 시작합니다. */
export function createList(h: Household, choices: Choices): SavedPlan {
  const { covered, missing } = evaluate(h, choices)
  return {
    householdLabel: householdLabel(h),
    items: [
      ...missing.map((i) => ({ id: i.id, label: i.label, done: false, missed: true })),
      ...covered.map((i) => ({ id: i.id, label: i.label, done: false, missed: false })),
    ],
  }
}

/** 가족에게 보낼 글입니다. 한 항목은 ✓, 남은 항목은 □로 표시합니다. */
export function planText(plan: SavedPlan): string {
  return [
    '[미리 살핌] 우리 집 가뭄 준비 목록',
    plan.householdLabel,
    '',
    ...plan.items.map((i) => `${i.done ? '✓' : '□'} ${i.label}`),
    '',
    '실제 재난 때는 시청과 재난문자의 공식 안내를 따르세요.',
  ].join('\n')
}

// 준비 목록은 이 기기에만 저장되고 서버로 보내지 않습니다.
export function savePlan(plan: SavedPlan) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan))
  } catch {
    // 저장소를 쓸 수 없으면 인쇄로 보관할 수 있습니다.
  }
}

export function loadPlan(): SavedPlan | null {
  try {
    const raw = localStorage.getItem(KEY)
    const plan = raw ? (JSON.parse(raw) as SavedPlan) : null
    return plan && Array.isArray(plan.items) ? plan : null
  } catch {
    return null
  }
}
