type Level = 'info' | 'warn' | 'error';
type Fields = Record<string, string | number | boolean | null | undefined>;

const SENSITIVE = /key|token|secret|auth|password|cookie/i;

/** Structured JSON logs. Sensitive-looking field names are redacted. */
export function log(level: Level, event: string, fields: Fields = {}): void {
  const safe: Fields = {};
  for (const [k, v] of Object.entries(fields)) safe[k] = SENSITIVE.test(k) ? '[redacted]' : v;
  const line = JSON.stringify({ level, event, ...safe, ts: new Date().toISOString() });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}
