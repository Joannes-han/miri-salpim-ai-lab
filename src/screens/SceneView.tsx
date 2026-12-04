import { sceneNotes, type Household, type Rating, type Scene } from '../../shared/scenario.ts'

interface Props {
  scene: Scene
  index: number
  total: number
  household: Household
  selected?: string
  onSelect: (optionId: string) => void
  onNext: () => void
  onBack: () => void
  onQuit: () => void
}

const RATING_LABEL: Record<Rating, string> = {
  good: '잘 준비했어요',
  ok: '조금만 더 챙겨요',
  miss: '놓치기 쉬운 부분이에요',
}

export function SceneView({ scene, index, total, household, selected, onSelect, onNext, onBack, onQuit }: Props) {
  const chosen = scene.options.find((o) => o.id === selected)
  const notes = sceneNotes(scene, household)

  return (
    <section className="screen">
      <div
        className="progress"
        role="progressbar"
        aria-label="연습 진행"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
      >
        <span style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>
      <p className="eyebrow">상황 {index + 1} / {total} · {scene.title}</p>
      <p className="situation">{scene.situation}</p>
      <h2>{scene.question}</h2>

      <div className="options">
        {scene.options.map((o) => (
          <button
            key={o.id}
            className={o.id === selected ? 'option selected' : 'option'}
            aria-pressed={o.id === selected}
            onClick={() => onSelect(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>

      {chosen && (
        <div className={`feedback ${chosen.rating}`} role="status">
          <strong>{RATING_LABEL[chosen.rating]}</strong>
          <p>{chosen.feedback}</p>
          {notes.map((n) => (
            <p key={n} className="note">우리 집 참고: {n}</p>
          ))}
          <button className="primary" onClick={onNext}>
            {index + 1 < total ? '다음 상황' : '결과 보기'}
          </button>
        </div>
      )}

      <div className="scene-nav">
        <button className="text" onClick={onBack}>{index > 0 ? '이전 상황' : '우리 집 조건 다시 고르기'}</button>
        <button className="text" onClick={onQuit}>연습 그만하기</button>
      </div>
    </section>
  )
}
