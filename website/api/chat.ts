/** Optional LLM brain (Inception pattern from pro-studio brain.ts).
 *  Key ONLY from Vercel env (LLM_API_KEY) — never in code/bundle.
 *  No key -> 501, client falls back to the grounded KB. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const key = process.env.LLM_API_KEY
  if (!key) return Response.json({ error: 'no-llm-key', fallback: 'kb' }, { status: 501 })
  const { question } = await req.json().catch(() => ({ question: '' }))
  if (!question) return Response.json({ error: 'question required' }, { status: 400 })
  const base = process.env.LLM_BASE_URL || 'https://api.inceptionlabs.ai/v1'
  const model = process.env.LLM_MODEL || 'mercury-3'
  const r = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model, max_completion_tokens: 600, reasoning_effort: 'instant',
      messages: [
        { role: 'system', content: 'You are Nekomi, guide for the Map Explainer Agent Kit (github.com/Maliot100X/map-explainer-agent-kit). Answer only from the kit guides: one-command curl/irm install, Kokoro voice, faster-whisper timings, film.js layers, synthesized SFX, Playwright render 1080x1920, research-first sources rule. Never invent steps, prices or stats. If unsure, say so and point to Discussion or maliot100x@muse.ai.' },
        { role: 'user', content: String(question).slice(0, 2000) },
      ],
    }),
  })
  if (!r.ok) return Response.json({ error: `llm ${r.status}`, fallback: 'kb' }, { status: 502 })
  const data = await r.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text) return Response.json({ error: 'empty', fallback: 'kb' }, { status: 502 })
  return Response.json({ text })
}
export const config = { runtime: 'edge' }
