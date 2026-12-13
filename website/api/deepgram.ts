import { envKey } from './_env'
/** Deepgram grant (pro-studio pattern): mints a short-lived token from
 *  DEEPGRAM_API_KEY env. No key -> 501, UI shows honest voice state. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const key = envKey('DEEPGRAM_API_KEY')
  if (!key) return Response.json({ error: 'voice-needs-env-key' }, { status: 501 })
  const r = await fetch('https://api.deepgram.com/v1/auth/grant', {
    method: 'POST',
    headers: { Authorization: `Token ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ttl_seconds: 60 }),
  })
  if (!r.ok) return Response.json({ error: `deepgram ${r.status}` }, { status: 502 })
  return Response.json(await r.json())
}
export const config = { runtime: 'edge' }
