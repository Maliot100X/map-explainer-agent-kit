import { BRAIN_BASE, BRAIN_MODEL, SYSTEM_PROMPT } from './_prompt'
import { envKey } from './_env'
/** Text-chat brain: TokenHarbor deepseek-v4.1-flash:free, key from env only.
 *  No key -> 501, client falls back to grounded KB. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const key = envKey('TOKENHARBOR_API_KEY')
  if (!key) return Response.json({ error: 'brain-needs-env-key', fallback: 'kb' }, { status: 501 })
  const { question, history } = await req.json().catch(() => ({ question: '', history: [] }))
  if (!question) return Response.json({ error: 'question required' }, { status: 400 })
  const msgs = Array.isArray(history) ? history.slice(-8) : []
  const r = await fetch(`${BRAIN_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: BRAIN_MODEL, max_tokens: 500, temperature: 0.6,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT + ' Text chat: you may use short paragraphs and exact commands.' },
        ...msgs,
        { role: 'user', content: String(question).slice(0, 2000) },
      ],
    }),
  })
  if (!r.ok) return Response.json({ error: `brain ${r.status}`, fallback: 'kb' }, { status: 502 })
  const data = await r.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text) return Response.json({ error: 'empty', fallback: 'kb' }, { status: 502 })
  return Response.json({ text })
}
export const config = { runtime: 'edge' }
