import { envKey } from './_env'
/** Presence check only: booleans, never key values.
 *  Lets us verify Vercel env landed after a redeploy. */
export default function handler(req: Request): Response {
  if (req.method !== 'GET') return new Response('GET only', { status: 405 })
  return Response.json({
    deepgram_env_present: Boolean(envKey('DEEPGRAM_API_KEY')),
    tokenharbor_env_present: Boolean(envKey('TOKENHARBOR_API_KEY')),
    voice: 'aura-2-thalia-en',
  })
}
export const config = { runtime: 'edge' }
