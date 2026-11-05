import { RESERVOIR_DAYS } from './reservoirData.ts'
import type { Source } from './sources.ts'

/**
 * 과거 자료로 하는 "가정 계산"입니다. 앞으로의 저수율을 예측하지 않습니다.
 * 일별 취수량이 공개되어 있지 않아, 감소량 전체가 같은 비율로 줄어든다고 단순하게 가정합니다.
 */

// 8월 14일 제한급수가 시작되기 전 구간만 기준으로 씁니다.
export const BASE_START = '2025-08-01'
export const BASE_END = '2025-08-13'
// 강릉시가 시간제·격일제 제한급수를 바로 시행하겠다고 밝힌 저수율입니다.
export const LIMIT_RATE = 10
export const SAVINGS = [5, 10, 20]

export function rateOn(date: string): number {
  const day = RESERVOIR_DAYS.find((d) => d.date === date)
  if (!day) throw new Error(`저수율 자료가 없는 날짜: ${date}`)
  return day.rate
}

export function dailyDrop(): number {
  const days = (Date.parse(BASE_END) - Date.parse(BASE_START)) / 86_400_000
  return (rateOn(BASE_START) - rateOn(BASE_END)) / days
}

/** 기준일부터 LIMIT_RATE까지 온전히 버티는 날수입니다. 소수점은 버립니다. */
export function daysToLimit(savingPercent: number): number {
  return Math.floor((rateOn(BASE_END) - LIMIT_RATE) / (dailyDrop() * (1 - savingPercent / 100)))
}

export function lowestDay() {
  return RESERVOIR_DAYS.reduce((low, d) => (d.rate < low.rate ? d : low))
}

const CHECKED_AT = '2026-11-05'

export const RESERVOIR_SOURCES: Source[] = [
  {
    id: 'krc-obong',
    org: '한국농어촌공사',
    title: '오봉저수지 일별 저수율(공공데이터포털)',
    url: 'https://www.data.go.kr/data/15154129/fileData.do',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'gn-notice-1478',
    org: '강릉시',
    title: '공고 제2025-1478호 제한급수 시행',
    url: 'https://gn.go.kr/www/selectGosiNttView.do?gosiNttNo=57235&key=263',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'nocut-2025-09-05',
    org: '노컷뉴스',
    title: '강릉시 저수율 10% 미만 시 시간제·격일제 급수 보도(2025.9.5.)',
    url: 'https://www.nocutnews.co.kr/news/6395628',
    checkedAt: CHECKED_AT,
  },
]
