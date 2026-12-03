import express from 'express'
import cors from 'cors'
import helmet from 'helmet'

const app = express()
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: (process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean) }))
app.use(express.json({ limit: '1mb' }))

app.get('/health', (_req, res) => res.json({ ok: true, service: 'jp-papers-api', timestamp: new Date().toISOString() }))
app.get('/', (_req, res) => res.json({ service: 'JP Papers API', health: '/health' }))

const port = Number(process.env.PORT || 10000)
app.listen(port, '0.0.0.0', () => console.log(`JP Papers API listening on ${port}`))
