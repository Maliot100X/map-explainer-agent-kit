import { SYSTEM_PROMPT } from './_prompt'
import { callBrain } from './_brain'
/** Text-chat brain: TokenHarbor deepseek-v4.1-flash:free via _brain.
 *  Real user question + real conversation history go in messages.
 *  Errors surface with status+detail; client KB fallback ONLY on
 *  501 brain-needs-env-key, labelled honestly in the UI. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  const { question, history } = await req.json().catch(() => ({ question: '', history: [] }))
  if (!question) return Response.json({ error: 'question required' }, { status: 400 })
  const msgs = (Array.isArray(history) ? history : [])
    .filter((m: any) => (m?.role === 'user' || m?.role === 'assistant') && typeof m?.content === 'string' && m.content.trim())
    .slice(-10)
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))
  const result = await callBrain([
    { role: 'system', content: SYSTEM_PROMPT + ' Text chat: you may use short paragraphs and exact commands.' },
    ...msgs,
    { role: 'user', content: String(question).slice(0, 2000) },
  ])
  if (result instanceof Response) return result
  if (!result.ok) {
    return Response.json(
      { error: result.error, detail: result.detail, fallback: result.status === 501 ? 'kb' : undefined },
      { status: result.status === 501 ? 501 : 502 },
    )
  }
  return Response.json({ text: result.text, model: 'deepseek-v4.1-flash:free' })
}
export const config = { runtime: 'edge' }
