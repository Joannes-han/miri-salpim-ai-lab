import { useState } from 'react'
import type { Household, HouseholdSize } from '../../shared/scenario.ts'

interface Props {
  onSubmit: (household: Household) => void
  onBack: () => void
}

const SIZES: { value: HouseholdSize; label: string }[] = [
  { value: '1', label: '1명' },
  { value: '2', label: '2명' },
  { value: '3-4', label: '3~4명' },
  { value: '5+', label: '5명 이상' },
]

interface ChoiceProps<T> {
  legend: string
  hint?: string
  name: string
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
}

function ChoiceGroup<T extends string | boolean>({ legend, hint, name, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="field">
      <legend>{legend}</legend>
      {hint && <p className="hint">{hint}</p>}
      <div className="chips">
        {options.map((o) => (
          <label key={String(o.value)} className={value === o.value ? 'chip selected' : 'chip'}>
            <input
              type="radio"
              name={name}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const YES_NO = [
  { value: true, label: '있어요' },
  { value: false, label: '없어요' },
]

const NEED_HELP = [
  { value: true, label: '필요해요' },
  { value: false, label: '괜찮아요' },
]

export function Setup({ onSubmit, onBack }: Props) {
  const [size, setSize] = useState<HouseholdSize | null>(null)
  const [mobilityHelp, setMobilityHelp] = useState<boolean | null>(null)
  const [hasCar, setHasCar] = useState<boolean | null>(null)
  const ready = size !== null && mobilityHelp !== null && hasCar !== null

  return (
    <section className="screen">
      <h2>우리 집은 어떤가요?</h2>
      <p className="lead small">조건에 맞춰 연습 내용이 달라집니다.</p>
      <ChoiceGroup legend="함께 사는 사람" name="size" options={SIZES} value={size} onChange={setSize} />
      <ChoiceGroup
        legend={size === '1' ? '이동할 때 도움이 필요하신가요?' : '이동에 도움이 필요한 가족'}
        hint={size === '1' ? '무거운 물을 옮기기 어려운 경우 등' : '어르신, 어린아이, 몸이 불편한 가족 등'}
        name="mobility"
        options={size === '1' ? NEED_HELP : YES_NO}
        value={mobilityHelp}
        onChange={setMobilityHelp}
      />
      <ChoiceGroup legend="쓸 수 있는 차량" name="car" options={YES_NO} value={hasCar} onChange={setHasCar} />
      <div className="actions">
        <button
          className="primary"
          disabled={!ready}
          onClick={() => ready && onSubmit({ size, mobilityHelp, hasCar })}
        >
          다음
        </button>
        <button className="text" onClick={onBack}>처음으로</button>
      </div>
    </section>
  )
}
