const formatterCache = new Map<string, Intl.NumberFormat>();

function formatterFor(currency: string): Intl.NumberFormat {
  let formatter = formatterCache.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", { style: "currency", currency });
    formatterCache.set(currency, formatter);
  }
  return formatter;
}

export function formatMoney(cents: number, currency: string): string {
  return formatterFor(currency).format(cents / 100);
}
