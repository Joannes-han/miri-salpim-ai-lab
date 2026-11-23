interface Props {
  hasPlan: boolean
  onStart: () => void
  onOpenPlan: () => void
  onOpenReservoir: () => void
}

export function Intro({ hasPlan, onStart, onOpenPlan, onOpenReservoir }: Props) {
  return (
    <section className="screen intro">
      <p className="eyebrow">우리집 재난 리허설</p>
      <h1>미리 살핌</h1>
      <p className="lead">
        물이 끊기기 전에, 우리 집 준비를 5분만 연습해 보세요.
      </p>
      <p className="lead small">
        강릉 아파트에 사는 가구를 위한 가뭄 연습입니다.
      </p>
      <ol className="steps">
        <li>우리 집 조건을 고릅니다</li>
        <li>가뭄 상황 6개에서 행동을 선택합니다</li>
        <li>우리 집 준비 목록을 완성합니다</li>
      </ol>
      <div className="actions">
        <button className="primary" onClick={onStart}>연습 시작하기</button>
        {hasPlan && (
          <button className="secondary" onClick={onOpenPlan}>저장한 준비 목록 보기</button>
        )}
        <button className="secondary" onClick={onOpenReservoir}>2025년 저수율과 절수 효과 보기</button>
      </div>
      <p className="notice">
        평상시 연습용 서비스입니다. 실제 재난 때는 시청과 재난문자의 공식 안내를 따르세요.
        이름과 주소는 묻지 않습니다. 내용은 전문가 검수 전 시험판입니다.
      </p>
    </section>
  )
}
