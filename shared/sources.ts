/**
 * 준비 항목의 근거 자료. 전문가 검수 때 이 표를 함께 확인합니다.
 *
 * direct: 자료가 그 행동을 직접 안내합니다.
 * partial: 자료나 강릉 사례가 필요성을 뒷받침하지만, 문구 자체는 팀이 쓴 것입니다.
 * none: 찾은 자료가 없습니다. 전문가 확인이 꼭 필요합니다.
 */

export type EvidenceLevel = 'direct' | 'partial' | 'none'

export interface Source {
  id: string
  org: string
  title: string
  url: string
  checkedAt: string
}

const CHECKED_AT = '2026-11-05'

export const SOURCES: Source[] = [
  {
    id: 'safekorea-drought',
    org: '행정안전부 국민안전24',
    title: '국민행동요령: 가뭄',
    url: 'https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=drought&actsHeaderTitle=%EA%B0%80%EB%AD%84&menuSn=4',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'kma-drought',
    org: '기상청 날씨누리',
    title: '국민행동요령: 가뭄',
    url: 'https://www.weather.go.kr/w/community/knowledge/safetyguide/drought.do',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'kwater-drought',
    org: '한국수자원공사',
    title: '재난시 국민행동요령: 가뭄',
    url: 'https://www.kwater.or.kr/safety/sub03/natu01Page.do?s_mid=1942',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'cdc-water',
    org: '미국 질병통제예방센터(CDC)',
    title: 'How to Create an Emergency Water Supply',
    url: 'https://cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'khan-2025-09-07',
    org: '경향신문',
    title: '강릉 아파트 제한급수와 주민 불편 보도(2025.9.7.)',
    url: 'https://v.daum.net/v/20250907170547898',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'khan-2025-09-02',
    org: '경향신문',
    title: '강릉 생수 배부와 취약계층 우선 지원 보도(2025.9.2.)',
    url: 'https://www.khan.co.kr/article/202509021426001',
    checkedAt: CHECKED_AT,
  },
  {
    id: 'krc-obong',
    org: '한국농어촌공사',
    title: '오봉저수지 일별 저수율(공공데이터포털, 첫 화면의 2025년 최저 저수율)',
    url: 'https://www.data.go.kr/data/15154129/fileData.do',
    checkedAt: CHECKED_AT,
  },
]

export const EVIDENCE: Record<string, { level: EvidenceLevel; sourceIds: string[] }> = {
  'info-official': { level: 'direct', sourceIds: ['safekorea-drought', 'khan-2025-09-07'] },
  'info-share': { level: 'none', sourceIds: [] },
  'water-drink': { level: 'direct', sourceIds: ['safekorea-drought', 'kwater-drought', 'cdc-water'] },
  'water-store': { level: 'direct', sourceIds: ['cdc-water', 'khan-2025-09-07'] },
  'water-use': { level: 'partial', sourceIds: ['safekorea-drought'] },
  role: { level: 'none', sourceIds: [] },
  'pickup-place': { level: 'partial', sourceIds: ['safekorea-drought'] },
  'pickup-carry': { level: 'none', sourceIds: [] },
  'pickup-helper': { level: 'none', sourceIds: [] },
  'care-plan': { level: 'partial', sourceIds: ['khan-2025-09-02'] },
  hygiene: { level: 'partial', sourceIds: ['khan-2025-09-07'] },
  toilet: { level: 'partial', sourceIds: ['kma-drought', 'khan-2025-09-07'] },
  neighbor: { level: 'none', sourceIds: [] },
}
