import { useEffect, useState } from 'react'
import { SCENES, type Choices, type Household } from '../shared/scenario.ts'
import { createList, loadPlan, savePlan, type SavedPlan } from './plan.ts'
import { Intro } from './screens/Intro.tsx'
import { Setup } from './screens/Setup.tsx'
import { SceneView } from './screens/SceneView.tsx'
import { Result } from './screens/Result.tsx'
import { Checklist } from './screens/Checklist.tsx'

type Screen = 'intro' | 'setup' | 'scene' | 'result' | 'checklist'

const TEXT_SIZE_KEY = 'miri-salpim-large-text'

function loadLargeText() {
  try {
    return localStorage.getItem(TEXT_SIZE_KEY) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [household, setHousehold] = useState<Household | null>(null)
  const [choices, setChoices] = useState<Choices>({})
  const [sceneIndex, setSceneIndex] = useState(0)
  const [plan, setPlan] = useState<SavedPlan | null>(() => loadPlan())
  const [largeText, setLargeText] = useState(loadLargeText)

  // 모든 글자 크기가 rem 기준이라 뿌리 글자 크기만 바꾸면 화면 전체가 커집니다.
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText)
    try {
      localStorage.setItem(TEXT_SIZE_KEY, largeText ? '1' : '0')
    } catch {
      // 저장하지 못해도 지금 화면에는 적용됩니다.
    }
  }, [largeText])

  // 화면 이동을 브라우저 기록에 남겨, 휴대폰 뒤로가기가 앱 밖이 아니라 이전 화면으로 가게 합니다.
  const go = (next: Screen, index = 0) => {
    setScreen(next)
    setSceneIndex(index)
    history.pushState({ screen: next, index }, '')
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    history.replaceState({ screen: 'intro', index: 0 }, '')
    const onPop = (event: PopStateEvent) => {
      const nav = (event.state ?? { screen: 'intro', index: 0 }) as { screen: Screen; index: number }
      setScreen(nav.screen)
      setSceneIndex(nav.index)
      window.scrollTo(0, 0)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const start = (h: Household) => {
    setHousehold(h)
    setChoices({})
    go('scene', 0)
  }

  const nextScene = () => (sceneIndex + 1 < SCENES.length ? go('scene', sceneIndex + 1) : go('result'))

  // 화면 안의 '이전' 버튼도 휴대폰 뒤로가기와 똑같이 움직입니다.
  const prevScene = () => history.back()

  // 새로고침 뒤 뒤로가기로 돌아오면 가구 조건이나 목록이 없을 수 있어 첫 화면을 보여 줍니다.
  const view = ((screen === 'scene' || screen === 'result') && !household) || (screen === 'checklist' && !plan) ? 'intro' : screen

  const updatePlan = (next: SavedPlan) => {
    setPlan(next)
    savePlan(next)
  }

  return (
    <main className="app">
      <div className="toolbar no-print">
        <button className="text-size" aria-pressed={largeText} onClick={() => setLargeText(!largeText)}>
          {largeText ? '글자 보통으로' : '글자 크게'}
        </button>
      </div>
      {view === 'intro' && (
        <Intro
          hasPlan={plan !== null}
          onStart={() => go('setup')}
          onOpenPlan={() => go('checklist')}
        />
      )}
      {view === 'setup' && <Setup onSubmit={start} onBack={() => go('intro')} />}
      {view === 'scene' && household && (
        <SceneView
          key={SCENES[sceneIndex].id}
          scene={SCENES[sceneIndex]}
          index={sceneIndex}
          total={SCENES.length}
          household={household}
          selected={choices[SCENES[sceneIndex].id]}
          onSelect={(optionId) => setChoices({ ...choices, [SCENES[sceneIndex].id]: optionId })}
          onNext={nextScene}
          onBack={prevScene}
          onQuit={() => go('intro')}
        />
      )}
      {view === 'result' && household && (
        <Result
          household={household}
          choices={choices}
          onMakePlan={() => {
            updatePlan(createList(household, choices))
            go('checklist')
          }}
          onRestart={() => go('setup')}
        />
      )}
      {view === 'checklist' && plan && (
        <Checklist plan={plan} onChange={updatePlan} onHome={() => go('intro')} />
      )}
    </main>
  )
}
