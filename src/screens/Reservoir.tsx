import { useState, type PointerEvent } from 'react'
import {
  BASE_END,
  BASE_START,
  dailyDrop,
  daysToLimit,
  LIMIT_RATE,
  lowestDay,
  rateOn,
  RESERVOIR_SOURCES,
  SAVINGS,
} from '../../shared/reservoir.ts'
import { RESERVOIR_DAYS, type ReservoirDay } from '../../shared/reservoirData.ts'

interface Props {
  onBack: () => void
}

const WIDTH = 340
const HEIGHT = 230
const PLOT = { left: 34, right: 12, top: 12, bottom: 28 }
const MONTHS = ['2025-07-01', '2025-08-01', '2025-09-01']
const TICKS = [0, 25, 50, 75, 100]

const lastIndex = RESERVOIR_DAYS.length - 1
const indexOf = (date: string) => RESERVOIR_DAYS.findIndex((d) => d.date === date)
const x = (i: number) => PLOT.left + (i / lastIndex) * (WIDTH - PLOT.left - PLOT.right)
const y = (rate: number) => PLOT.top + (1 - rate / 100) * (HEIGHT - PLOT.top - PLOT.bottom)
const line = (pick: (d: ReservoirDay) => number) =>
  RESERVOIR_DAYS.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(pick(d)).toFixed(1)}`).join('')
const dateLabel = (date: string) => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`

function Chart() {
  const low = lowestDay()
  const [active, setActive] = useState(indexOf(low.date))
  const day = RESERVOIR_DAYS[active]

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const viewX = ((e.clientX - box.left) / box.width) * WIDTH
    const ratio = (viewX - PLOT.left) / (WIDTH - PLOT.left - PLOT.right)
    setActive(Math.min(lastIndex, Math.max(0, Math.round(ratio * lastIndex))))
  }

  return (
    <figure className="chart">
      <div className="legend" aria-hidden="true">
        <span><i className="key now" />2025년</span>
        <span><i className="key usual" />2016~2024년 같은 날 평균</span>
      </div>
      <p className="readout">
        <strong>{dateLabel(day.date)}</strong> 2025년 {day.rate}% · 평균 {day.average}%
      </p>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`2025년 7월부터 9월까지 오봉저수지 저수율 그래프. ${dateLabel(low.date)} ${low.rate}%로 가장 낮았습니다.`}
        onPointerMove={onMove}
        onPointerDown={onMove}
      >
        {TICKS.map((t) => (
          <g key={t}>
            <line className="grid" x1={PLOT.left} x2={WIDTH - PLOT.right} y1={y(t)} y2={y(t)} />
            <text className="tick" x={PLOT.left - 6} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {MONTHS.map((m) => (
          <text key={m} className="tick" x={x(indexOf(m))} y={HEIGHT - 8}>{Number(m.slice(5, 7))}월</text>
        ))}
        <line className="limit" x1={PLOT.left} x2={WIDTH - PLOT.right} y1={y(LIMIT_RATE)} y2={y(LIMIT_RATE)} />
        <path className="series usual" d={line((d) => d.average)} />
        <path className="series now" d={line((d) => d.rate)} />
        <line className="cursor" x1={x(active)} x2={x(active)} y1={PLOT.top} y2={HEIGHT - PLOT.bottom} />
        <circle className="dot" cx={x(active)} cy={y(day.rate)} r="5" />
      </svg>
      <figcaption className="hint">
        그래프를 누르면 날짜별 값을 볼 수 있습니다. 점선은 저수율 {LIMIT_RATE}%입니다.
      </figcaption>
      <details className="sources">
        <summary>표로 보기</summary>
        <table>
          <thead><tr><th>날짜</th><th>2025년</th><th>평균</th></tr></thead>
          <tbody>
            {RESERVOIR_DAYS.filter((_, i) => i % 7 === 0).map((d) => (
              <tr key={d.date}><td>{dateLabel(d.date)}</td><td>{d.rate}%</td><td>{d.average}%</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export function Reservoir({ onBack }: Props) {
  const [saving, setSaving] = useState(SAVINGS[1])
  const low = lowestDay()
  const days = daysToLimit(saving)

  return (
    <section className="screen">
      <p className="eyebrow">2025년 강릉 가뭄 돌아보기</p>
      <h2>오봉저수지 물은 얼마나 빨리 줄었을까요?</h2>
      <p>
        2025년 저수율은 {dateLabel(low.date)} {low.rate}%까지 내려갔습니다.
        이후 비와 운반급수, 도암댐 방류 등이 겹치며 회복했습니다.
      </p>

      <Chart />

      <h3>그때 물을 더 아꼈다면</h3>
      <p>
        {dateLabel(BASE_END)} 저수율은 {rateOn(BASE_END)}%였습니다. {dateLabel(BASE_START)}부터 이날까지
        하루 평균 {dailyDrop().toFixed(2)}%p씩 줄었습니다. 비가 오지 않고 이 속도가 이어진다고 가정해
        {' '}{LIMIT_RATE}%까지 남은 날을 비교합니다.
      </p>

      <fieldset className="field">
        <legend>물 사용을 얼마나 줄일까요?</legend>
        <div className="chips three">
          {SAVINGS.map((s) => (
            <label key={s} className={saving === s ? 'chip selected' : 'chip'}>
              <input type="radio" name="saving" checked={saving === s} onChange={() => setSaving(s)} />
              {s}%
            </label>
          ))}
        </div>
      </fieldset>

      <p className="summary" aria-live="polite">
        {LIMIT_RATE}%까지 <strong>{days}일</strong>, 줄이지 않을 때({daysToLimit(0)}일)보다{' '}
        <strong>{days - daysToLimit(0)}일</strong> 더 버티는 계산입니다.
      </p>

      <p className="hint">
        {LIMIT_RATE}%는 강릉시가 시간제·격일제 제한급수를 시행하겠다고 밝힌 기준입니다.
        강릉시는 2025년 8월 14일부터 생활용수 20% 이상 절감을 권고했습니다.
      </p>
      <p className="hint">
        예측이 아니라 과거 자료로 한 가정 계산입니다. 저수율 감소에는 생활용수 말고도 농업용수, 증발,
        유입이 섞여 있어 실제 절수 효과는 이 숫자와 다를 수 있습니다. 계산 방식은 전문가 검수 전입니다.
      </p>

      <details className="sources">
        <summary>참고한 자료</summary>
        <ul>
          {RESERVOIR_SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">{s.org}, {s.title}</a> (확인일 {s.checkedAt})
            </li>
          ))}
        </ul>
      </details>

      <div className="actions">
        <button className="text" onClick={onBack}>처음으로</button>
      </div>
    </section>
  )
}
