import { BRAIN_BASE, BRAIN_MODEL } from './_prompt'
import { envKey } from './_env'
/** OpenAI-compatible brain proxy for Deepgram Voice Agent think.endpoint.
 *  Deepgram calls this URL; we add the TokenHarbor key server-side.
 *  Key ONLY from Vercel env TOKENHARBOR_API_KEY — never client/settings. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const key = envKey('TOKENHARBOR_API_KEY')
  if (!key) return Response.json({ error: 'brain-needs-env-key' }, { status: 501 })
  const body = await req.json().catch(() => null)
  if (!body?.messages) return Response.json({ error: 'messages required' }, { status: 400 })
  const r = await fetch(`${BRAIN_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ ...body, model: BRAIN_MODEL }),
  })
  return new Response(r.body, {
    status: r.status,
    headers: { 'Content-Type': r.headers.get('content-type') || 'application/json' },
  })
}
export const config = { runtime: 'edge' }
