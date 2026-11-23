/**
 * 시나리오 데이터와 판정 로직. 화면과 서버가 함께 씁니다.
 *
 * 주의: 아래 문구는 전문가 검수 전 초안입니다. 수치나 특정 기관의 지시를
 * 넣지 않았습니다. 항목별 근거와 확인일은 sources.ts에 있습니다.
 */

export const SCENARIO_VERSION = '2026-11-23-draft'
export const REVIEW_STATUS = 'draft' as const

export type HouseholdSize = '1' | '2' | '3-4' | '5+'

export interface Household {
  size: HouseholdSize
  mobilityHelp: boolean
  hasCar: boolean
}

export type Tag = 'solo' | 'family' | 'mobility' | 'noCar' | 'careFamily' | 'soloCare'
export type Rating = 'good' | 'ok' | 'miss'

export interface ChecklistItem {
  id: string
  label: string
  /** 이 준비가 필요한 이유. AI 설명의 근거이자 기본 설명입니다. */
  why: string
  /** 준비가 빠졌을 때 묻는 확인 질문입니다. */
  question: string
  /** 비어 있으면 모든 가구에 해당합니다. 값이 있으면 하나라도 맞을 때 해당합니다. */
  when?: Tag[]
}

export interface SceneOption {
  id: string
  label: string
  rating: Rating
  feedback: string
  /** 이 선택으로 이미 챙긴 준비 항목입니다. */
  covers: string[]
}

export interface Scene {
  id: string
  title: string
  situation: string
  question: string
  options: SceneOption[]
  notes?: { when: Tag; text: string }[]
}

export type Choices = Record<string, string>

export const CHECKLIST: ChecklistItem[] = [
  {
    id: 'info-official',
    label: '공식 안내를 확인할 곳 정하기',
    why: '급수 시간과 장소는 바뀔 수 있어, 소문보다 공식 안내를 기준으로 움직여야 합니다.',
    question: '시청 안내와 재난문자, 관리사무소 안내를 어디서 확인할지 정해 두었나요?',
  },
  {
    id: 'info-share',
    label: '가족에게 안내를 전하는 방법 정하기',
    why: '안내를 놓친 가족이 있으면 준비가 어긋나기 쉽습니다.',
    question: '안내가 바뀌면 누가 어떻게 가족에게 알릴까요?',
    when: ['family'],
  },
  {
    id: 'water-drink',
    label: '마실 물 미리 마련하기',
    why: '마실 물은 다른 물로 대신하기 어려워 가장 먼저 챙겨야 합니다.',
    question: '우리 집 인원이 마실 물을 어떻게 마련할까요?',
  },
  {
    id: 'water-store',
    label: '물 담을 깨끗한 용기 준비하기',
    why: '용기가 없으면 물을 받아도 보관하기 어렵고, 뚜껑이 있어야 깨끗하게 쓸 수 있습니다.',
    question: '물을 담아 둘 깨끗한 용기가 집에 있나요?',
  },
  {
    id: 'water-use',
    label: '물 쓰는 순서 정하기',
    why: '물이 줄어들면 마시기, 요리, 위생 순으로 먼저 쓸 곳을 정해야 오래 버틸 수 있습니다.',
    question: '물이 부족할 때 어디에 먼저 쓸지 정했나요?',
  },
  {
    id: 'role',
    label: '가족 역할 나누기',
    why: '정보 확인, 물 받기, 돌봄을 나누면 한 사람에게 부담이 몰리지 않습니다.',
    question: '정보 확인, 물 받기, 돌봄을 각각 누가 맡을까요?',
    when: ['family'],
  },
  {
    id: 'pickup-place',
    label: '급수 장소와 시간 확인하기',
    why: '장소와 시간을 미리 알아야 헛걸음 없이 물을 받을 수 있습니다.',
    question: '우리 집에서 가까운 급수 장소를 어떻게 확인할까요?',
  },
  {
    id: 'pickup-carry',
    label: '물을 옮길 방법 정하기',
    why: '물은 생각보다 무거워서 옮길 방법이 없으면 받아 오기 어렵습니다.',
    question: '받은 물을 집까지 어떻게 옮길까요?',
  },
  {
    id: 'pickup-helper',
    label: '물을 옮길 때 도움받을 곳 정하기',
    why: '혼자 옮기기 어려운 상황에서는 미리 정한 연락처가 큰 도움이 됩니다.',
    question: '혼자 옮기기 어려울 때 누구에게 연락할까요?',
    when: ['solo', 'mobility', 'noCar'],
  },
  {
    id: 'care-plan',
    label: '도움이 필요한 가족 돌봄 계획 세우기',
    why: '이동이 어려운 가족은 물을 받으러 나가기 어렵고, 혼자 남는 시간도 살펴야 합니다.',
    question: '물을 받으러 나간 동안 그 가족은 누가 살필까요?',
    when: ['careFamily'],
  },
  {
    id: 'hygiene',
    label: '물 없이 쓰는 위생용품 준비하기',
    why: '물이 적을수록 손과 몸을 깨끗이 하기 어려워 대체 용품이 필요합니다.',
    question: '물티슈나 손 세정제가 집에 충분한가요?',
  },
  {
    id: 'toilet',
    label: '화장실 물 쓰는 방법 정하기',
    why: '화장실은 물을 많이 쓰는 곳이라 단수 때 가장 먼저 불편해집니다.',
    question: '단수가 되면 화장실 물은 어떻게 할까요?',
  },
  {
    id: 'neighbor',
    label: '이웃과 서로 살필 방법 정하기',
    why: '이웃끼리 소식을 나누면 안내를 놓친 사람을 줄일 수 있습니다.',
    question: '같은 동에서 서로 안부를 나눌 이웃이 있나요?',
  },
]

