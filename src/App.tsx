import { useState } from 'react'
import { SCENES, type Choices, type Household } from '../shared/scenario.ts'
import { createList, loadPlan, savePlan, type SavedPlan } from './plan.ts'
import { Intro } from './screens/Intro.tsx'
import { Setup } from './screens/Setup.tsx'
import { SceneView } from './screens/SceneView.tsx'
import { Result } from './screens/Result.tsx'
import { Checklist } from './screens/Checklist.tsx'
import { Reservoir } from './screens/Reservoir.tsx'

type Screen = 'intro' | 'setup' | 'scene' | 'result' | 'checklist' | 'reservoir'

export default function App() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [household, setHousehold] = useState<Household | null>(null)
  const [choices, setChoices] = useState<Choices>({})
  const [sceneIndex, setSceneIndex] = useState(0)
  const [plan, setPlan] = useState<SavedPlan | null>(() => loadPlan())

  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo(0, 0)
  }

  const start = (h: Household) => {
    setHousehold(h)
    setChoices({})
    setSceneIndex(0)
    go('scene')
  }

  const nextScene = () => {
    if (sceneIndex + 1 < SCENES.length) {
      setSceneIndex(sceneIndex + 1)
      window.scrollTo(0, 0)
    } else {
      go('result')
    }
  }

  const updatePlan = (next: SavedPlan) => {
    setPlan(next)
    savePlan(next)
  }

  return (
    <main className="app">
      {screen === 'intro' && (
        <Intro
          hasPlan={plan !== null}
          onStart={() => go('setup')}
          onOpenPlan={() => go('checklist')}
          onOpenReservoir={() => go('reservoir')}
        />
      )}
      {screen === 'reservoir' && <Reservoir onBack={() => go('intro')} />}
      {screen === 'setup' && <Setup onSubmit={start} onBack={() => go('intro')} />}
      {screen === 'scene' && household && (
        <SceneView
          key={SCENES[sceneIndex].id}
          scene={SCENES[sceneIndex]}
          index={sceneIndex}
          total={SCENES.length}
          household={household}
          selected={choices[SCENES[sceneIndex].id]}
          onSelect={(optionId) => setChoices({ ...choices, [SCENES[sceneIndex].id]: optionId })}
          onNext={nextScene}
        />
      )}
      {screen === 'result' && household && (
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
      {screen === 'checklist' && plan && (
        <Checklist plan={plan} onChange={updatePlan} onHome={() => go('intro')} />
      )}
    </main>
  )
}
