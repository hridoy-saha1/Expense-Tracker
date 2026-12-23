export const CURRENCIES = [
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", locale: "en-BD" },
  { code: "USD", name: "US Dollar", symbol: "$", locale: "en-US" },
  { code: "EUR", name: "Euro", symbol: "€", locale: "de-DE" },
  { code: "GBP", name: "British Pound", symbol: "£", locale: "en-GB" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", locale: "en-IN" },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼", locale: "ar-SA" },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", locale: "ar-AE" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", locale: "ja-JP" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];
export const DEFAULT_CURRENCY: CurrencyCode = "BDT";
export const CURRENCY_CODES = CURRENCIES.map(({ code }) => code) as [
  CurrencyCode,
  ...CurrencyCode[],
];

export function formatCurrency(amount: number, currency: CurrencyCode = DEFAULT_CURRENCY) {
  const selected = CURRENCIES.find((item) => item.code === currency) ?? CURRENCIES[0];
  return new Intl.NumberFormat(selected.locale, {
    style: "currency",
    currency: selected.code,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(amount)
    .map((part) => (part.type === "currency" ? selected.symbol : part.value))
    .join("");
}