export const SCENES: Scene[] = [
  {
    id: 'notice',
    title: '제한급수 소식',
    situation: '가뭄이 길어집니다. 우리 아파트에도 곧 제한급수가 시작될 수 있다는 이야기가 들려옵니다.',
    question: '먼저 무엇을 할까요?',
    options: [
      {
        id: 'official',
        label: '시청과 관리사무소 안내를 확인하고 가족에게 알린다',
        rating: 'good',
        feedback: '좋습니다. 공식 안내가 기준이 되고, 가족도 같은 내용을 알게 됩니다.',
        covers: ['info-official', 'info-share'],
      },
      {
        id: 'chat',
        label: '동네 단체대화방 소식을 따른다',
        rating: 'ok',
        feedback: '소식은 빠르지만 틀릴 수 있습니다. 공식 안내로 한 번 더 확인하세요.',
        covers: [],
      },
      {
        id: 'wait',
        label: '실제로 물이 끊기면 그때 생각한다',
        rating: 'miss',
        feedback: '물이 끊긴 뒤에는 준비할 시간이 부족할 수 있습니다.',
        covers: [],
      },
    ],
  },
  {
    id: 'store',
    title: '물 준비',
    situation: '관리사무소에 제한급수 안내문이 붙었습니다. 시작까지 시간이 조금 남았습니다.',
    question: '물을 어떻게 준비할까요?',
    options: [
      {
        id: 'separate',
        label: '마실 물을 먼저 챙기고 깨끗한 용기에 나눠 담는다',
        rating: 'good',
        feedback: '좋습니다. 마실 물과 생활용 물을 나누면 깨끗하게 오래 쓸 수 있습니다.',
        covers: ['water-drink', 'water-store'],
      },
      {
        id: 'buy',
        label: '생수만 잔뜩 사 둔다',
        rating: 'ok',
        feedback: '마실 물은 챙겼습니다. 씻고 청소할 물과 담을 용기도 생각해 보세요.',
        covers: ['water-drink'],
      },
      {
        id: 'none',
        label: '평소처럼 지내며 지켜본다',
        rating: 'miss',
        feedback: '준비할 수 있는 시간이 지나갑니다. 마실 물부터 챙기면 좋습니다.',
        covers: [],
      },
    ],
  },
  {
    id: 'role',
    title: '우리 집 약속',
    situation: '이제 물이 나오는 시간이 정해졌습니다. 집안일 방식도 달라져야 합니다.',
    question: '우리 집은 어떻게 할까요?',
    options: [
      {
        id: 'plan',
        label: '물 쓰는 순서와 할 일을 미리 정한다',
        rating: 'good',
        feedback: '좋습니다. 정해 두면 물이 줄어도 당황하지 않습니다.',
        covers: ['water-use', 'role'],
      },
      {
        id: 'partly',
        label: '물을 아껴 쓰자고만 이야기한다',
        rating: 'ok',
        feedback: '좋은 시작입니다. 어디에 먼저 쓸지, 누가 맡을지까지 정해 보세요.',
        covers: [],
      },
      {
        id: 'each',
        label: '각자 알아서 쓰기로 한다',
        rating: 'miss',
        feedback: '기준이 없으면 꼭 필요한 곳에 쓸 물이 부족해질 수 있습니다.',
        covers: [],
      },
    ],
    notes: [
      { when: 'solo', text: '혼자 사신다면 물 쓰는 순서를 정해 두는 것이 특히 중요합니다.' },
    ],
  },
  {
    id: 'pickup',
    title: '물 받으러 가기',
    situation: '동네에 급수 지점이 생겼다는 소식을 들었습니다.',
    question: '어떻게 물을 받아 올까요?',
    options: [
      {
        id: 'prepare',
        label: '장소와 시간을 확인하고, 옮길 방법과 도움받을 곳을 정한다',
        rating: 'good',
        feedback: '좋습니다. 물은 무거워서 옮길 방법까지 정해야 실제로 받아 올 수 있습니다.',
        covers: ['pickup-place', 'pickup-carry', 'pickup-helper'],
      },
      {
        id: 'go',
        label: '일단 빈 통을 들고 나가 본다',
        rating: 'ok',
        feedback: '움직인 것은 좋습니다. 장소와 시간, 돌아올 방법을 먼저 확인하세요.',
        covers: [],
      },
      {
        id: 'skip',
        label: '집에 있는 물로 버틴다',
        rating: 'miss',
        feedback: '제한급수가 길어지면 집에 있는 물만으로는 부족할 수 있습니다.',
        covers: [],
      },
    ],
    notes: [
      { when: 'noCar', text: '차가 없다면 수레처럼 물을 옮길 도구나 도와줄 사람을 생각해 보세요.' },
      { when: 'careFamily', text: '이동이 어려운 가족이 있다면 집을 비우는 시간도 함께 살펴보세요.' },
      { when: 'soloCare', text: '혼자 이동이 어렵다면 물을 대신 받아 줄 사람을 미리 정해 두세요.' },
    ],
  },
  {
    id: 'hygiene',
    title: '씻기와 화장실',
    situation: '물이 나오지 않는 시간이 길어집니다. 씻는 일과 화장실이 불편합니다.',
    question: '어떻게 할까요?',
    options: [
      {
        id: 'ready',
        label: '위생용품을 챙기고 화장실 물 쓰는 방법을 정한다',
        rating: 'good',
        feedback: '좋습니다. 적은 물로도 깨끗함을 지키는 방법을 미리 마련했습니다.',
        covers: ['hygiene', 'toilet'],
      },
      {
        id: 'wipes',
        label: '물티슈만 사 둔다',
        rating: 'ok',
        feedback: '씻는 일은 대비했습니다. 화장실 물은 어떻게 할지도 정해 보세요.',
        covers: ['hygiene'],
      },
      {
        id: 'usual',
        label: '평소처럼 쓰다가 물이 없으면 멈춘다',
        rating: 'miss',
        feedback: '물이 떨어진 뒤에는 위생을 지키기 어려워질 수 있습니다.',
        covers: [],
      },
    ],
  },
  {
    id: 'care',
    title: '함께 살피기',
    situation: '가뭄이 더 이어집니다. 도움이 필요한 사람이 주변에 있을 수 있습니다.',
    question: '무엇을 해 둘까요?',
    options: [
      {
        id: 'together',
        label: '돌봄이 필요한 사람을 챙기고, 이웃과 안부를 나눌 방법을 정한다',
        rating: 'good',
        feedback: '좋습니다. 서로 살피면 안내를 놓치거나 혼자 남는 사람이 줄어듭니다.',
        covers: ['care-plan', 'neighbor'],
      },
      {
        id: 'family-only',
        label: '우리 집 일만 챙긴다',
        rating: 'ok',
        feedback: '우리 집 준비도 중요합니다. 이웃과 소식을 나누면 더 든든합니다.',
        covers: ['care-plan'],
      },
      {
        id: 'later',
        label: '문제가 생기면 그때 연락한다',
        rating: 'miss',
        feedback: '급한 상황에서는 연락할 곳을 찾기 어렵습니다. 미리 정해 두세요.',
        covers: [],
      },
    ],
    notes: [
      { when: 'careFamily', text: '이동이 어려운 가족을 누가 살필지 꼭 정해 두세요.' },
      { when: 'soloCare', text: '안부를 물어 줄 이웃이나 연락처를 꼭 정해 두세요.' },
    ],
  },
]

