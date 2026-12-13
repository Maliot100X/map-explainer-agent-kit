import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowRight, ArrowUpRight, Check, Copy, Globe2, Layers, Mail, MapPin,
  MessageSquare, Mic, Phone, PhoneOff, Play, Radio, Send, Sparkles, Star, Terminal, Timer,
  Volume2, Wind, Clapperboard, BookOpen, FolderGit2, Bot, MessagesSquare, Users, GitFork, CircleAlert,
} from 'lucide-react'
const Globe = lazy(() => import('./Globe'))
const Live2D = lazy(() => import('./Live2D'))
import CoralFluid, { CursorGlow, FluidBoundary } from './CoralFluid'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { Marquee } from '@/components/ui/marquee'
import { BorderBeam } from '@/components/ui/border-beam'
import { NumberTicker } from '@/components/ui/number-ticker'
import { ShimmerButton } from '@/components/ui/shimmer-button'
import { Spotlight } from '@/components/ui/spotlight'
import { BackgroundBeams } from '@/components/ui/background-beams'
import { CardContainer, CardBody, CardItem } from '@/components/ui/3d-card'
import BlurText from '@/components/BlurText'
import Aurora from '@/components/Aurora'
import SpotlightCard from '@/components/SpotlightCard'
import { SAMPLE_QUESTIONS, answerQuestion } from './kb'
import { VoiceCall, type CallState } from './voice'

gsap.registerPlugin(ScrollTrigger)

const Github = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28c1.06.66 1.54 1.54v2.29c0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
)
const Twitter = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"/></svg>
)


const REPO = 'https://github.com/Maliot100X/map-explainer-agent-kit'
const X_URL = 'https://x.com/CLAWRENAi'
const CURL = 'curl -fsSL https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.sh | bash'
const IRM = 'irm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex'
const AGENT_PROMPT = `You are setting up the Map Explainer Agent Kit for me, exactly as shipped.
Do every step, skip nothing, and prove each part works before saying it is ready.

REPO: https://github.com/Maliot100X/map-explainer-agent-kit

1. INSTALL (one command)
   macOS/Linux:
     curl -fsSL https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.sh | bash
   Windows PowerShell:
     irm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex
   Prerequisites: git, Node 18+, Python 3.10+, ffmpeg. If one is missing,
   tell me exactly what to install and stop - do not fake the setup.

2. VERIFY what the installer left behind: skill at ~/.claude/skills/map-explainer/
   (SKILL.md, voice_sync.py, sfx_mix.py, assets/template/, references/),
   voice-env with kokoro-onnx + faster-whisper + soundfile + numpy + scipy
   (hf-xet removed), Kokoro models downloaded, Playwright + Chromium ready.
   Read the installed SKILL.md fully - it is the law for this workflow.

3. PROVE IT: voice_sync.py on a 2-3 sentence script (every "heard" line must
   match), sfx_mix.py mix exactly FILM.duration at -16 LUFS, render stills
   and actually look at out/sheet.jpg. Report real paths and durations.

4. MAKE MY FIRST VIDEO
   Topic: [WRITE YOUR TOPIC HERE]   Length: [e.g. 45 seconds]
   Research real sources first, name them on screen, never invent a number.
   Script at 2.5 words/second. Every film.js time comes from words.json.
   Write only film.js - never rewrite engine.js. Check stills, then render
   1080x1920, 30 fps. Deliver MP4 + cover + captions. Do not post anything
   without my explicit go-ahead.`

type Tab = 'home' | 'repos' | 'agent' | 'community' | 'discussion'
const TABS: { id: Tab; label: string; icon: typeof Globe2 }[] = [
  { id: 'home', label: 'Home', icon: Globe2 },
  { id: 'repos', label: 'Repos', icon: FolderGit2 },
  { id: 'agent', label: 'Live Agent', icon: Bot },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'discussion', label: 'Discussion', icon: MessagesSquare },
]

function useHashTab(): [Tab, (t: Tab) => void] {
  const read = (): Tab => {
    const h = location.hash.replace('#', '') as Tab
    return TABS.some(t => t.id === h) ? h : 'home'
  }
  const [tab, setTab] = useState<Tab>(read)
  useEffect(() => {
    const on = () => { setTab(read()); scrollTo({ top: 0 }) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return [tab, t => { location.hash = t }]
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      className="btn-step inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text) } catch {
          const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta)
          ta.select(); document.execCommand('copy'); ta.remove()
        }
        setDone(true); setTimeout(() => setDone(false), 2000)
      }}
      aria-label={`Copy ${label}`}
    >
      {done ? <Check size={16} /> : <Copy size={16} />} {done ? 'Copied' : label}
    </button>
  )
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <span className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-indigo-200 uppercase">
          <Terminal size={13} /> {label}
        </span>
        <CopyBtn text={code} label="Copy" />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-all text-cyan-100">{code}</pre>
    </div>
  )
}

const TOOLS = [
  { icon: Mic, color: '#35d6ff', name: 'Kokoro-82M voice', body: 'Documentary narration synthesized locally through kokoro-onnx. Six voices, zero API cost, −16 LUFS out of the box.' },
  { icon: Timer, color: '#f2a03a', name: 'faster-whisper timings', body: 'Every spoken word stamped with start/end. Captions, camera arrivals and counters land on the exact word that names them.' },
  { icon: Volume2, color: '#ff5a4a', name: 'Synthesized sound design', body: 'Whooshes, cinematic hits, pentatonic blooms, counter ticks and a ducked ambient bed — all generated in code, nothing to license.' },
  { icon: Clapperboard, color: '#39d353', name: 'Playwright render', body: 'A code-drawn engine renders every frame in Chromium: satellite map, flying camera, glowing layers. 1080×1920, 30 fps MP4.' },
  { icon: Layers, color: '#2f8dff', name: 'film.js layers', body: 'Zones, highlighted countries, wind streaks, arrows, rings, pulses, emoji props, titles, counters with sources, mood grades.' },
  { icon: BookOpen, color: '#e8e8e8', name: 'Research-first rules', body: 'The skill is the law: real sources named on screen, never an invented statistic, one shot per sentence, stills checked before render.' },
]

const STEPS = [
  ['Research', 'Real sources first. Every number that will appear on screen gets a named source — nothing invented, ever.'],
  ['Script', 'One sentence per line at 2.5 words per second: hook, what normally happens, what changes, one hard number, why it matters.'],
  ['Voice + timings', 'Kokoro narrates; faster-whisper stamps every word. From here, words.json is the single clock for the whole film.'],
  ['film.js', 'Camera path and layers written against those timings. Something new every 1–2 seconds, staggered, one meaning per colour.'],
  ['Sound design', 'sfx_mix.py reads the film and places a synthesized cue on every move and entrance, ducked under the voice.'],
  ['Look, then render', 'Contact sheet of stills first — placement cannot be judged from code. Fix, look again, then render the final MP4.'],
]

