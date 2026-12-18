/** Intl.NumberFormat is expensive to construct (esp. on Hermes): cache per key. */
const formatters = new Map<string, Intl.NumberFormat>();

function formatter(key: string, make: () => Intl.NumberFormat): Intl.NumberFormat {
  let f = formatters.get(key);
  if (!f) {
    f = make();
    formatters.set(key, f);
  }
  return f;
}

const LOCALE = 'en-NG';

/** "₦1,368.50", "$12.00", "£0.66". Falls back to "XYZ 1.00" for codes Intl doesn't know. */
export function formatMoney(amount: number, code: string): string {
  try {
    return formatter(`m:${code}`, () =>
      new Intl.NumberFormat(LOCALE, { style: 'currency', currency: code, minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    ).format(amount);
  } catch {
    return `${code} ${formatNumber(amount, 2)}`;
  }
}

export function formatNumber(n: number, maxFractionDigits = 2): string {
  return formatter(`n:${maxFractionDigits}`, () =>
    new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 0, maximumFractionDigits: maxFractionDigits }),
  ).format(n);
}

/**
 * Rates can be tiny (1 IRR ≈ ₦0.035), so below 1 keep 4 significant digits
 * instead of rounding to ₦0.04.
 */
export function formatRate(ngnPerUnit: number): string {
  if (ngnPerUnit >= 1) return formatMoney(ngnPerUnit, 'NGN');
  const digits = formatter('r:sig', () => new Intl.NumberFormat(LOCALE, { maximumSignificantDigits: 4 })).format(ngnPerUnit);
  return `₦${digits}`;
}

/** "just now", "1 min ago", "5 mins ago", "2 hrs ago", "3 days ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const mins = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (!Number.isFinite(mins)) return 'unknown';
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}
