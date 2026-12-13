/** Normalize an API key pasted into Vercel env from a phone.
 *  Accepts the bare key, or the same key with a leading
 *  "Token " / "Bearer " prefix, surrounding quotes, or stray
 *  whitespace/newlines from copy-paste. Returns '' when unset.
 *  The value itself is never logged or returned to clients. */
export function envKey(name: string): string {
  const raw = process.env[name]
  if (!raw) return ''
  return raw
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/^(token|bearer)\s+/i, '')
    .trim()
}
