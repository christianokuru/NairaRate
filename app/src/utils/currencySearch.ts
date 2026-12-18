export interface PickerItem {
  code: string;
  name: string;
  flag: string;
}

/** Case-insensitive match on code or name; exact code matches first. */
export function searchCurrencies(items: readonly PickerItem[], query: string): PickerItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...items];
  const exact: PickerItem[] = [];
  const rest: PickerItem[] = [];
  for (const item of items) {
    const code = item.code.toLowerCase();
    if (code === q) exact.push(item);
    else if (code.startsWith(q) || item.name.toLowerCase().includes(q)) rest.push(item);
  }
  return [...exact, ...rest];
}
