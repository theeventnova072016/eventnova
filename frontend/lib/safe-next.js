// Only allow internal redirect targets after login/register.
// Accepts paths like "/personalize" or "/customize/bloom"; rejects
// absolute URLs, protocol-relative "//evil.example", backslash tricks,
// and control characters. Anything unsafe falls back to /personalize.
export function safeNextPath(value, fallback = '/personalize') {
  if (typeof value !== 'string') return fallback;
  const next = value.trim();
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  return next;
}
