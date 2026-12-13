import { BRAIN_BASE, BRAIN_MODEL } from './_prompt'
import { envKey } from './_env'

/** Separate LLM brain client: TokenHarbor ONLY.
 *  Deepgram handles audio/STT/TTS/auth; this module never touches
 *  Deepgram headers, keys or SDK helpers. Key from Vercel env
 *  TOKENHARBOR_API_KEY, sent as Authorization: Bearer <key>. */
export interface BrainResult {
  ok: boolean
  status: number
  text?: string
  error?: string
  detail?: string
}

export function brainKey(): string {
  return envKey('TOKENHARBOR_API_KEY')
}

export async function callBrain(messages: unknown[], opts: { maxTokens?: number; temperature?: number; stream?: boolean } = {}): Promise<Response | BrainResult> {
  const key = brainKey()
  if (!key) return { ok: false, status: 501, error: 'brain-needs-env-key', detail: 'TOKENHARBOR_API_KEY is not set in Vercel env' }
  let r: Response
  try {
    r = await fetch(`${BRAIN_BASE}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: BRAIN_MODEL,
        messages,
        max_tokens: opts.maxTokens ?? 500,
        temperature: opts.temperature ?? 0.6,
        ...(opts.stream ? { stream: true } : {}),
      }),
    })
  } catch (e) {
    return { ok: false, status: 502, error: 'brain-unreachable', detail: e instanceof Error ? e.message : String(e) }
  }
  if (opts.stream && r.ok) return r
  const raw = await r.text()
  let data: any = null
  try { data = JSON.parse(raw) } catch { /* keep raw */ }
  if (!r.ok) {
    const detail = data?.error?.message || data?.message || raw.slice(0, 300) || r.statusText
    return { ok: false, status: r.status, error: 'brain-upstream-error', detail: `TokenHarbor ${r.status}: ${detail}` }
  }
  const text = data?.choices?.[0]?.message?.content
  if (!text) return { ok: false, status: 502, error: 'brain-empty-reply', detail: 'TokenHarbor returned no message content' }
  return { ok: true, status: 200, text }
}
