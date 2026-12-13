/** Realtime Deepgram Voice Agent client for Maliot's Favor Assistant.
 *  Fixed female voice aura-2-thalia-en — hardcoded, never random.
 *  Mic -> grant JWT (/api/deepgram) -> wss agent converse (token as
 *  Sec-WebSocket-Protocol). Think = own /api/brain proxy (TokenHarbor
 *  deepseek-v4.1-flash:free, key server-side). Agent audio -> WebAudio
 *  analyser -> mouth level for Live2D ParamMouthOpenY lip-sync. */
import { SYSTEM_PROMPT, GREETING } from './brainPrompt'

export const VOICE = 'aura-2-thalia-en'
export type CallState = 'idle' | 'connecting' | 'live' | 'error'
export interface VoiceEvents {
  onState: (s: CallState, msg?: string) => void
  onTranscript: (role: 'user' | 'bot', text: string) => void
  onSpeaking: (speaking: boolean) => void
}

export class VoiceCall {
  private ws: WebSocket | null = null
  private ctx: AudioContext | null = null
  private stream: MediaStream | null = null
  private analyser: AnalyserNode | null = null
  private playAt = 0
  private sources = new Set<AudioBufferSourceNode>()
  private keepAlive: number | undefined
  mouth = { current: 0 }
  private raf = 0

  constructor(private ev: VoiceEvents) {}

  private analyserLoop = () => {
    if (this.analyser) {
      const data = new Uint8Array(this.analyser.fftSize)
      this.analyser.getByteTimeDomainData(data)
      let sum = 0
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v }
      const rms = Math.sqrt(sum / data.length)
      this.mouth.current = Math.min(1, rms * 4.2)
    }
    this.raf = requestAnimationFrame(this.analyserLoop)
  }

  async start() {
    this.ev.onState('connecting')
    try {
      const grant = await fetch('/api/deepgram', { method: 'POST' })
      if (!grant.ok) {
        const d = await grant.json().catch(() => ({}))
        throw new Error(d.error === 'voice-needs-env-key'
          ? 'Live call needs the Deepgram key in Vercel env — text chat is fully live.'
          : `Voice grant failed (${grant.status}).`)
      }
      const { access_token } = await grant.json()
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      this.ctx = new AudioContext()
      await this.ctx.resume()
      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 512
      this.analyser.connect(this.ctx.destination)
      this.playAt = this.ctx.currentTime
      this.analyserLoop()

      const ws = new WebSocket('wss://agent.deepgram.com/v1/agent/converse', ['bearer', access_token])
      ws.binaryType = 'arraybuffer'
      this.ws = ws
      ws.onmessage = (e) => this.onMessage(e)
      ws.onerror = () => this.fail('Voice connection error.')
      ws.onclose = () => { if (this.ws) this.stop(false) }
    } catch (err) {
      this.fail(err instanceof Error ? err.message : 'Could not start the call.')
    }
  }

  private onMessage(e: MessageEvent) {
    if (e.data instanceof ArrayBuffer) { this.playPcm(e.data); return }
    let m: { type?: string; role?: string; content?: string; code?: string; description?: string }
    try { m = JSON.parse(e.data as string) } catch { return }
    switch (m.type) {
      case 'Welcome': this.sendSettings(); break
      case 'SettingsApplied':
        this.ev.onState('live'); this.startMic(); break
      case 'ConversationText':
        if (m.content) this.ev.onTranscript(m.role === 'user' ? 'user' : 'bot', m.content)
        break
      case 'UserStartedSpeaking': this.bargeIn(); break
      case 'AgentStartedSpeaking': this.ev.onSpeaking(true); break
      case 'AgentAudioDone': break
      case 'Error': this.fail(m.description || m.code || 'Voice agent error.'); break
    }
  }

  private sendSettings() {
    this.ws?.send(JSON.stringify({
      type: 'Settings',
      audio: {
        input: { encoding: 'linear16', sample_rate: 16000 },
        output: { encoding: 'linear16', sample_rate: 24000, container: 'none' },
      },
      agent: {
        listen: { provider: { type: 'deepgram', version: 'v2', model: 'flux-general-en' } },
        think: {
          provider: { type: 'open_ai', model: 'deepseek-v4.1-flash:free', temperature: 0.6 },
          endpoint: { url: `${location.origin}/api/brain` },
          prompt: SYSTEM_PROMPT,
        },
        speak: { provider: { type: 'deepgram', version: 'v1', model: VOICE } },
        greeting: GREETING,
      },
    }))
  }

  private startMic() {
    if (!this.ctx || !this.stream || !this.ws) return
    const src = this.ctx.createMediaStreamSource(this.stream)
    const proc = this.ctx.createScriptProcessor(4096, 1, 1)
    const ratio = this.ctx.sampleRate / 16000
    proc.onaudioprocess = (e) => {
      if (this.ws?.readyState !== WebSocket.OPEN) return
      const input = e.inputBuffer.getChannelData(0)
      const out = new Int16Array(Math.floor(input.length / ratio))
      for (let i = 0; i < out.length; i++) {
        const s = Math.max(-1, Math.min(1, input[Math.floor(i * ratio)]))
        out[i] = s * 32767
      }
      this.ws.send(out.buffer)
    }
    src.connect(proc); proc.connect(this.ctx.destination)
    this.keepAlive = window.setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type: 'KeepAlive' }))
    }, 8000)
  }

  private playPcm(buf: ArrayBuffer) {
    if (!this.ctx || !this.analyser) return
    const pcm = new Int16Array(buf)
    const audio = this.ctx.createBuffer(1, pcm.length, 24000)
    const ch = audio.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768
    const node = this.ctx.createBufferSource()
    node.buffer = audio
    node.connect(this.analyser)
    const at = Math.max(this.ctx.currentTime + 0.02, this.playAt)
    node.start(at)
    this.playAt = at + audio.duration
    this.sources.add(node)
    this.ev.onSpeaking(true)
    node.onended = () => {
      this.sources.delete(node)
      if (this.sources.size === 0) { this.ev.onSpeaking(false); this.mouth.current = 0 }
    }
  }

  private bargeIn() {
    this.sources.forEach(s => { try { s.stop() } catch { /* done */ } })
    this.sources.clear()
    if (this.ctx) this.playAt = this.ctx.currentTime
    this.mouth.current = 0
    this.ev.onSpeaking(false)
  }

  /** Speak a text-chat reply in the same fixed voice, mouth-synced. */
  async speakText(text: string): Promise<boolean> {
    try {
      const r = await fetch('/api/speak', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!r.ok) return false
      const buf = await r.arrayBuffer()
      if (!this.ctx) {
        this.ctx = new AudioContext()
        this.analyser = this.ctx.createAnalyser()
        this.analyser.fftSize = 512
        this.analyser.connect(this.ctx.destination)
        this.playAt = this.ctx.currentTime
        this.analyserLoop()
      }
      await this.ctx.resume()
      this.playPcm(buf)
      return true
    } catch { return false }
  }

  private fail(msg: string) { this.stop(false); this.ev.onState('error', msg) }

  stop(notify = true) {
    cancelAnimationFrame(this.raf)
    if (this.keepAlive) clearInterval(this.keepAlive)
    this.bargeIn()
    this.stream?.getTracks().forEach(t => t.stop())
    const ws = this.ws; this.ws = null
    try { ws?.close() } catch { /* closed */ }
    this.mouth.current = 0
    this.ev.onSpeaking(false)
    if (notify) this.ev.onState('idle')
  }
}
