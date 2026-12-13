import { envKey } from './_env'
/** Fixed-voice TTS for text replies: aura-2-thalia-en, always.
 *  Key server-side only; no key -> honest 501, UI stays text. */
export const VOICE = 'aura-2-thalia-en'
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const key = envKey('DEEPGRAM_API_KEY')
  if (!key) return Response.json({ error: 'voice-needs-env-key' }, { status: 501 })
  const { text } = await req.json().catch(() => ({ text: '' }))
  if (!text) return Response.json({ error: 'text required' }, { status: 400 })
  const r = await fetch(`https://api.deepgram.com/v1/speak?model=${VOICE}&encoding=linear16&sample_rate=24000&container=none`, {
    method: 'POST',
    headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: String(text).slice(0, 1200) }),
  })
  if (!r.ok) return Response.json({ error: `deepgram ${r.status}` }, { status: 502 })
  return new Response(r.body, { headers: { 'Content-Type': 'audio/L16;rate=24000' } })
}
export const config = { runtime: 'edge' }
