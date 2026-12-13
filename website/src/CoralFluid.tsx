import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { createFluid } from './lib/fluid'
import './lib/fluid.css'

/** V3 Coral-4 fluid background — PavelDoGreat stable-fluids sim (tkabalin
 * WebGL-Fluid-Background lineage, proven pro-studio code) in the coral
 * profile: #FF6B5B/#FF7F50 coral, peach, teal contrast, violet.
 * Never frozen on phones (low-cost mobile config), auto ambient splats
 * drift with no pointer, pointer/touch stirs. ErrorBoundary + animated
 * CSS fallback: no-WebGL never black-pages. */
const MOTES = [
  ['6%','12%',13,'255,107,91',220,90,'18s'],['18%','68%',15,'255,127,80',-190,-120,'22s'],
  ['28%','22%',10,'255,171,145',160,140,'16s'],['38%','78%',14,'45,212,191',-240,80,'24s'],
  ['48%','10%',11,'255,107,91',200,-70,'20s'],['58%','62%',16,'167,139,250',-170,130,'26s'],
  ['68%','28%',10,'255,127,80',230,-110,'17s'],['78%','72%',14,'255,90,140',-210,-90,'23s'],
  ['88%','18%',12,'45,212,191',180,120,'19s'],['12%','42%',9,'255,171,145',-150,160,'21s'],
  ['92%','48%',15,'255,107,91',-260,60,'25s'],['45%','45%',11,'167,139,250',190,-140,'18s'],
  ['88%','82%',15,'255,127,80',-240,-100,'20s'],['68%','88%',12,'45,212,191',200,-120,'22s'],
  ['30%','88%',13,'255,90,140',-180,-140,'24s'],['95%','65%',11,'255,171,145',-220,90,'19s'],
] as const

export class FluidBoundary extends Component<{ children: ReactNode }, { dead: boolean }> {
  state = { dead: false }
  static getDerivedStateFromError() { return { dead: true } }
  render() {
    if (this.state.dead) return <div className="coral-fallback pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
    return this.props.children
  }
}

export default function CoralFluid() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  const [reduced] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (reduced || failed) return
    const canvas = ref.current; if (!canvas) return
    let destroy: (() => void) | undefined
    try {
      destroy = createFluid(canvas, {
        mobile: matchMedia('(pointer: coarse)').matches || innerWidth < 768,
        onFatal: () => setFailed(true),
      })
    } catch { setFailed(true) }
    return () => destroy?.()
  }, [reduced, failed])
  if (reduced || failed) return <div className="coral-fallback pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
  return (
    <div className="fluid-drift pointer-events-none fixed inset-0 z-0" aria-hidden="true" data-coral-fluid>
      <div className="coral-fallback fluid-underlay absolute" />
      <canvas ref={ref} className="fluid-canvas absolute block" />
      <div className="fluid-motes absolute inset-0">
        {MOTES.map(([l, t, s, c, dx, dy, d], i) => (
          <span key={i} className="fluid-mote" style={{
            left: l, top: t, width: s, height: s,
            background: `radial-gradient(circle, rgba(${c},.95), rgba(${c},.35) 45%, transparent 70%)`,
            ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px`,
            animationDuration: d, animationDelay: `${-i * 1.7}s`,
          }} />
        ))}
      </div>
    </div>
  )
}

/** Colourful-portfolio cursor glow: springy radial halo following pointer. */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    let x = innerWidth / 2, y = innerHeight / 3, tx = x, ty = y, raf = 0
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY }
    const loop = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08 // spring lag (Layer2D physics feel)
      if (ref.current) ref.current.style.transform = `translate(${x - 260}px,${y - 260}px)`
      raf = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', move, { passive: true }); raf = requestAnimationFrame(loop)
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ref} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[1] h-[520px] w-[520px] rounded-full opacity-60 mix-blend-screen"
    style={{ background: 'radial-gradient(circle, rgba(255,107,91,.20), rgba(167,139,250,.10) 45%, transparent 68%)' }} />
}
