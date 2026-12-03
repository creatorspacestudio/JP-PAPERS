import { useEffect, useRef, useState } from 'react'

const FRAME_COUNT = 48
const DURATION = 2400

export default function Loader({ onDone }) {
  const canvasRef = useRef(null)
  const [progress, setProgress] = useState(() => {
    const jp = window.__jp
    return jp ? Math.round((jp.got || 0) / FRAME_COUNT * 100) : 0
  })

  useEffect(() => {
    const jp = window.__jp || { got: 0, fr: [], load() {}, boost() {} }
    const canvas = canvasRef.current
    const ctx = canvas?.getContext?.('2d')
    let disposed = false
    let startedAt = 0
    let raf = 0
    let finishTimer = 0

    const finish = () => {
      if (disposed) return
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (finishTimer) clearTimeout(finishTimer)
      jp.cb = null
      onDone()
    }

    // Never let a decorative intro block the actual website.
    finishTimer = window.setTimeout(finish, 3500)

    const updateProgress = () => {
      if (!disposed) setProgress(Math.min(100, Math.round((jp.got || 0) / FRAME_COUNT * 100)))
    }
    jp.cb = updateProgress
    try {
      jp.load?.()
      jp.boost?.()
    } catch (error) {
      console.warn('JP Papers loader preload failed:', error)
    }
    updateProgress()

    const nearestLoaded = (index, direction) => {
      for (let i = index; i >= 0 && i < FRAME_COUNT; i += direction) {
        if (jp.fr?.[i]) return i
      }
      return -1
    }

    const draw = (position) => {
      if (!ctx) return
      const current = Math.max(0, Math.min(FRAME_COUNT - 1, Math.floor(position)))
      const first = nearestLoaded(current, -1)
      const second = nearestLoaded(Math.min(FRAME_COUNT - 1, current + 1), 1)
      const fallback = first >= 0 ? first : second
      if (fallback < 0) return
      try {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.globalAlpha = 1
        ctx.drawImage(jp.fr[fallback], 0, 0, canvas.width, canvas.height)
        if (second >= 0 && second !== fallback) {
          ctx.globalAlpha = Math.max(0, Math.min(1, position - fallback))
          ctx.drawImage(jp.fr[second], 0, 0, canvas.width, canvas.height)
          ctx.globalAlpha = 1
        }
      } catch (error) {
        console.warn('JP Papers loader frame could not be drawn:', error)
      }
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const step = (now) => {
      if (disposed) return
      if (!startedAt) startedAt = now
      const elapsed = now - startedAt
      if (ctx && !reduceMotion) draw((elapsed / DURATION) * (FRAME_COUNT - 1))
      if (elapsed >= (reduceMotion ? 500 : DURATION)) {
        finish()
        return
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    return () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (finishTimer) clearTimeout(finishTimer)
      jp.cb = null
    }
  }, [])

  return (
    <div className="loader" role="status" aria-label="Loading JP Paper & Packaging Industries">
      <div className="lwrap">
        <canvas ref={canvasRef} width="672" height="384" aria-hidden="true" />
      </div>
      <div className="lw">
        <div className="lnum">{progress}%</div>
        <div className="ltrack" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}>
          <i style={{ width: `${progress}%` }} />
        </div>
        <p className="lmsg">Preparing JP Paper &amp; Packaging Industries…</p>
        <span className="lline" />
      </div>
      <button className="skip" type="button" onClick={onDone}>Skip intro</button>
    </div>
  )
}