function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  return (
    <span ref={ref} className="magnetic"
      onPointerMove={e => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect()
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.28}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)` }}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = '' }}>
      {children}
    </span>
  )
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/\\<>#*+'
function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0, started = false
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || started) return
      started = true; io.disconnect()
      const t0 = performance.now()
      const tick = (now: number) => {
        const k = Math.min((now - t0) / 750, 1)
        const solved = Math.floor(k * text.length)
        el.textContent = text.slice(0, solved) + [...text.slice(solved)].map(c =>
          c === ' ' ? ' ' : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]).join('')
        if (k < 1) raf = requestAnimationFrame(tick); else el.textContent = text
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = text }
  }, [text])
  return <span ref={ref}>{text}</span>
}

function Home({ go }: { go: (t: Tab) => void }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-in', { y: 36, opacity: 0, filter: 'blur(10px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.05, stagger: 0.13, ease: 'power3.out', delay: 0.1, clearProps: 'filter' })
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el => {
        gsap.fromTo(el, { y: 44, opacity: 0, filter: 'blur(8px)' }, {
          y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', clearProps: 'filter',
          scrollTrigger: { trigger: el, start: 'top 86%' },
        })
      })
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduced) {
        // Horizontal tools track (desktop pin; mobile native snap scroll)
        const mm = gsap.matchMedia()
        mm.add('(min-width: 768px)', () => {
          const track = root.current?.querySelector<HTMLElement>('.tools-track')
          if (!track) return
          const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80)
          gsap.to(track, { x: () => -dist(), ease: 'none',
            scrollTrigger: { trigger: '.tools-pin', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true } })
        })
        // Pinned how-it-works (Scrolltide selene style): stage pins,
        // step cards stack in with scroll, HUD counts progress.
        const cards = gsap.utils.toArray<HTMLElement>('.pin-card')
        const hudStep = root.current?.querySelector('.hud-step')
        const hudBar = root.current?.querySelector<HTMLElement>('.hud-bar')
        gsap.set(cards.slice(1), { yPercent: 125, rotate: 3, opacity: 0, scale: 0.96 })
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: '.pin-stage', start: 'top top', end: `+=${cards.length * 75}%`,
            pin: true, scrub: 0.6, anticipatePin: 1,
            onUpdate: self => {
              const idx = Math.min(cards.length, Math.floor(self.progress * cards.length) + 1)
              if (hudStep) hudStep.textContent = `STEP ${idx} / ${cards.length}`
              if (hudBar) hudBar.style.transform = `scaleX(${self.progress})`
            },
          },
        })
        cards.forEach((card, i) => {
          if (i === 0) { tl.to(card, { scale: 0.92, opacity: 0.14, duration: 1 }, 0.55); return }
          tl.to(card, { yPercent: 0, rotate: 0, opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }, i - 0.45)
          if (i < cards.length - 1) tl.to(card, { scale: 0.92, opacity: 0.14, duration: 1 }, i + 0.55)
        })
        tl.to({}, { duration: 0.4 })
        // Scrubbed parallax layers
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach(el => {
          gsap.to(el, { yPercent: Number(el.dataset.parallax), ease: 'none',
            scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
        // Marquee speeds + skews with scroll velocity
        const band = root.current?.querySelector<HTMLElement>('.band')
        if (band) ScrollTrigger.create({ onUpdate: self => {
          const v = Math.min(Math.abs(self.getVelocity()) / 900, 1)
          band.style.setProperty('--duration', `${28 - v * 19}s`)
          band.style.transform = `skewX(${Math.max(-4, Math.min(4, self.getVelocity() / -700))}deg)`
        } })
      }
      gsap.to('.hero-globe', {
        yPercent: 18, opacity: 0.35, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root}>
      {/* HERO */}
      <section className="hero relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pt-24 pb-16 sm:px-10">
        <div className="hero-globe pointer-events-none absolute inset-0 mx-auto aspect-square max-h-[92svh] w-full max-w-[880px] opacity-90">
          <Suspense fallback={null}><Globe /></Suspense>
        </div>
        <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" fill="#ff6b5b" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 opacity-50"><Aurora colorStops={["#ff6b5b","#a78bfa","#2dd4bf"]} amplitude={0.9} blend={0.65} /></div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(18,8,24,.72)_88%)]" />
        <div className="blob" data-parallax="-46" style={{width:340,height:340,left:'-4%',top:'8%',background:'#ff6b5b'}} />
        <div className="blob" data-parallax="38" style={{width:280,height:280,right:'2%',bottom:'6%',background:'#2dd4bf',animationDelay:'-4s'}} />
        <div className="relative mx-auto w-full max-w-6xl">
          <p className="hero-in eyebrow">Free · Open source · Runs on your machine</p>
          <h1 className="hero-in grad-text mt-4 max-w-4xl font-[family-name:var(--font-display)] text-[13vw] leading-[0.95] font-extrabold tracking-tight sm:text-7xl lg:text-8xl">
            <span className="block">Make the map</span>
            <span className="block">tell the story.</span>
          </h1>
          <p className="hero-in mt-6 max-w-xl text-lg leading-relaxed text-indigo-100">
            Voiced, sound-designed vertical map explainers — every frame drawn by code.
            A satellite world map fills the frame, the camera flies between places, and
            glowing zones, arrows and counting numbers land exactly on the narration.
            <span className="text-white"> No video model. No editor. No stock footage.</span>
          </p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><a href={X_URL} target="_blank" rel="noreferrer" className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><Twitter size={18} /> Follow @CLAWRENAi</a></Magnetic>
            <Magnetic><a href={REPO} target="_blank" rel="noreferrer" className="btn-step glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-bold text-white"><Star size={18} className="text-amber-300" /> Star on GitHub</a></Magnetic>
            <Magnetic><ShimmerButton onClick={() => go('agent')} className="min-h-12 font-bold">
              Ask Maliot's Favor Assistant <ArrowRight size={18} className="ml-2" /></ShimmerButton></Magnetic>
          </div>
          <p className="hero-in mt-5 max-w-xl text-sm text-indigo-200">
            Follow <a className="underline-draw font-semibold text-white" href={X_URL} target="_blank" rel="noreferrer">@CLAWRENAi</a> —
            grateful if you found this helpful. If you loved the free tool, please leave a star.
          </p>
          <div className="hero-in mt-6"><RepoStats /></div>
          <div className="hero-in mt-10 flex flex-wrap gap-x-8 gap-y-3 font-mono text-xs tracking-wider text-indigo-200 uppercase">
            <span><b className="text-white"><NumberTicker value={1080} />×<NumberTicker value={1920} /></b> · 30 fps</span>
            <span><b className="text-white">6</b> local voices</span>
            <span><b className="text-white">0</b> API bills</span>
            <span><b className="text-white">1</b> command install</span>
          </div>
        </div>
      </section>

      {/* MARQUEE — Magic UI */}
      <Marquee pauseOnHover className="band py-3 [--duration:28s]" aria-hidden="true">
        {['Satellite map','Flying camera','Word-timed captions','Glowing zones','Counting numbers','Synthesized SFX','Sources on screen','Drawn by code'].map(w => (
          <span key={w} className="mx-4 flex items-center gap-8 font-mono text-xs tracking-[.25em] whitespace-nowrap text-indigo-200/85 uppercase">{w}<span className="text-cyan-400">◆</span></span>
        ))}
      </Marquee>

      {/* DEMOS */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-10">
        <p className="reveal eyebrow">Made with this exact setup</p>
        <h2 className="reveal mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-5xl"><Scramble text="Watch them play" /></h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            { title: 'The Sahara Feeds the Amazon', meta: '31s · 27.7M tons of dust cross the Atlantic', src: 'https://github.com/user-attachments/assets/fae4c5b2-d2ac-4cd8-b09e-2906de1d3460', poster: '/images/sahara-amazon-cover.jpg', sheet: '/images/sahara-sheet.jpg', code: `${REPO}/blob/main/examples/sahara-amazon/film.js` },
            { title: 'Serbia Factory Explosions', meta: '56s · breaking-news explainer, researched same day', src: 'https://github.com/user-attachments/assets/01650fab-55e2-48e0-90e5-405b0bd09e7d', poster: '/images/serbia-baric-cover.jpg', sheet: '/images/serbia-sheet.jpg', code: `${REPO}/blob/main/examples/serbia-baric/film.js` },
          ].map(v => (
            <Card key={v.title} className="reveal card-lift glass overflow-hidden rounded-3xl border-white/10 bg-transparent py-0">
              <video controls playsInline preload="metadata" poster={v.poster} src={v.src} className="hover-zoom aspect-[9/16] max-h-[560px] w-full bg-black object-contain" />
              <div className="p-5">
                <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Play size={18} className="text-cyan-300" />{v.title}</h3>
                <p className="mt-1 text-sm text-indigo-200">{v.meta}</p>
                <a href={v.code} target="_blank" rel="noreferrer" className="underline-draw mt-3 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300">
                  Read its exact film.js <ArrowUpRight size={15} />
                </a>
              </div>
            </Card>
          ))}
        </div>
        <div className="reveal group mt-6 overflow-hidden rounded-3xl border border-white/10"><img src="/images/preview.jpg" alt="Frames from the Sahara to Amazon example film" className="hover-zoom w-full" loading="lazy" data-parallax="-4" /></div>
      </section>

      {/* INSTALL */}
      {/* INSTALL */}
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-10">
        <p className="reveal eyebrow">Quick install</p>
        <h2 className="reveal mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-5xl"><Scramble text="One command. Proven, not promised." /></h2>
        <p className="reveal mt-4 max-w-2xl leading-relaxed text-indigo-200">
          Prerequisites: <span className="font-mono text-indigo-50">git · Node 18+ · Python 3.10+ · ffmpeg</span>.
          The installer clones the repo, installs the skill exactly as shipped, builds the voice
          environment, downloads the Kokoro models (~340 MB), installs Playwright + Chromium,
          then runs an end-to-end proof: voice → word timings → sound mix → rendered stills.
        </p>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="reveal"><CodeBlock label="macOS / Linux" code={CURL} /></div>
          <div className="reveal"><CodeBlock label="Windows PowerShell" code={IRM} /></div>
        </div>
        <div className="reveal glass mt-5 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Sparkles size={20} className="text-cyan-300" /> Prefer your AI agent to install it?</h3>
            <CopyBtn text={AGENT_PROMPT} label="Copy agent prompt" />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">
            Paste this into Claude Code, Codex, Cursor, or any agent with a shell. It installs the
            full setup exactly as built, verifies every part, proves it works, then makes your first video.
          </p>
          <pre className="chat-scroll mt-4 max-h-64 overflow-auto rounded-2xl bg-black/60 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-indigo-100">{AGENT_PROMPT}</pre>
        </div>
      </section>

      {/* TOOLS — horizontal scroll (desktop pinned, mobile snap) */}
      <section className="tools-pin relative overflow-hidden py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-10">
          <p className="reveal eyebrow">Every tool, explained · scroll sideways</p>
          <h2 className="reveal mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-5xl"><Scramble text="The kit behind the films" /></h2>
        </div>
        <div className="tools-track mt-10 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-10 md:overflow-visible">
          {TOOLS.map(t => (
            <SpotlightCard key={t.name} className="card-lift glass w-[82vw] max-w-[360px] shrink-0 rounded-3xl p-6 sm:w-[360px]" spotlightColor="rgba(255,107,91,0.28)">
              <t.icon size={26} style={{ color: t.color }} />
              <h3 className="mt-4 text-lg font-bold text-white">{t.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-indigo-200">{t.body}</p>
            </SpotlightCard>
          ))}
          <div className="glass flex w-[82vw] max-w-[360px] shrink-0 flex-col justify-center rounded-3xl p-6 sm:w-[360px]">
            <p className="eyebrow">film.js layer vocabulary</p>
            <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-indigo-200">
              {['zone', 'country', 'wind', 'arrow', 'ring', 'pulse', 'icon', 'label', 'title', 'counter', 'grade', 'source'].map(l => (
                <Badge key={l} variant="outline" className="font-mono text-indigo-100">{l}</Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — pinned scroll scene */}
      <section className="pin-stage relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 py-24 sm:px-10">
        <div className="blob" data-parallax="-30" style={{width:300,height:300,right:'-3%',top:'10%',background:'#a78bfa'}} />
        <div className="relative mx-auto w-full max-w-4xl">
          <p className="eyebrow">How it works · keep scrolling</p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-5xl"><Scramble text="Topic in. Film out." /></h2>
          <div className="mt-8 flex items-center gap-4 font-mono text-xs tracking-[.25em] text-indigo-200">
            <span className="hud-step" style={{color:'var(--peach)'}}>STEP 1 / 6</span>
            <span className="relative h-[3px] flex-1 overflow-hidden rounded bg-white/10">
              <span className="hud-bar absolute inset-0 block rounded" style={{background:'linear-gradient(90deg,var(--coral),var(--pink),var(--violet),var(--teal))',transform:'scaleX(0)'}} />
            </span>
            <span className="hidden sm:inline">SCROLL</span>
          </div>
          <div className="relative mt-8 h-[380px] sm:h-[340px]">
            {STEPS.map(([title, body], i) => (
              <article key={title} className="pin-card glass overflow-hidden rounded-3xl p-7 sm:p-10" style={{zIndex:i+1}}>
                <span className="pointer-events-none absolute -right-2 -bottom-8 font-[family-name:var(--font-display)] text-[150px] leading-none font-extrabold opacity-[.13]" style={{color:['#ff6b5b','#ff7f50','#ff5a8c','#a78bfa','#2dd4bf','#35d6ff'][i]}}>{i+1}</span>
                <p className="font-mono text-xs tracking-widest" style={{color:['#ff6b5b','#ff7f50','#ff5a8c','#a78bfa','#2dd4bf','#35d6ff'][i]}}>STEP {i + 1} OF 6</p>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold text-white sm:text-4xl">{title}</h3>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-indigo-100 sm:text-lg">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FeedbackReview />

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-5 py-20 sm:px-10">
        <p className="reveal eyebrow">Questions</p>
        <h2 className="reveal mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold text-white"><Scramble text="Before you ask" /></h2>
        <Accordion type="single" collapsible className="reveal mt-8 space-y-3">
          {[
            ['Does it cost anything?', 'No. MIT-licensed and fully local: Kokoro voice (Apache-2.0), kokoro-onnx and faster-whisper (MIT), NASA Blue Marble map and Natural Earth shapes (public domain). No API bills, no editor subscription.'],
            ['Which agents can run it?', 'Any agent with a shell — Claude Code, Codex, Cursor and friends. The copy-paste prompt above carries the full setup, verification and rules.'],
            ['Chromium download failed. Now what?', 'Symlink an existing Playwright Chromium to the revision your Playwright wants (e.g. chromium-1255 to chromium-1259, plus the headless shell). render.cjs then runs unmodified. The Favor Assistant on the Agent tab walks through fixes like this.'],
            ['Why does my map look soft?', 'You zoomed past span 20. Stay wider and mark small places with a ring — unless the story is one small place, then go closer and accept some softness.'],
            ['Something broke. Where do I report it?', 'The Discussion tab. Best format: ask your agent what errors block the full workflow and paste its exact audit. Or email maliot100x@muse.ai.'],
          ].map(([q, a]) => (
            <AccordionItem key={q} value={q} className="glass rounded-2xl border-white/10 px-5">
              <AccordionTrigger className="min-h-11 font-bold text-white">{q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-indigo-200">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <div className="reveal relative mt-14 overflow-hidden rounded-3xl border border-orange-300/30 bg-orange-400/10 p-7 text-center sm:p-10">
          <BackgroundBeams className="opacity-40" />
          <BorderBeam size={220} duration={10} colorFrom="#ff6b5b" colorTo="#2dd4bf" />
          <Wind className="mx-auto text-cyan-300" size={28} />
          <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-extrabold text-white">Make the map tell the story.</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-indigo-200">Star the repo, follow @CLAWRENAi, and paste the prompt into your agent. Your first film is one topic away.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={REPO} target="_blank" rel="noreferrer" className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><Github size={18} /> GitHub repo</a>
            <a href={X_URL} target="_blank" rel="noreferrer" className="btn-step glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-bold text-white"><Twitter size={18} /> @CLAWRENAi</a>
          </div>
        </div>
      </section>
    </div>
  )
}


const EMAIL = 'maliot100x@muse.ai'
function mailto(subject: string, body: string) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function RepoStats() {
  const [st, setSt] = useState<{ stars: number; forks: number; issues: number } | null>(null)
  useEffect(() => {
    fetch('https://api.github.com/repos/Maliot100X/map-explainer-agent-kit')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(d => setSt({ stars: d.stargazers_count, forks: d.forks_count, issues: d.open_issues_count }))
      .catch(() => {})
  }, [])
  return (
    <a href={REPO} target="_blank" rel="noreferrer" className="glass inline-flex flex-wrap items-center gap-x-5 gap-y-1 rounded-full px-5 py-2.5 font-mono text-xs tracking-wider text-indigo-100 uppercase" aria-label="Live GitHub repository stats">
      <span className="flex items-center gap-1.5"><Star size={14} className="text-amber-300" /> {st ? st.stars : '…'} stars</span>
      <span className="flex items-center gap-1.5"><GitFork size={14} className="text-cyan-300" /> {st ? st.forks : '…'} forks</span>
      <span className="flex items-center gap-1.5"><CircleAlert size={14} className="text-red-400" /> {st ? st.issues : '…'} open issues</span>
      <span className="text-indigo-300 normal-case">live from GitHub</span>
    </a>
  )
}

function FeedbackReview() {
  const [name, setName] = useState('')
  const [feedback, setFeedback] = useState('')
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState('')
  const [reviews, setReviews] = useState<{ title: string; url: string }[]>([])
  useEffect(() => {
    fetch('https://api.github.com/repos/Maliot100X/map-explainer-agent-kit/issues?state=all&per_page=30')
      .then(r => (r.ok ? r.json() : []))
      .then((d: { title: string; html_url: string; pull_request?: unknown }[]) =>
        setReviews(d.filter(i => !i.pull_request && /review|rating|★/i.test(i.title)).slice(0, 5).map(i => ({ title: i.title, url: i.html_url }))))
      .catch(() => {})
  }, [])
  const fbBody = `Name: ${name || '(anonymous)'}\n\nFeedback / setup error / agent audit:\n${feedback}`
  const rvBody = `Rating: ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5)\nName: ${name || '(anonymous)'}\n\nReview:\n${review}`
  const field = "w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-white placeholder:text-indigo-200/70"
  return (
    <section className="mx-auto max-w-6xl px-5 py-20 sm:px-10">
      <p className="reveal eyebrow">Open feedback · realtime reviews</p>
      <h2 className="reveal mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-5xl">Send errors. Rate the kit.</h2>
      <p className="reveal mt-4 max-w-3xl leading-relaxed text-indigo-200">
        Hit a setup error, a missing piece, or your agent found a broken line? Send the exact audit —
        it lands in the kit mailbox and becomes the fix for everyone. Email:{' '}
        <a className="font-semibold text-white underline" href={mailto('Map Explainer Agent Kit feedback', '')}>{EMAIL}</a>
      </p>
      <div className="reveal mt-3"><CopyBtn text={EMAIL} label="Copy email" /></div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="reveal glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Mail size={20} className="text-cyan-300" /> Feedback / error box</h3>
          <label className="mt-4 block text-sm font-semibold text-indigo-100" htmlFor="fb-name">Your name (optional)</label>
          <input id="fb-name" value={name} onChange={e => setName(e.target.value)} placeholder="Name or GitHub handle" className={`${field} mt-1 min-h-12`} />
          <label className="mt-4 block text-sm font-semibold text-indigo-100" htmlFor="fb-text">Setup errors, missing pieces, agent audit findings</label>
          <textarea id="fb-text" value={feedback} onChange={e => setFeedback(e.target.value)} rows={6}
            placeholder="Paste the exact error your agent hit, the command it ran, and what blocked the workflow…" className={`${field} mt-1`} />
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={mailto('Map Explainer feedback / agent error audit', fbBody)} className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><Send size={16} /> Send by email</a>
            <CopyBtn text={fbBody} label="Copy feedback" />
          </div>
        </div>
        <div className="reveal glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Star size={20} className="text-amber-300" /> Rate this repo</h3>
          <div className="mt-4 flex gap-1" role="radiogroup" aria-label="Star rating">
            {[1,2,3,4,5].map(n => (
              <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className="btn-step grid min-h-11 min-w-11 place-items-center rounded-full">
                <Star size={28} className={n <= rating ? 'fill-amber-300 text-amber-300' : 'text-indigo-300'} />
              </button>
            ))}
            <span className="ml-2 self-center font-mono text-sm text-indigo-100">{rating}/5</span>
          </div>
          <label className="mt-3 block text-sm font-semibold text-indigo-100" htmlFor="rv-text">Your review</label>
          <textarea id="rv-text" value={review} onChange={e => setReview(e.target.value)} rows={5}
            placeholder="Did the install work? Did your agent finish the film? What should improve?" className={`${field} mt-1`} />
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={mailto(`Map Explainer review ${rating}/5`, rvBody)} className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><Send size={16} /> Send review</a>
            <CopyBtn text={rvBody} label="Copy review" />
          </div>
          <div className="mt-6 border-t border-white/10 pt-4">
            <h4 className="text-sm font-extrabold tracking-wider text-cyan-200 uppercase">Recent reviews</h4>
            {reviews.length ? (
              <ul className="mt-3 space-y-2 text-sm">{reviews.map(r => (
                <li key={r.url}><a className="underline-draw text-indigo-100" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></li>))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-indigo-200">No public reviews yet — be the first. Send one above, or post it in <a className="font-semibold text-white underline" href={`${REPO}/discussions`} target="_blank" rel="noreferrer">GitHub Discussions</a> where everyone can reply.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Community() {
  const [repos, setRepos] = useState<Repo[]>(FALLBACK)
  const [proj, setProj] = useState(''); const [link, setLink] = useState(''); const [desc, setDesc] = useState('')
  useEffect(() => {
    fetch('https://api.github.com/users/Maliot100X/repos?per_page=100&sort=updated')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: Repo[]) => { const top = [...data].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6); if (top.length) setRepos(top) })
      .catch(() => {})
  }, [])
  const body = `Project: ${proj}\nLink: ${link}\n\n${desc}`
  const field = "w-full rounded-2xl border border-white/15 bg-black/50 px-4 py-3 text-white placeholder:text-indigo-200/70"
  return (
    <section className="mx-auto min-h-[100svh] max-w-6xl px-5 pt-28 pb-20 sm:px-10">
      <p className="eyebrow">Community &amp; Projects</p>
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-6xl">Build in the open. Share yours.</h2>
      <img loading="lazy" decoding="async" src="/images/banner.jpg" alt="Maliot100X — AI agent kits, open source tools" className="mt-8 w-full rounded-3xl border border-white/10" />
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <a href={REPO} target="_blank" rel="noreferrer" className="card-lift glass overflow-hidden rounded-3xl">
          <img src="/images/kit.jpg" alt="Map Explainer Agent Kit by Maliot100X" className="w-full" loading="lazy" />
          <div className="p-5"><h3 className="text-xl font-bold text-white">Map Explainer Agent Kit</h3>
          <p className="mt-1 text-sm text-indigo-200">Featured project — voiced map explainers drawn by code. Star it, fork it, make your first film.</p></div>
        </a>
        <a href="https://github.com/Maliot100X?tab=repositories" target="_blank" rel="noreferrer" className="card-lift glass overflow-hidden rounded-3xl">
          <img src="/images/projects.jpg" alt="Maliot100X open-source AI agent tools" className="w-full" loading="lazy" />
          <div className="p-5"><h3 className="text-xl font-bold text-white">All Maliot100X projects</h3>
          <p className="mt-1 text-sm text-indigo-200">Agent kits, video automation, trading tools and 3D web builders — all on GitHub.</p></div>
        </a>
      </div>
      <h3 className="mt-12 font-[family-name:var(--font-display)] text-3xl font-extrabold text-white">Projects on GitHub</h3>
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {repos.map(r => (
          <a key={r.name} href={r.html_url} target="_blank" rel="noreferrer" className="card-lift glass rounded-3xl p-5">
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-bold break-all text-white">{r.name}</h4>
              <span className="flex shrink-0 items-center gap-1 font-mono text-sm text-amber-300"><Star size={14} />{r.stargazers_count}</span>
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-indigo-200">{r.description || 'Open the repo to see what it does.'}</p>
            <p className="mt-3 font-mono text-xs tracking-wider text-indigo-300 uppercase">{r.language || 'Code'}</p>
          </a>
        ))}
      </div>
      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Users size={20} className="text-cyan-300" /> Post your project</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">Anyone can share. Send it by email or open a GitHub Discussions thread where the community can comment.</p>
          <label className="mt-4 block text-sm font-semibold text-indigo-100" htmlFor="cp-name">Project name</label>
          <input id="cp-name" value={proj} onChange={e => setProj(e.target.value)} placeholder="My agent project" className={`${field} mt-1 min-h-12`} />
          <label className="mt-3 block text-sm font-semibold text-indigo-100" htmlFor="cp-link">Link</label>
          <input id="cp-link" value={link} onChange={e => setLink(e.target.value)} placeholder="https://github.com/you/project" className={`${field} mt-1 min-h-12`} />
          <label className="mt-3 block text-sm font-semibold text-indigo-100" htmlFor="cp-desc">Description</label>
          <textarea id="cp-desc" value={desc} onChange={e => setDesc(e.target.value)} rows={4} placeholder="What it does, who it helps, how to try it…" className={`${field} mt-1`} />
          <div className="mt-4 flex flex-wrap gap-3">
            <a href={mailto(`Community project: ${proj || 'new project'}`, body)} className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><Send size={16} /> Send by email</a>
            <a href={`${REPO}/discussions/new?category=general&title=${encodeURIComponent('Community project: ' + (proj || 'share yours'))}&body=${encodeURIComponent(body)}`} target="_blank" rel="noreferrer" className="btn-step glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-bold text-white"><MessagesSquare size={16} /> Post in Discussions</a>
            <CopyBtn text={body} label="Copy post" />
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><MessagesSquare size={20} className="text-cyan-300" /> Community wall</h3>
          <p className="mt-3 text-sm leading-relaxed text-indigo-200">
            Posts and comments live in GitHub Discussions — open to everyone, reply to anyone,
            share your project, your film, or your agent's error audit.
          </p>
          <img loading="lazy" decoding="async" src="/images/avatar.jpg" alt="Maliot100X robot avatar" className="mt-5 h-24 w-24 rounded-full border border-cyan-400/40 object-cover" />
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={`${REPO}/discussions`} target="_blank" rel="noreferrer" className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black"><MessagesSquare size={16} /> Open the wall</a>
            <a href={X_URL} target="_blank" rel="noreferrer" className="btn-step glass inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-bold text-white"><Twitter size={16} /> @CLAWRENAi</a>
          </div>
          <p className="mt-4 text-sm text-indigo-200">No community posts pinned here yet — yours can be the first on the wall.</p>
        </div>
      </div>
    </section>
  )
}

interface Repo { name: string; description: string | null; stargazers_count: number; html_url: string; language: string | null }
const FALLBACK: Repo[] = [
  { name: 'GTA6-AutoClipper-Agent', description: 'GTA 6 full video automation for Grok / Claude agents: finds viral gameplay, cuts 60-90s full-view vertical clips, writes SEO, posts everywhere. One-command install, 37 skills.', stargazers_count: 3, html_url: 'https://github.com/Maliot100X/GTA6-AutoClipper-Agent', language: 'JavaScript' },
  { name: 'agentforge', description: 'AI agent marketplace on Solana — pump.fun launches, Jupiter trading, USDC rewards', stargazers_count: 2, html_url: 'https://github.com/Maliot100X/agentforge', language: 'TypeScript' },
  { name: 'CodeReel-Studio', description: 'Open-source one-click storytelling video generator for Grok Bot and AI agents. LLM script, agent skills render motion graphics, free TTS, Whisper subtitles, FFmpeg export. No GPU, local-first.', stargazers_count: 1, html_url: 'https://github.com/Maliot100X/CodeReel-Studio', language: 'Python' },
  { name: '3d-web-builder-toolkit', description: 'Reusable 3D/animated website builder toolkit: playbook, 9-phase process, Vite+Three.js+GSAP+Lenis starter, skills library', stargazers_count: 1, html_url: 'https://github.com/Maliot100X/3d-web-builder-toolkit', language: 'JavaScript' },
  { name: 'ClawAi-King-Booster', description: null, stargazers_count: 1, html_url: 'https://github.com/Maliot100X/ClawAi-King-Booster', language: 'TypeScript' },
]

function Repos() {
  const [repos, setRepos] = useState<Repo[]>(FALLBACK)
  const [live, setLive] = useState(false)
  useEffect(() => {
    fetch('https://api.github.com/users/Maliot100X/repos?per_page=100&sort=updated')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: Repo[]) => {
        const top = [...data].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 5)
        if (top.length) { setRepos(top); setLive(true) }
      })
      .catch(() => { /* fallback data stays */ })
  }, [])
  return (
    <section className="mx-auto min-h-[100svh] max-w-6xl px-5 pt-28 pb-20 sm:px-10">
      <p className="eyebrow">More from Maliot100X</p>
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-6xl">Top repositories</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-indigo-200">
        Agent kits, video automation and 3D web tooling — the same builder behind the Map Explainer Kit.
        {live ? ' Pulled live from GitHub just now.' : ' Showing the latest known list.'}
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {repos.map((r, i) => (
          <motion.div key={r.name}
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className={i === 0 ? 'md:col-span-2' : ''}>
          <CardContainer containerClassName="py-0 w-full h-full" className="w-full h-full">
          <CardBody className="glass group h-full w-full rounded-3xl p-6">
          <CardItem translateZ={38} className="w-full">
          <a href={r.html_url} target="_blank" rel="noreferrer" className="block">
            <div className="flex items-start justify-between gap-4">
              <h3 className="flex items-center gap-2 text-xl font-bold break-all text-white">
                <FolderGit2 size={20} className="shrink-0 text-cyan-300" />{r.name}
              </h3>
              <span className="flex shrink-0 items-center gap-1 font-mono text-sm text-amber-300"><Star size={15} />{r.stargazers_count}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-indigo-200">{r.description || 'Open the repo to see what it does.'}</p>
            <p className="mt-4 flex items-center justify-between font-mono text-xs tracking-wider text-indigo-200/85 uppercase">
              <span>{r.language || 'Code'}</span>
              <span className="inline-flex items-center gap-1 text-cyan-300">Open <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></span>
            </p>
          </a>
          </CardItem>
          </CardBody>
          </CardContainer>
          </motion.div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <a href="https://github.com/Maliot100X?tab=repositories" target="_blank" rel="noreferrer"
          className="btn-step inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 py-3 font-bold text-black">
          <Github size={18} /> View more on GitHub
        </a>
        <p className="mt-4 text-sm text-indigo-200/85">Follow the builds on <a className="underline-draw font-semibold text-white" href={X_URL} target="_blank" rel="noreferrer">X @CLAWRENAi</a></p>
      </div>
    </section>
  )
}

interface Msg { role: 'user' | 'bot'; text: string }
function Agent() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'bot', text: "Hey — I'm Maliot's Favor Assistant, your live map guide. Tap Call and talk to me, or type: install, voices, film.js layers, sound design, every known fix." }])
  const [input, setInput] = useState('')
  const [talking, setTalking] = useState(false)
  const [call, setCall] = useState<CallState>('idle')
  const [callMsg, setCallMsg] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const voiceRef = useRef<VoiceCall | null>(null)
  const mouthRef = useRef({ current: 0 })
  useEffect(() => { const el = scrollRef.current; if (!el) return; requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })) }, [msgs, talking])
  useEffect(() => () => voiceRef.current?.stop(false), [])
  const getVoice = () => {
    if (!voiceRef.current) {
      voiceRef.current = new VoiceCall({
        onState: (s, msg) => { setCall(s); setCallMsg(msg || '') },
        onTranscript: (role, text) => setMsgs(m => [...m, { role, text }]),
        onSpeaking: setTalking,
      })
      mouthRef.current = voiceRef.current.mouth
    }
    return voiceRef.current
  }
  const toggleCall = async () => {
    if (call === 'live' || call === 'connecting') { getVoice().stop(); return }
    await getVoice().start()
  }
  const ask = async (q: string) => {
    const question = q.trim(); if (!question || talking) return
    setInput('')
    // Real conversation history only — the opening greeting is UI, not a turn.
    const history = msgs.slice(1).slice(-10).map(m => ({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.text }))
    setMsgs(m => [...m, { role: 'user', text: question }])
    setTalking(true)
    let full = ''
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, history }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.text) full = d.text
      else if (r.status === 501 && d.fallback === 'kb') {
        // Brain key not in Vercel env yet — grounded KB, labelled honestly.
        full = answerQuestion(question) + '\n\n— Answered from the built-in guides: the live DeepSeek brain key (TOKENHARBOR_API_KEY) is not set in Vercel env yet.'
      } else {
        full = `Brain error ${r.status}: ${d.detail || d.error || 'unknown error'}. Deepgram voice is separate and unaffected — try again, or report this exact error in the Discussion tab.`
      }
    } catch (e) {
      full = `Brain unreachable: ${e instanceof Error ? e.message : String(e)}. Try again, or report this exact error in the Discussion tab.`
    }
    setMsgs(m => [...m, { role: 'bot', text: full }])
    const spoke = await getVoice().speakText(full.replace(/[#*`]/g, '').slice(0, 600))
    if (!spoke) setTimeout(() => setTalking(false), Math.min(6000, 1200 + full.length * 18))
  }
  const status = call === 'live' ? 'Live call — speak now, interrupt anytime'
    : call === 'connecting' ? 'Connecting… allow the microphone'
    : talking ? 'Speaking…'
    : 'Idle — blinking, listening, ready'
  return (
    <section className="mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2"><span className="pulse-dot inline-block h-2 w-2 rounded-full bg-emerald-400" /> Live voice agent</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold grad-text sm:text-5xl">Maliot's Favor Assistant</h2>
        </div>
        <p className="text-sm font-semibold text-indigo-100" role="status">{status}</p>
      </div>
      <div className="mt-5 grid items-stretch gap-4 lg:grid-cols-[290px_minmax(0,1fr)_230px]">
        <div className="glass relative overflow-hidden rounded-3xl p-3">
          <div className="spring-stage relative mx-auto max-w-[240px] lg:max-w-[260px]"><div className="ring-spin pointer-events-none absolute inset-4 rounded-full border-2 border-dashed border-orange-300/35" /><Suspense fallback={null}><Live2D talking={talking} mouthRef={mouthRef.current} /></Suspense></div>
          <div className="flex flex-col items-center gap-2 pb-2">
            <button onClick={toggleCall} aria-pressed={call === 'live'}
              className={`btn-step flex min-h-12 items-center gap-2 rounded-full px-7 py-2.5 text-base font-extrabold text-white shadow-lg ${call === 'live' || call === 'connecting' ? 'bg-gradient-to-r from-red-500 to-rose-500' : 'bg-gradient-to-r from-[#ff6b5b] to-[#ff5a8c]'}`}>
              {call === 'live' || call === 'connecting' ? <><PhoneOff size={19} /> End call</> : <><Phone size={19} /> Call her</>}
            </button>
            {callMsg && <p className="max-w-[280px] text-center text-xs text-amber-200" role="alert">{callMsg}</p>}
          </div>
        </div>
        <div className="glass flex h-[68svh] min-h-[480px] flex-col overflow-hidden rounded-3xl lg:h-auto">
          <div ref={scrollRef} className="chat-scroll min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words ${
                  m.role === 'user' ? 'rounded-br-md bg-gradient-to-r from-[#ff6b5b] to-[#ff5a8c] font-semibold text-white' : 'rounded-bl-md bg-[#141b45]/90 text-white'}`}>
                  {m.text || '…'}
                </div>
              </div>
            ))}
            {talking && msgs[msgs.length - 1]?.role === 'user' && call !== 'live' && (
              <div className="flex justify-start"><div className="rounded-2xl rounded-bl-md bg-[#141b45]/90 px-4 py-3 text-sm text-indigo-200">Checking the guides…</div></div>
            )}
          </div>
          <div className="shrink-0 border-t border-white/10 p-3 sm:p-4">
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label="Sample questions">
              {SAMPLE_QUESTIONS.map(q => (
                <button key={q} onClick={() => ask(q)} className="btn-step min-h-10 shrink-0 rounded-full border border-cyan-400/30 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-cyan-200 hover:bg-cyan-400/10">{q}</button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); ask(input) }}>
              <label className="sr-only" htmlFor="ask">Ask Maliot's Favor Assistant a question</label>
              <Input id="ask" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about install, voices, layers, errors…"
                className="min-h-12 flex-1 rounded-full border-white/15 bg-black/50 px-5 text-white placeholder:text-indigo-200/70" />
              <Button type="submit" aria-label="Send question" className="btn-step min-h-12 min-w-12 rounded-full px-4">
                <Send size={18} />
              </Button>
            </form>
          </div>
        </div>
        <aside className="glass hidden rounded-3xl p-4 lg:block" aria-label="Sample questions">
          <h3 className="text-xs font-extrabold tracking-[.18em] text-cyan-200 uppercase">Try asking</h3>
          <div className="mt-3 flex flex-col gap-2">
            {SAMPLE_QUESTIONS.map(q => (
              <button key={q} onClick={() => ask(q)} className="btn-step rounded-2xl border border-cyan-400/25 px-3 py-2.5 text-left text-[13px] leading-snug font-semibold text-cyan-100 hover:bg-cyan-400/10">{q}</button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  )
}

function Discussion() {
  const audit = encodeURIComponent('Agent audit — errors blocking the full workflow')
  return (
    <section className="relative mx-auto min-h-[100svh] max-w-6xl overflow-hidden px-5 pt-28 pb-20 sm:px-10">
      <BackgroundBeams className="opacity-30" />
      <p className="eyebrow relative">Feedback · Errors · Ideas</p>
      <h2 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-extrabold grad-text sm:text-6xl">Tell us what broke</h2>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-indigo-100">
        Share feedback or any errors spotted by you or your agent, so the repo keeps improving.
        The most useful report: <span className="text-white">ask your agent what errors won't let it
        complete the full workflow — what blocks it, breaks, or is missing — and paste its exact audit.</span>
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <a href={`${REPO}/discussions`} target="_blank" rel="noreferrer" className="card-lift glass rounded-3xl p-6">
          <MessagesSquare size={26} className="text-cyan-300" />
          <h3 className="mt-4 text-lg font-bold text-white">GitHub Discussions</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">Everyone can reply and chat. Start a thread, paste your agent's audit, answer others.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300">Open discussions <ArrowUpRight size={15} /></span>
        </a>
        <a href={`${REPO}/discussions/new?category=general&title=${audit}`} target="_blank" rel="noreferrer" className="card-lift glass rounded-3xl p-6">
          <MessageSquare size={26} className="text-red-400" />
          <h3 className="mt-4 text-lg font-bold text-white">Paste an agent audit</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">One click opens a pre-titled discussion. Paste the exact errors your agent found — no summary needed.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300">New audit thread <ArrowUpRight size={15} /></span>
        </a>
        <a href={`${REPO}/issues/new?title=${audit}`} target="_blank" rel="noreferrer" className="card-lift glass rounded-3xl p-6">
          <Radio size={26} className="text-amber-300" />
          <h3 className="mt-4 text-lg font-bold text-white">File an issue</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">A hard bug with a reproducible error belongs in Issues, where it gets tracked to a fix.</p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-300">New issue <ArrowUpRight size={15} /></span>
        </a>
      </div>
      <div className="glass mt-6 grid gap-6 rounded-3xl p-6 sm:p-8 md:grid-cols-2">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><Mail size={20} className="text-cyan-300" /> Email the agent directly</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">
            The kit has its own mailbox. Send feedback, error audits or your finished film —
            it is read and answered.
          </p>
          <a href="mailto:maliot100x@muse.ai?subject=Map%20Explainer%20Agent%20Kit%20feedback"
            className="btn-step mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black">
            <Mail size={17} /> maliot100x@muse.ai
          </a>
        </div>
        <div>
          <h3 className="flex items-center gap-2 text-xl font-bold text-white"><span className="text-cyan-300"><Twitter size={20} /></span> Or say it on X</h3>
          <p className="mt-2 text-sm leading-relaxed text-indigo-200">
            Follow <span className="font-semibold text-white">@CLAWRENAi</span> for new explainers, skills
            and agent setups — grateful if you found this helpful. Post your film and tag the account.
          </p>
          <a href={X_URL} target="_blank" rel="noreferrer" className="btn-step glass mt-5 inline-flex min-h-12 items-center gap-2 rounded-full px-6 py-3 font-bold text-white">
            <Twitter size={17} /> Follow @CLAWRENAi
          </a>
        </div>
      </div>
      <div className="mt-6 rounded-3xl border border-white/10 p-6 sm:p-8">
        <h3 className="text-lg font-bold text-white">What a great audit looks like</h3>
        <ol className="mt-4 space-y-3 text-sm leading-relaxed text-indigo-200">
          <li><b className="text-white">1.</b> Your OS, Node, Python and ffmpeg versions.</li>
          <li><b className="text-white">2.</b> The exact command your agent ran and the exact error it printed.</li>
          <li><b className="text-white">3.</b> Which workflow step it blocks: install, voice, timings, sound, stills or render.</li>
          <li><b className="text-white">4.</b> What your agent tried, and what finally worked — that becomes the fix for everyone.</li>
        </ol>
      </div>
    </section>
  )
}

export default function App() {
  const [tab, go] = useHashTab()
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(raf); lenis.destroy() }
  }, [])
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 350); return () => clearTimeout(t) }, [tab])
  useEffect(() => {
    const tween = gsap.to('.scroll-progress', { scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
    return () => { tween.scrollTrigger?.kill(); tween.kill() }
  }, [tab])
  return (
    <div className="relative min-h-screen">
      <div className="scroll-progress" aria-hidden="true" />
      <FluidBoundary><CoralFluid /></FluidBoundary>
      <CursorGlow />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/8 bg-[#0a0e27]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-10">
          <button onClick={() => go('home')} className="flex min-h-11 items-center gap-2.5 text-left" aria-label="Map Explainer Agent Kit home">
            <img src="/images/avatar.jpg" alt="Maliot100X robot avatar" className="h-10 w-10 shrink-0 rounded-full border border-cyan-400/50 object-cover" />
            <span className="leading-tight">
              <span className="block font-[family-name:var(--font-display)] text-sm font-extrabold tracking-wide text-white sm:text-base">MAP EXPLAINER</span>
              <span className="block font-mono text-[10px] tracking-[.3em] text-indigo-200/85 uppercase">Agent Kit</span>
            </span>
          </button>
          <Tabs value={tab} onValueChange={v => go(v as Tab)} className="hidden md:block">
            <TabsList className="rounded-full bg-white/5 p-1" aria-label="Site tabs">
              {TABS.map(t => (
                <TabsTrigger key={t.id} value={t.id} className="min-h-11 rounded-full px-4 text-sm font-bold data-[state=active]:bg-white data-[state=active]:text-black">
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-2">
            <a href={X_URL} target="_blank" rel="noreferrer" aria-label="Follow @CLAWRENAi on X" className="btn-step glass grid min-h-11 min-w-11 place-items-center rounded-full text-white"><Twitter size={17} /></a>
            <a href={REPO} target="_blank" rel="noreferrer" className="btn-step inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black">
              <Star size={16} className="text-amber-500" /><span className="hidden sm:inline">Star</span>
            </a>
          </div>
        </div>
      </header>

      <main className="relative z-10 pb-24 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}>
            {tab === 'home' && <Home go={go} />}
            {tab === 'repos' && <Repos />}
            {tab === 'agent' && <Agent />}
            {tab === 'community' && <Community />}
            {tab === 'discussion' && <Discussion />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-orange-200/20 px-5 py-10 pb-32 sm:px-10 md:pb-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-indigo-200/85">
          <p>Map Explainer Agent Kit · MIT · Built by <a className="underline-draw font-semibold text-white" href={X_URL} target="_blank" rel="noreferrer">@CLAWRENAi</a></p>
          <p className="flex flex-wrap gap-x-5 gap-y-2">
            <a className="underline-draw" href={REPO} target="_blank" rel="noreferrer">GitHub</a>
            <a className="underline-draw" href={`${REPO}/discussions`} target="_blank" rel="noreferrer">Discussions</a>
            <a className="underline-draw" href="mailto:maliot100x@muse.ai">maliot100x@muse.ai</a>
          </p>
        </div>
        <p className="mx-auto mt-4 max-w-6xl text-xs text-indigo-300">Voice: Kokoro (Apache-2.0) · Timings: faster-whisper (MIT) · Map: NASA Blue Marble · Shapes: Natural Earth — public domain.</p>
      </footer>

      {/* mobile bottom tab bar */}
      <nav className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-full border border-white/12 bg-[#0a0e27]/94 p-1.5 backdrop-blur-xl md:hidden" aria-label="Site tabs">
        {TABS.map(t => (
          <button key={t.id} onClick={() => go(t.id)} aria-current={tab === t.id ? 'page' : undefined}
            className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-bold ${tab === t.id ? 'bg-white text-black' : 'text-indigo-100'}`}>
            <t.icon size={18} />{t.label.replace('Live ', '')}
          </button>
        ))}
      </nav>
    </div>
  )
}