export function householdTags(h: Household): Tag[] {
  const tags: Tag[] = [h.size === '1' ? 'solo' : 'family']
  if (h.mobilityHelp) tags.push('mobility', h.size === '1' ? 'soloCare' : 'careFamily')
  if (!h.hasCar) tags.push('noCar')
  return tags
}

export function householdLabel(h: Household): string {
  const size = { '1': '1인 가구', '2': '2인 가구', '3-4': '3~4인 가구', '5+': '5인 이상 가구' }[h.size]
  const mobility =
    h.size === '1'
      ? `이동 도움 ${h.mobilityHelp ? '필요' : '필요 없음'}`
      : `이동에 도움이 필요한 가족 ${h.mobilityHelp ? '있음' : '없음'}`
  return [
    size,
    mobility,
    h.hasCar ? '차량 있음' : '차량 없음',
  ].join(', ')
}

export function requiredItems(h: Household): ChecklistItem[] {
  const tags = householdTags(h)
  return CHECKLIST.filter((item) => !item.when || item.when.some((t) => tags.includes(t)))
}

export function sceneNotes(scene: Scene, h: Household): string[] {
  const tags = householdTags(h)
  return (scene.notes ?? []).filter((n) => tags.includes(n.when)).map((n) => n.text)
}

export function findOption(sceneId: string, optionId: string): SceneOption | undefined {
  return SCENES.find((s) => s.id === sceneId)?.options.find((o) => o.id === optionId)
}

