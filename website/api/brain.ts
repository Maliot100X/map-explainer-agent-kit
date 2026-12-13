import { SYSTEM_PROMPT } from './_prompt'
import { brainKey, callBrain } from './_brain'
/** OpenAI-compatible brain proxy for Deepgram Voice Agent think.endpoint.
 *  Deepgram (audio/STT/TTS) calls this; TokenHarbor (LLM) answers.
 *  Key ONLY from Vercel env TOKENHARBOR_API_KEY, Bearer, server-side.
 *  Full project system context guaranteed server-side: if incoming
 *  messages carry no system prompt, ours is prepended. */
export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 })
  if (!brainKey()) return Response.json({ error: 'brain-needs-env-key', detail: 'TOKENHARBOR_API_KEY is not set in Vercel env' }, { status: 501 })
  const body = await req.json().catch(() => null)
  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return Response.json({ error: 'messages required' }, { status: 400 })
  }
  const incoming = body.messages.filter((m: any) => typeof m?.content === 'string' || Array.isArray(m?.content))
  const hasSystem = incoming.some((m: any) => m.role === 'system')
  const messages = hasSystem ? incoming : [{ role: 'system', content: SYSTEM_PROMPT }, ...incoming]
  const result = await callBrain(messages, {
    maxTokens: typeof body.max_tokens === 'number' ? body.max_tokens : 500,
    temperature: typeof body.temperature === 'number' ? body.temperature : 0.6,
    stream: body.stream === true,
  })
  if (result instanceof Response) {
    return new Response(result.body, {
      status: result.status,
      headers: { 'Content-Type': result.headers.get('content-type') || 'text/event-stream' },
    })
  }
  if (!result.ok) {
    return Response.json({ error: { message: result.detail || result.error, type: result.error } }, { status: result.status === 501 ? 501 : 502 })
  }
  return Response.json({
    id: 'chatcmpl-brain', object: 'chat.completion', model: 'deepseek-v4.1-flash:free',
    choices: [{ index: 0, message: { role: 'assistant', content: result.text }, finish_reason: 'stop' }],
  })
}
export const config = { runtime: 'edge' }
