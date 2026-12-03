import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import crypto from 'node:crypto'
import admin from 'firebase-admin'

const app = express()
app.disable('x-powered-by')
app.use(helmet())
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean)
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
  return callback(new Error('Origin not allowed'))
}}))
app.use(express.json({ limit: '1mb' }))

let firebaseReady = false
try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
    firebaseReady = true
  }
} catch (error) {
  console.error('Firebase Admin initialization failed:', error.message)
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'jp-papers-api', firebaseAdmin: firebaseReady }))
app.get('/', (_req, res) => res.json({ service: 'JP Papers API', health: '/health' }))

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''))
  const right = Buffer.from(String(b || ''))
  return left.length === right.length && crypto.timingSafeEqual(left, right)
}


const bootstrapAttempts = new Map()
function limitBootstrap(req, res, next) {
  const key = req.ip || 'unknown'
  const now = Date.now()
  const entry = bootstrapAttempts.get(key) || { count: 0, start: now }
  if (now - entry.start > 15 * 60 * 1000) { entry.count = 0; entry.start = now }
  entry.count += 1
  bootstrapAttempts.set(key, entry)
  if (entry.count > 6) return res.status(429).json({ error: 'Too many setup attempts. Try again later.' })
  next()
}
async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : ''
    if (!token || !firebaseReady) return res.status(401).json({ error: 'Authentication required.' })
    const decoded = await admin.auth().verifyIdToken(token)
    if (decoded.admin !== true) return res.status(403).json({ error: 'Administrator access required.' })
    req.adminUser = decoded
    next()
  } catch {
    return res.status(401).json({ error: 'Authentication required.' })
  }
}

app.post('/admin/bootstrap', limitBootstrap, async (req, res) => {
  try {
    if (!firebaseReady) return res.status(503).json({ error: 'Admin service is not configured.' })
    const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
    const bootstrapSecret = process.env.ADMIN_BOOTSTRAP_SECRET || ''
    if (!adminEmail || !bootstrapSecret) return res.status(503).json({ error: 'Admin setup is not configured.' })

    const authorization = req.headers.authorization || ''
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : ''
    if (!token) return res.status(401).json({ error: 'Authentication required.' })

    const decoded = await admin.auth().verifyIdToken(token)
    const suppliedEmail = String(req.body?.email || '').trim().toLowerCase()
    const tokenEmail = String(decoded.email || '').trim().toLowerCase()
    if (decoded.email_verified !== true || tokenEmail !== adminEmail || suppliedEmail !== adminEmail) {
      return res.status(403).json({ error: 'This account is not authorized for admin setup.' })
    }
    if (!safeEqual(req.headers['x-admin-bootstrap'], bootstrapSecret)) {
      return res.status(403).json({ error: 'Admin setup could not be verified.' })
    }

    const user = await admin.auth().getUser(decoded.uid)
    await admin.auth().setCustomUserClaims(decoded.uid, { ...(user.customClaims || {}), admin: true })
    return res.json({ ok: true, message: 'Admin access enabled. Sign in again to refresh permissions.' })
  } catch (error) {
    console.error('Admin bootstrap failed:', error.message)
    return res.status(500).json({ error: 'Admin setup could not be completed.' })
  }
})


app.get('/admin/users', requireAdmin, async (_req, res) => {
  try {
    const result = await admin.auth().listUsers(1000)
    res.json({ users: result.users.map(user => ({
      uid: user.uid, email: user.email || '', displayName: user.displayName || '',
      disabled: user.disabled, emailVerified: user.emailVerified,
      creationTime: user.metadata.creationTime || ''
    })) })
  } catch (error) {
    console.error('Admin user list failed:', error.message)
    res.status(500).json({ error: 'User list could not be loaded.' })
  }
})

app.patch('/admin/users/:uid', requireAdmin, async (req, res) => {
  try {
    const uid = String(req.params.uid || '')
    if (!uid || uid === req.adminUser.uid) return res.status(400).json({ error: 'This account cannot be changed here.' })
    const disabled = req.body?.disabled
    if (typeof disabled !== 'boolean') return res.status(400).json({ error: 'A valid disabled value is required.' })
    await admin.auth().updateUser(uid, { disabled })
    res.json({ ok: true })
  } catch (error) {
    console.error('Admin user update failed:', error.message)
    res.status(500).json({ error: 'User status could not be updated.' })
  }
})

const port = Number(process.env.PORT || 10000)
app.listen(port, '0.0.0.0', () => console.log(`JP Papers API listening on ${port}`))
