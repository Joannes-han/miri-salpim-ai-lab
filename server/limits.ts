/** AI 호출량을 제한해 운영비를 관리합니다. 한도를 넘으면 기본 설명을 씁니다. */
export function createLimiter(dailyLimit: number, perMinute: number, now: () => number = Date.now) {
  let day = ''
  let dayCount = 0
  const recent = new Map<string, number[]>()

  return function allow(clientKey: string): boolean {
    const time = now()
    const today = new Date(time).toISOString().slice(0, 10)
    if (today !== day) {
      day = today
      dayCount = 0
      recent.clear()
    }
    const hits = (recent.get(clientKey) ?? []).filter((t) => time - t < 60_000)
    if (dayCount >= dailyLimit || hits.length >= perMinute) return false
    hits.push(time)
    recent.set(clientKey, hits)
    dayCount += 1
    return true
  }
}
