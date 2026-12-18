/**
 * Keeps typed input to digits + one decimal point (max 2 decimals) and
 * strips grouping commas. Returns the raw value to store in state.
 */
export function sanitizeAmountInput(text: string, maxIntegerDigits = 13): string {
  let raw = text.replace(/[^\d.]/g, '');
  const firstDot = raw.indexOf('.');
  if (firstDot !== -1) {
    raw = raw.slice(0, firstDot + 1) + raw.slice(firstDot + 1).replace(/\./g, '');
  }
  let [int = '', dec] = raw.split('.');
  int = int.replace(/^0+(?=\d)/, '').slice(0, maxIntegerDigits);
  if (dec === undefined) return int;
  return `${int === '' ? '0' : int}.${dec.slice(0, 2)}`;
}

/** Adds thousands separators for display while typing: "1234567.5" → "1,234,567.5". */
export function groupAmountInput(raw: string): string {
  const [int = '', dec] = raw.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec === undefined ? grouped : `${grouped}.${dec}`;
}
