import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/** Three.js dotted globe with flight arcs — the kit's subject, not a cube. */
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2))
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.z = 7.2
    const group = new THREE.Group()
    group.rotation.z = 0.18
    scene.add(group)

    // dotted sphere (fibonacci)
    const N = 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3)
    const cold = new THREE.Color('#35d6ff'), warm = new THREE.Color('#ff5a4a'), dim = new THREE.Color('#1d4b5c')
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963
      pos.set([Math.cos(th) * r * 2.35, y * 2.35, Math.sin(th) * r * 2.35], i * 3)
      const c = Math.random() < 0.06 ? warm : Math.random() < 0.5 ? cold : dim
      col.set([c.r, c.g, c.b], i * 3)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
    group.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, opacity: 0.95 })))

    // wireframe shell
    group.add(new THREE.Mesh(
      new THREE.SphereGeometry(2.34, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0x0e2a36, wireframe: true, transparent: true, opacity: 0.35 }),
    ))

    // flight arcs + travelling pulses
    const pulses: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; t: number; speed: number }[] = []
    const ll = (lat: number, lon: number) => {
      const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180
      return new THREE.Vector3(-2.35 * Math.sin(phi) * Math.cos(theta), 2.35 * Math.cos(phi), 2.35 * Math.sin(phi) * Math.sin(theta))
    }
    const routes: [number, number, number, number, number][] = [
      [23, 12, -3, -62, 0xff5a4a],   // Sahara -> Amazon (the demo)
      [44.8, 20.4, 51.5, -0.1, 0x35d6ff], // Belgrade -> London
      [40.7, -74, 35.7, 139.7, 0xf2a03a],
      [-33.9, 18.4, 25.2, 55.3, 0x39d353],
      [64.1, -21.9, 37.8, -122.4, 0x2f8dff],
    ]
    for (const [la1, lo1, la2, lo2, color] of routes) {
      const a = ll(la1, lo1), b = ll(la2, lo2)
      const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(3.15)
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(64)),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }),
      )
      group.add(line)
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color }))
      group.add(mesh)
      pulses.push({ mesh, curve, t: Math.random(), speed: 0.12 + Math.random() * 0.1 })
    }

    let mx = 0, my = 0, lastScroll = scrollY, scrollSpin = 0
    const onMove = (e: PointerEvent) => { mx = (e.clientX / innerWidth - 0.5); my = (e.clientY / innerHeight - 0.5) }
    addEventListener('pointermove', onMove, { passive: true })
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    resize(); addEventListener('resize', resize)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, last = performance.now(), visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { rootMargin: '80px' })
    io.observe(canvas)
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      if (!reduced) {
        // V4: scroll drives spin + zoom; pointer parallax stays.
        const sy = scrollY, prog = Math.min(sy / Math.max(innerHeight, 1), 1)
        scrollSpin += (sy - lastScroll) * 0.0016; lastScroll = sy
        group.rotation.y += dt * 0.12 + scrollSpin; scrollSpin *= 0.88
        camera.position.z += ((7.2 - prog * 1.7) - camera.position.z) * 0.06
        group.position.y += ((prog * 0.55) - group.position.y) * 0.06
        group.rotation.x += ((my * 0.35) - group.rotation.x) * 0.04
        group.position.x += ((mx * 0.4) - group.position.x) * 0.04
        for (const p of pulses) { p.t = (p.t + dt * p.speed) % 1; p.mesh.position.copy(p.curve.getPoint(p.t)) }
      }
      if (visible && !document.hidden) renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('resize', resize); renderer.dispose() }
  }, [])
  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />
}