export interface Evaluation {
  required: ChecklistItem[]
  covered: ChecklistItem[]
  missing: ChecklistItem[]
}

export function evaluate(h: Household, choices: Choices): Evaluation {
  const required = requiredItems(h)
  const coveredIds = new Set(
    Object.entries(choices).flatMap(([sceneId, optionId]) => findOption(sceneId, optionId)?.covers ?? []),
  )
  return {
    required,
    covered: required.filter((i) => coveredIds.has(i.id)),
    missing: required.filter((i) => !coveredIds.has(i.id)),
  }
}

export interface Explanation {
  summary: string
  reasons: { itemId: string; text: string }[]
  questions: string[]
}

const MAX_REASONS = 3

/** AI 없이도 항상 만들 수 있는 검수 기반 기본 설명입니다. */
export function baseExplanation(h: Household, choices: Choices): Explanation {
  const { required, covered, missing } = evaluate(h, choices)
  const top = missing.slice(0, MAX_REASONS)
  return {
    summary:
      missing.length === 0
        ? `우리 집에 필요한 준비 ${required.length}가지를 모두 챙겼습니다. 가족과 함께 다시 확인해 보세요.`
        : `우리 집에 필요한 준비 ${required.length}가지 중 ${covered.length}가지를 챙겼습니다. 남은 ${missing.length}가지를 살펴보세요.`,
    reasons: top.map((i) => ({ itemId: i.id, text: i.why })),
    questions: top.map((i) => i.question),
  }
}

export function isValidHousehold(v: unknown): v is Household {
  if (typeof v !== 'object' || v === null) return false
  const h = v as Record<string, unknown>
  return (
    ['1', '2', '3-4', '5+'].includes(h.size as string) &&
    typeof h.mobilityHelp === 'boolean' &&
    typeof h.hasCar === 'boolean'
  )
}

/** 모든 장면에 대해, 존재하는 선택지만 담겼는지 확인합니다. */
export function isValidChoices(v: unknown): v is Choices {
  if (typeof v !== 'object' || v === null) return false
  const c = v as Record<string, unknown>
  return (
    Object.keys(c).length === SCENES.length &&
    SCENES.every((s) => typeof c[s.id] === 'string' && findOption(s.id, c[s.id] as string) !== undefined)
  )
}
