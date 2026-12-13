import { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar'

/** Maliot's Favor Assistant Live2D (Cubism) via pixi-live2d-display + pixi.js — same stack
 *  proven in pro-studio. Idle motion, auto-blink (EyeBlink group),
 *  ParamMouthOpenY driven while answering, Henshin form on Param3.
 *  Falls back to the Atlas SVG only if WebGL/model truly fails. */
export default function Live2D({ talking, mouthRef }: { talking: boolean; mouthRef?: { current: number } }) {
  const host = useRef<HTMLDivElement>(null)
  const talkingRef = useRef(talking)
  talkingRef.current = talking
  const formRef = useRef(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [furry, setFurry] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let dead = false
    let app: { destroy: (a?: boolean, b?: object) => void } | null = null
    ;(async () => {
      try {
        const w = window as unknown as { Live2DCubismCore?: unknown; PIXI?: unknown; __live2dDebug?: object }
        if (!w.Live2DCubismCore) {
          await new Promise<void>((res, rej) => {
            const s = document.createElement('script')
            s.src = '/live2d/live2dcubismcore.min.js'
            s.onload = () => res(); s.onerror = () => rej(new Error('cubism core failed'))
            document.head.appendChild(s)
          })
        }
        const PIXI = await import('pixi.js')
        w.PIXI = PIXI
        const { Live2DModel } = await import('pixi-live2d-display/cubism4')
        if (dead || !host.current) return
        const el = host.current
        const canvas = document.createElement('canvas')
        canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.style.display = 'block'
        el.appendChild(canvas)
        const pixiApp = new PIXI.Application({
          view: canvas, backgroundAlpha: 0, antialias: true,
          resolution: Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2), autoDensity: true,
          preserveDrawingBuffer: true,
        })
        app = pixiApp as never
        const model = await Live2DModel.from('/live2d/nekomi/Furry.model3.json')
        if (dead) return
        model.anchor.set(0.5, 0.5)
        pixiApp.stage.addChild(model)
        const fit = () => {
          const W = el.clientWidth, H = el.clientHeight
          if (!W || !H) return
          pixiApp.renderer.resize(W, H)
          model.scale.set(1); model.position.set(0, 0)
          const b = model.getBounds()
          const top = formRef.current > 0.5 ? 0.0 : 0.02, bottom = 0.68
          const s = Math.min((H * 0.98) / (b.height * (bottom - top)), (W * 0.96) / (b.width * 0.62))
          model.scale.set(s)
          model.position.set(W / 2 - (b.x + b.width / 2) * s, H * 0.02 - (b.y + b.height * top) * s)
        }
        fit()
        const ro = new ResizeObserver(fit); ro.observe(el)
        void model.motion('Idle').catch(() => undefined)
        const core = (model.internalModel as unknown as {
          coreModel?: { setParameterValueById: (id: string, v: number) => void }
          on?: (e: string, fn: () => void) => void
        }).coreModel
        let mouth = 0, param3 = 0
        const drive = () => {
          const live = mouthRef?.current ?? 0
          const target = live > 0.02 ? Math.min(1, live) : talkingRef.current ? 0.35 + Math.abs(Math.sin(Date.now() / 90)) * 0.6 : 0
          mouth += (target - mouth) * 0.45
          param3 += (formRef.current - param3) * 0.12
          try {
            core?.setParameterValueById('ParamMouthOpenY', mouth)
            core?.setParameterValueById('Param3', param3)
          } catch { /* param absent */ }
          w.__live2dDebug = { status: 'ready', mouth, param3, talking: talkingRef.current }
        }
        ;(model.internalModel as unknown as { on?: (e: string, fn: () => void) => void }).on?.('beforeModelUpdate', drive)
        pixiApp.ticker.add(drive)
        el.addEventListener('pointermove', (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          model.focus(e.clientX - r.left, e.clientY - r.top)
        })
        setStatus('ready')
      } catch (e) {
        if (!dead) { setError(e instanceof Error ? e.message : String(e)); setStatus('failed') }
      }
    })()
    return () => { dead = true; try { app?.destroy(true, { children: true }) } catch { /* gone */ } }
  }, [])

  if (status === 'failed') {
    return (
      <div>
        <Avatar talking={talking} />
        <p className="mt-2 text-center text-xs text-red-300">Live2D failed: {error} — Atlas fallback shown</p>
      </div>
    )
  }
  return (
    <div className="relative">
      <div ref={host} className="aspect-[320/380] w-full" role="img" aria-label="Maliot's Favor Assistant, the live 2D guide" />
      {status === 'loading' && (
        <p className="absolute inset-0 grid place-items-center font-mono text-xs tracking-widest text-cyan-300 uppercase">
          Loading Maliot's Favor Assistant…
        </p>
      )}
      <button
        onClick={() => { const v = !furry; setFurry(v); formRef.current = v ? 1 : 0 }}
        className="btn-step absolute right-2 bottom-2 min-h-11 rounded-full border border-cyan-400/40 bg-black/70 px-4 py-2 text-xs font-bold text-cyan-200"
        aria-pressed={furry}
      >
        Henshin: {furry ? 'Furry' : 'Human'}
      </button>
    </div>
  )
}
