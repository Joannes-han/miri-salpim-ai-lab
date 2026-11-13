import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { isValidChoices, isValidHousehold } from '../shared/scenario.ts'
import { createLimiter } from './limits.ts'

try {
  process.loadEnvFile()
} catch {
  // .env가 없으면 AI 없이 기본 설명으로 동작합니다.
}

// .env를 읽은 뒤에 AI 클라이언트가 만들어지도록 나중에 불러옵니다.
const { explain } = await import('./explain.ts')

const here = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(here, '..', 'dist')
// 개발 때는 --port로 고정합니다. 화면 개발 서버의 PORT 환경 변수와 겹치지 않게 하기 위해서입니다.
const portFlag = process.argv.indexOf('--port')
const port = Number(portFlag >= 0 ? process.argv[portFlag + 1] : process.env.PORT) || 8787
const allowAi = createLimiter(Number(process.env.AI_DAILY_LIMIT) || 300, 5)
// 키가 없으면 유료 API를 부르지 않고 기본 설명만 씁니다.
const aiEnabled = Boolean(process.env.ANTHROPIC_API_KEY)

const app = express()
app.use(express.json({ limit: '10kb' }))

// 가구 조건과 선택값만 받습니다. 요청 내용은 기록하지 않습니다.
app.post('/api/explain', async (req, res) => {
  const { household, choices } = req.body ?? {}
  if (!isValidHousehold(household) || !isValidChoices(choices)) {
    res.status(400).json({ error: '입력값을 확인해 주세요.' })
    return
  }
  res.json(await explain(household, choices, aiEnabled && allowAi(req.ip ?? 'unknown')))
})

app.use(express.static(dist))
app.get('/{*path}', (_req, res) => res.sendFile(path.join(dist, 'index.html')))

app.listen(port, () => console.log(`미리 살핌 서버: http://localhost:${port}`))
